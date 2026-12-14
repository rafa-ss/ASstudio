#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
MARIADB_DIR="$ROOT/.local/mariadb"
DATA_DIR="$ROOT/database/.data"

if [ ! -x "$MARIADB_DIR/bin/mariadbd" ]; then
  echo "MariaDB local não instalado. Execute: npm run db:install" >&2
  exit 1
fi

if "$MARIADB_DIR/bin/mariadb-admin" --socket="$DATA_DIR/mysql.sock" -uroot ping >/dev/null 2>&1; then
  echo "[db] MariaDB já está em execução."
  exit 0
fi

exec "$MARIADB_DIR/bin/mariadbd" \
  --datadir="$DATA_DIR" \
  --port=3306 \
  --bind-address=127.0.0.1 \
  --socket="$DATA_DIR/mysql.sock" \
  --pid-file="$DATA_DIR/mysql.pid" \
  --log-error="$DATA_DIR/mysql.err" \
  --console
