#!/bin/bash
cd "$(dirname "$0")"
echo "Serving at http://localhost:8080"
echo "Open: http://localhost:8080/preview.html"
python3 -m http.server 8080
