
# -*- coding: utf-8 -*-
"""
Crawler VTEX para ofertas de supermercados (Curitiba e além).
- Lê lista de lojas em stores.json
- Descobre productClusterIds a partir de /ofertas
- Faz paginação por coleção e salva CSV por loja
- Opcionalmente compara entre lojas e gera comparativo
Pode ser importado por app.py (Flask) ou rodado como script.
"""
import re
import time
import json
import traceback
from datetime import datetime
from urllib.parse import urljoin

import requests
import pandas as pd
from unidecode import unidecode

DEFAULT_HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
                  "(KHTML, like Gecko) Chrome/120.0 Safari/537.36"
}

class VtexCrawler:
    def __init__(self, rate_sleep_sec=0.4, retries=3, page_size=50, timeout=30, headers=None):
        self.rate_sleep_sec = rate_sleep_sec
        self.retries = retries
        self.page_size = page_size
        self.timeout = timeout
        self.session = requests.Session()
        self.session.headers.update(headers or DEFAULT_HEADERS)

    def _get(self, url):
        last_err = None
        for i in range(self.retries):
            try:
                r = self.session.get(url, timeout=self.timeout)
                if r.status_code >= 500:
                    time.sleep(self.rate_sleep_sec * (i + 1))
                    continue
                r.raise_for_status()
                return r
            except Exception as e:
                last_err = e
                time.sleep(self.rate_sleep_sec * (i + 1))
        if last_err:
            raise last_err

    def discover_clusters_from_offers(self, base, ofertas_path="/ofertas"):
        url = urljoin(base, ofertas_path)
        html = self._get(url).text
        hrefs = re.findall(r'/[^\s"\']+\?[^"\']*map=[^"\']*productClusterIds[^"\']*', html)
        cluster_ids = sorted(set(re.findall(r'(\d{2,})\b', "\n".join(hrefs))))
        return cluster_ids

    def fetch_collection(self, base, cluster_id, max_pages=400):
        out = []
        for p in range(max_pages):
            _from = p * self.page_size
            _to = _from + (self.page_size - 1)
            url = (f"{base}/api/catalog_system/pub/products/search"
                   f"?fq=productClusterIds:{cluster_id}&_from={_from}&_to={_to}")
            try:
                r = self._get(url)
                data = r.json()
            except Exception as e:
                # log e continua
                print(f"[warn] fetch_collection error {base} cid={cluster_id} page={p}: {e}")
                data = []

            if not data:
                break

            for prod in data:
                name = prod.get("productName") or prod.get("productname") or prod.get("product_name")
                linkText = prod.get("linkText") or ""
                product_link = url if not linkText else urljoin(base, f"/{linkText}")
                brand = prod.get("brand")
                category = None
                if isinstance(prod.get("categories"), list):
                    try:
                        category = " > ".join([c.get("Name", "") for c in prod.get("categories", [])])
                    except Exception:
                        pass

                for it in prod.get("items", []):
                    sku = it.get("itemId")
                    ref_id = None
                    try:
                        if it.get("referenceId"):
                            ref_id = it["referenceId"][0].get("Value")
                    except Exception:
                        pass
                    ean = it.get("EAN") or (it.get("additionalInfo") or {}).get("ean")

                    for s in it.get("sellers", []):
                        seller_id = s.get("sellerId")
                        co = s.get("commertialOffer") or {}
                        price = co.get("Price")
                        list_price = co.get("ListPrice")
                        avail = co.get("AvailableQuantity")
                        installments = co.get("Installments")
                        discount = None
                        if (list_price and list_price > 0) and (price is not None):
                            discount = (list_price - price) / list_price

                        out.append({
                            "collection_id": cluster_id,
                            "product_name": name,
                            "product_link": urljoin(base, f"/{linkText}") if linkText else None,
                            "brand": brand,
                            "category": category,
                            "sku": sku,
                            "ref_id": ref_id,
                            "ean": ean,
                            "seller": seller_id,
                            "price": price,
                            "list_price": list_price,
                            "discount_ratio": discount,
                            "available_qty": avail,
                            "installments_raw": json.dumps(installments, ensure_ascii=False) if installments else None,
                        })
            time.sleep(self.rate_sleep_sec)
            if len(data) < self.page_size:
                break
        return out

def norm_name_for_match(name: str) -> str:
    if not name:
        return ""
    import re as _re
    s = unidecode(name.lower())
    s = _re.sub(r'[^a-z0-9\s]', ' ', s)
    s = _re.sub(r'\b(\d+([,.]\d+)?\s*(kg|g|l|ml|un|und|unid|pacote|pct|sache|caixa))\b', ' ', s)
    s = _re.sub(r'\s+', ' ', s).strip()
    return s

def thermometer_label(percentile: float) -> str:
    if percentile >= 80: return "🔥 MUITO BARATO"
    if percentile >= 60: return "👍 Barato"
    if percentile >= 40: return "➖ OK"
    if percentile >= 20: return "⚠️ Caro"
    return "🚫 MUITO CARO"

