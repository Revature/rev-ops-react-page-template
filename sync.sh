#!/bin/bash
# Sync page code back to the Rev-Ops platform.
# Can be run from the terminal or by the AI assistant.

set -e

CONFIG_FILE="$HOME/.revops.config"
if [ ! -f "$CONFIG_FILE" ]; then
    echo "ERROR: $CONFIG_FILE not found. Use the Sync Code button in the VS Code extension instead."
    exit 1
fi

BACKEND_URL=$(python3 -c "import json; print(json.load(open('$CONFIG_FILE'))['backendUrl'])")
AUTH_TOKEN=$(python3 -c "import json; print(json.load(open('$CONFIG_FILE'))['authToken'])")
USER_ID=$(python3 -c "import json; print(json.load(open('$CONFIG_FILE'))['userId'])")

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "Syncing page code to Rev-Ops..."

python3 -c "
import json, os, sys, urllib.request

script_dir = sys.argv[1]
backend_url = sys.argv[2]
auth_token = sys.argv[3]
user_id = sys.argv[4]

# Read all files in the page subfolder
files = {}
source_dir = os.path.join(script_dir, 'page')
if os.path.isdir(source_dir):
    for fname in os.listdir(source_dir):
        fpath = os.path.join(source_dir, fname)
        if os.path.isfile(fpath):
            with open(fpath, 'r') as f:
                files[fname] = f.read()

if not files:
    print(f'ERROR: No files found in {source_dir}')
    sys.exit(1)

payload = json.dumps({
    'runner_id': '',
    'user_id': user_id,
    'project_type': 'page',
    'component_files': files,
}).encode()

req = urllib.request.Request(
    f'{backend_url}/api/admin/cde/sync-code',
    data=payload,
    headers={
        'Authorization': f'Bearer {auth_token}',
        'Content-Type': 'application/json',
    },
)

try:
    with urllib.request.urlopen(req, timeout=30) as resp:
        result = json.loads(resp.read().decode())
        print(f'Synced {len(files)} file(s) at {result.get(\"synced_at\", \"now\")}')
except Exception as e:
    print(f'ERROR: Sync failed: {e}', file=sys.stderr)
    sys.exit(1)
" "$SCRIPT_DIR" "$BACKEND_URL" "$AUTH_TOKEN" "$USER_ID"

echo "Done! You can now Preview or Compile & Save in the wizard."
