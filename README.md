
# BuscaPreço Super CWB — Crawling MVP (VTEX)

Coleta ofertas (produtos + preços) de supermercados baseados em **VTEX** (ex.: Super Muffato, Festval), gera **CSVs por loja** e um **comparativo entre lojas** (por nome normalizado). Inclui **API Flask** para disparar o crawler e baixar os arquivos.

## Como rodar localmente (simples)
```bash
python -m venv .venv && source .venv/bin/activate   # (Windows: .venv\Scripts\activate)
pip install -r requirements.txt
python -c "import os; os.makedirs('data', exist_ok=True)"
python crawler.py --stores stores.json --out_dir data
# API
python app.py
# Em outro terminal, rode o crawl via API:
curl -X POST http://localhost:8080/crawl
```

### Saídas
- `data/ofertas_<loja>_<YYYY-MM-DD>.csv`
- `data/comparativo_lojas_<YYYY-MM-DD>.csv` (se houver 2+ lojas)

## Adicionando novos supermercados
Edite `stores.json` e inclua outro bloco com o **domínio VTEX** da loja:
```json
{
  "name": "condor",
  "base": "https://www.condor.com.br",
  "ofertas_path": "/ofertas",
  "fixed_cluster_ids": null
}
```
> Dica: se a loja não tiver página `/ofertas`, use `fixed_cluster_ids` com uma lista conhecida (ex.: `[ "341", "8100" ]`).

## Deploy no Render
1. **Crie um novo Web Service** e aponte para este repositório (ou faça upload do zip).
2. **Runtime:** Docker
3. **Port:** 8080 (Render detecta via `$PORT`).
4. **Build Command:** *(deixe em branco — Dockerfile cuida)*
5. **Start Command:** *(deixe em branco — Dockerfile cuida)*

Após subir:
- Teste saúde: `GET /health`
- Disparar crawl: `POST /crawl` (opcional body com `"stores": [...]`)
- Baixar CSV: `GET /download?path=data/ofertas_muffato_YYYY-MM-DD.csv`

## Variáveis úteis
- `PORT`: porta do servidor (padrão: 8080)
- Ajuste de rate limit/retries no código (`VtexCrawler`).

## Roadmap (próximos passos)
- Persistência histórica (SQLite/BigQuery) e séries temporais por SKU.
- Normalização forte por EAN/GTIN (quando disponível).
- Score “termômetro” com base em histórico e sazonalidade.
- UI simples (dashboard) para comparar carrinhos e itens.