def add_thermometer(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["discount_ratio_calc"] = None
    mask = (df["list_price"].notna()) & (df["list_price"] > 0) & (df["price"].notna())
    df.loc[mask, "discount_ratio_calc"] = (df.loc[mask, "list_price"] - df.loc[mask, "price"]) / df.loc[mask, "list_price"]
    df["discount_ratio_final"] = df["discount_ratio"].fillna(df["discount_ratio_calc"])
    non_null = df["discount_ratio_final"].dropna()
    if len(non_null) > 0:
        ranks = df["discount_ratio_final"].rank(pct=True) * 100
        df["discount_percentile"] = ranks.round(2)
        df["thermometer"] = df["discount_percentile"].apply(lambda x: thermometer_label(x) if pd.notna(x) else None)
    else:
        df["discount_percentile"] = None
        df["thermometer"] = None
    df["discount_pct"] = (df["discount_ratio_final"] * 100).round(2)
    return df

def compare_between_stores(df_list):
    dfs = []
    for name, df in df_list:
        tmp = df.copy()
        tmp["store"] = name
        tmp["match_key"] = tmp["product_name"].apply(norm_name_for_match)
        tmp = tmp.sort_values("price").groupby("match_key", as_index=False).first()
        dfs.append(tmp[["match_key", "product_name", "store", "price", "discount_pct", "product_link"]])

    if not dfs:
        return pd.DataFrame()

    merged = dfs[0]
    for i in range(1, len(dfs)):
        merged = pd.merge(
            merged, dfs[i], on="match_key", how="inner",
            suffixes=(f"_{dfs[i-1]['store'].iloc[0] if not dfs[i-1].empty else 'A'}",
                      f"_{dfs[i]['store'].iloc[0] if not dfs[i].empty else 'B'}")
        )
    return merged

def run_crawl(stores_config, out_dir="data", do_compare=True):
    """
    stores_config: list de dicts como:
      {
        "name": "muffato",
        "base": "https://www.supermuffato.com.br",
        "ofertas_path": "/ofertas",
        "fixed_cluster_ids": null
      }
    """
    import os
    os.makedirs(out_dir, exist_ok=True)
    crawler = VtexCrawler()
    today = datetime.now().strftime("%Y-%m-%d")
    per_store_dfs = []
    results = {"stores": [], "comparativo": None}

    for store in stores_config:
        name = store["name"]
        base = store["base"]
        ofertas_path = store.get("ofertas_path", "/ofertas")

        if store.get("fixed_cluster_ids"):
            cluster_ids = store["fixed_cluster_ids"]
        else:
            try:
                cluster_ids = crawler.discover_clusters_from_offers(base, ofertas_path)
            except Exception as e:
                cluster_ids = []
                print(f"[erro] discover_clusters {name}: {e}")

        all_rows = []
        for cid in cluster_ids:
            try:
                rows = crawler.fetch_collection(base, cid)
                all_rows.extend(rows)
            except Exception as e:
                print(f"[warn] fetch_collection {name} cid={cid}: {e}")

        store_info = {"name": name, "clusters": cluster_ids, "items": len(all_rows)}
        if not all_rows:
            results["stores"].append({**store_info, "csv": None})
            continue

        df = pd.DataFrame(all_rows)
        for col in ["price", "list_price", "discount_ratio", "available_qty"]:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors="coerce")
        df = add_thermometer(df)
        df = df.sort_values(["discount_percentile", "price"], ascending=[False, True])

        out_csv = os.path.join(out_dir, f"ofertas_{name}_{today}.csv")
        df.to_csv(out_csv, index=False, encoding="utf-8")
        per_store_dfs.append((name, df))
        results["stores"].append({**store_info, "csv": out_csv})

    # comparativo
    if do_compare and len(per_store_dfs) >= 2:
        comp = compare_between_stores(per_store_dfs)
        if not comp.empty:
            comp_csv = os.path.join(out_dir, f"comparativo_lojas_{today}.csv")
            comp.to_csv(comp_csv, index=False, encoding="utf-8")
            results["comparativo"] = comp_csv

    return results

if __name__ == "__main__":
    # Execução direta
    import argparse, json, os
    p = argparse.ArgumentParser()
    p.add_argument("--stores", default="stores.json", help="Arquivo JSON com lista de lojas")
    p.add_argument("--out_dir", default="data", help="Diretório de saída para CSVs")
    p.add_argument("--no_compare", action="store_true", help="Não gerar comparativo entre lojas")
    args = p.parse_args()

    with open(args.stores, "r", encoding="utf-8") as f:
        stores_config = json.load(f)

    res = run_crawl(stores_config, out_dir=args.out_dir, do_compare=(not args.no_compare))
    print(json.dumps(res, ensure_ascii=False, indent=2))
