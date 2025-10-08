
# -*- coding: utf-8 -*-
from flask import Flask, request, jsonify, send_file
import os, json, tempfile
from crawler import run_crawl

app = Flask(__name__)

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/crawl")
def crawl():
    """
    POST /crawl
    body json (opcional):
    {
      "stores": [ ... stores.json ... ],
      "do_compare": true
    }
    Se "stores" não for passado, usa ./stores.json
    Retorna paths dos CSVs gerados.
    """
    payload = request.get_json(silent=True) or {}
    do_compare = bool(payload.get("do_compare", True))

    if payload.get("stores"):
        stores = payload["stores"]
    else:
        with open("stores.json", "r", encoding="utf-8") as f:
            stores = json.load(f)

    os.makedirs("data", exist_ok=True)
    res = run_crawl(stores, out_dir="data", do_compare=do_compare)
    return jsonify(res)

@app.get("/download")
def download():
    """
    GET /download?path=data/ofertas_muffato_2025-10-07.csv
    """
    path = request.args.get("path")
    if not path or not os.path.exists(path):
        return jsonify({"error": "path inválido"}), 400
    return send_file(path, as_attachment=True)

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8080"))
    app.run(host="0.0.0.0", port=port)
