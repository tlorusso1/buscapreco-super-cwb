
.PHONY: venv run api crawl docker-build docker-run

venv:
	python -m venv .venv

run: venv
	. .venv/bin/activate && pip install -r requirements.txt && python crawler.py --stores stores.json --out_dir data

api: venv
	. .venv/bin/activate && pip install -r requirements.txt && python app.py

crawl:
	curl -X POST http://localhost:8080/crawl

docker-build:
	docker build -t buscape-super-cwb:latest .

docker-run:
	docker run -p 8080:8080 buscape-super-cwb:latest
