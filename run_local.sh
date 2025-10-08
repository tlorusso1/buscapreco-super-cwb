#!/usr/bin/env bash
set -e
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -c "import os; os.makedirs('data', exist_ok=True)"
python app.py
