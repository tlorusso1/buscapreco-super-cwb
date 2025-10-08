
# Python slim
FROM python:3.11-slim

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# System deps
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Criar pasta de dados
RUN mkdir -p /app/data

ENV PORT=8080

# Start Gunicorn
CMD ["gunicorn", "-b", "0.0.0.0:8080", "-w", "2", "app:app"]
