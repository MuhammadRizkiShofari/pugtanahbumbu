#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEPLOY_DIR="$ROOT_DIR/deploy"
PUBLIC_DIR="$DEPLOY_DIR/public_html"

rm -rf "$DEPLOY_DIR"
mkdir -p "$PUBLIC_DIR/api" "$PUBLIC_DIR/uploads/proofs" "$PUBLIC_DIR/uploads/tools" "$PUBLIC_DIR/uploads/news" "$DEPLOY_DIR/database"

# 1. Salin hasil build frontend (termasuk dist/.htaccess)
cp -R "$ROOT_DIR/dist/." "$PUBLIC_DIR/"

# 2. Salin backend PHP (kecuali config.php agar kredensial lokal tidak ikut terpaket)
cp "$ROOT_DIR/api/index.php" "$PUBLIC_DIR/api/"
cp "$ROOT_DIR/api/auth.php" "$PUBLIC_DIR/api/"
cp "$ROOT_DIR/api/db.php" "$PUBLIC_DIR/api/"
cp "$ROOT_DIR/api/helpers.php" "$PUBLIC_DIR/api/"
cp "$ROOT_DIR/api/config.example.php" "$PUBLIC_DIR/api/"
cp "$ROOT_DIR/api/.htaccess" "$PUBLIC_DIR/api/"

# 3. Salin proteksi folder uploads
cp "$ROOT_DIR/uploads/.htaccess" "$PUBLIC_DIR/uploads/"
touch "$PUBLIC_DIR/uploads/proofs/.gitkeep" "$PUBLIC_DIR/uploads/tools/.gitkeep" "$PUBLIC_DIR/uploads/news/.gitkeep"

# 4. Salin file SQL untuk di-import di phpMyAdmin Hostinger
cp "$ROOT_DIR/database/schema.sql" "$DEPLOY_DIR/database/"
cp "$ROOT_DIR/database/seed.sql" "$DEPLOY_DIR/database/"

# 5. Buat file ZIP siap upload ke File Manager Hostinger (public_html)
python3 - <<'PY' "$PUBLIC_DIR" "$DEPLOY_DIR/si-pug-hostinger-public_html.zip"
import os, sys, zipfile

src_dir, out_zip = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(out_zip, "w", zipfile.ZIP_DEFLATED) as zf:
    for root, _, files in os.walk(src_dir):
        for fname in files:
            full_path = os.path.join(root, fname)
            rel_path = os.path.relpath(full_path, src_dir)
            zf.write(full_path, rel_path)
print(f"Created {out_zip}")
PY

echo "Paket deploy Hostinger siap di: $DEPLOY_DIR"
ls -la "$DEPLOY_DIR"
