#!/bin/sh
# Worker'ı Cloudflare'e yüklenecek tek dosyaya çevirir ve sha256'sını yazar (yüklenenle karşılaştırmak için).
npx esbuild "$(dirname "$0")/worker.js" --format=esm --minify-whitespace --charset=utf8 --log-level=error | python3 -c '
import sys,hashlib,re
s=sys.stdin.read().rstrip("\n"); s=re.sub(r"export\{[^}]*\};?$","return worker_default",s)
k="export default (function(){"+s+"})();\n"; open("/tmp/blac-worker.js","w").write(k); print(len(k),hashlib.sha256(k.encode()).hexdigest())'
