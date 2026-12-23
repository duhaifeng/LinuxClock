#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
UUID="linuxclock@linuxclock.local"
DEST="${HOME}/.local/share/gnome-shell/extensions/${UUID}"

mkdir -p "${DEST}"
rm -rf "${DEST:?}/"*
cp -a "${ROOT}/extension/." "${DEST}/"

# 写入启用列表，注销重新登录后会自动加载
python3 - <<PY
import ast, subprocess
uuid = "${UUID}"
raw = subprocess.check_output(["gsettings", "get", "org.gnome.shell", "enabled-extensions"], text=True).strip()
items = ast.literal_eval(raw)
if uuid not in items:
    items.append(uuid)
    subprocess.check_call(["gsettings", "set", "org.gnome.shell", "enabled-extensions", str(items)])
PY

if gnome-extensions enable "${UUID}"; then
  echo "已启用 ${UUID}"
else
  echo "扩展已安装到 ${DEST}"
  echo "当前 Wayland 会话需要注销后重新登录，扩展会自动启用。"
fi
