#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
VERSION="11.4.5"
ARCHIVE="mariadb-${VERSION}-linux-systemd-x86_64.tar.gz"
URL="https://archive.mariadb.org/mariadb-${VERSION}/bintar-linux-systemd-x86_64/${ARCHIVE}"
MARIADB_DIR="$ROOT/.local/mariadb"
DATA_DIR="$ROOT/database/.data"

if [ ! -x "$MARIADB_DIR/bin/mariadbd" ]; then
  echo "[db] Baixando MariaDB ${VERSION} para .local/mariadb..."
  mkdir -p "$ROOT/.local"
  curl -sSL "$URL" -o "/tmp/${ARCHIVE}"
  tar -xzf "/tmp/${ARCHIVE}" -C "$ROOT/.local"
  mv "$ROOT/.local/mariadb-${VERSION}-linux-systemd-x86_64" "$MARIADB_DIR"
  rm -f "/tmp/${ARCHIVE}"
fi

if [ ! -d "$DATA_DIR/mysql" ]; then
  echo "[db] Inicializando banco de desenvolvimento em database/.data..."
  mkdir -p "$DATA_DIR"
  "$MARIADB_DIR/scripts/mariadb-install-db" \
    --datadir="$DATA_DIR" \
    --basedir="$MARIADB_DIR" \
    --auth-root-authentication-method=normal \
    --skip-test-db >/dev/null
fi

echo "[db] MariaDB local pronto. Execute: npm run dev:db"
