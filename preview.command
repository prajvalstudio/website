#!/bin/bash
# Double-click to see the site at http://localhost:8000 (or the next free port).
# Close the window, or press Ctrl+C, to stop.
cd "$(dirname "$0")" || exit 1
port=8000
while (exec 3<>"/dev/tcp/127.0.0.1/$port") 2>/dev/null; do port=$((port + 1)); done
url="http://localhost:$port"
echo "Prajval Studio is running at $url"
echo "Close this window to stop it."
(sleep 1; open "$url" 2>/dev/null) &
exec python3 -m http.server "$port" --bind 127.0.0.1
