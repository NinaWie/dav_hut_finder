#!/usr/bin/env bash
set -euo pipefail

app_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
backend_dir="$app_root/backend"
gunicorn_bin="${GUNICORN_BIN:-/root/freestuffapp/backend/.venv/bin/gunicorn}"
health_url="http://127.0.0.1:5000/api/markers"

if curl --fail --silent --show-error --max-time 3 "$health_url" >/dev/null 2>&1; then
    echo "Alpmaniacs backend is already running."
    exit 0
fi

if ss -H -ltn '( sport = :5000 )' | grep -q .; then
    echo "Port 5000 is occupied, but the Alpmaniacs backend is not healthy." >&2
    exit 1
fi

if [[ ! -x "$gunicorn_bin" ]]; then
    echo "Gunicorn not found at $gunicorn_bin" >&2
    exit 1
fi

cd "$backend_dir"
screen -dmS alpmaniacs_backend "$gunicorn_bin" app:app \
    --bind 127.0.0.1:5000 --threads 2 --max-requests 5 --max-requests-jitter 20

for _ in {1..20}; do
    if curl --fail --silent --show-error --max-time 3 "$health_url" >/dev/null 2>&1; then
        echo "Alpmaniacs backend started on 127.0.0.1:5000."
        exit 0
    fi
    sleep 1
done

echo "Alpmaniacs backend did not become healthy after startup." >&2
exit 1
