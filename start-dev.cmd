@echo off
set WRANGLER_LOG_PATH=.wrangler/wrangler.log
"C:\Program Files\nodejs\node.exe" "node_modules\vinext\dist\cli.js" dev --host 127.0.0.1 --port 4173 > dev-server.out.log 2> dev-server.err.log
