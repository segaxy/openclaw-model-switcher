#!/usr/bin/env bash
set -euo pipefail

APP_NAME="openclaw-model-switcher"
APP_DIR="${APP_DIR:-/opt/${APP_NAME}}"
PORT="${PORT:-17888}"
HOST="${HOST:-0.0.0.0}"

log() { echo "[${APP_NAME}] $*"; }
err() { echo "[${APP_NAME}][ERR] $*" >&2; }

need_cmd() {
  command -v "$1" >/dev/null 2>&1 || { err "missing command: $1"; exit 1; }
}

need_cmd node
need_cmd npm

if [[ ! -d "$APP_DIR" ]]; then
  err "APP_DIR not found: $APP_DIR"
  err "Please place project files first, then rerun."
  exit 1
fi

if [[ -z "${MODEL_SWITCHER_PASSWORD:-}" ]]; then
  err "MODEL_SWITCHER_PASSWORD is required (>=8 chars)"
  err "Example: MODEL_SWITCHER_PASSWORD='YourStrongPass123' ./install.sh"
  exit 1
fi

if [[ ${#MODEL_SWITCHER_PASSWORD} -lt 8 ]]; then
  err "MODEL_SWITCHER_PASSWORD must be at least 8 chars"
  exit 1
fi

mkdir -p "$APP_DIR/data"

log "Installing npm dependencies..."
cd "$APP_DIR"
npm install --omit=dev

SERVICE_FILE="/etc/systemd/system/${APP_NAME}.service"
log "Writing systemd service: $SERVICE_FILE"
cat > "$SERVICE_FILE" <<EOF
[Unit]
Description=OpenClaw Model Switcher
After=network.target

[Service]
Type=simple
WorkingDirectory=${APP_DIR}
Environment=PORT=${PORT}
Environment=HOST=${HOST}
Environment=MODEL_SWITCHER_PASSWORD=${MODEL_SWITCHER_PASSWORD}
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

log "Enabling and restarting service..."
systemctl daemon-reload
systemctl enable "${APP_NAME}" >/dev/null
systemctl restart "${APP_NAME}"

sleep 1
if curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null; then
  log "OK: http://127.0.0.1:${PORT}"
else
  err "Service started but health check failed"
  systemctl status "${APP_NAME}" --no-pager || true
  exit 1
fi

log "Done. If OpenClaw runs in Docker, ensure config path is mounted volume and use container restart strategy."
