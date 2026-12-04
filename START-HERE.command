#!/bin/bash
cd "$(dirname "$0")"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is required to preview this site. Install it, then run this file again."
  read -r -p "Press Return to close..."
  exit 1
fi

PORT=8000
if command -v lsof >/dev/null 2>&1; then
  while lsof -ti tcp:"$PORT" >/dev/null 2>&1; do
    PORT=$((PORT + 1))
  done
fi

URL="http://localhost:$PORT"
echo "Starting JY Campus website at $URL"
echo "Keep this window open while viewing the site. Press Control-C to stop."
(open "$URL" >/dev/null 2>&1 || true) &
python3 -m http.server "$PORT"
