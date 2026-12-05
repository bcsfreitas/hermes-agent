#!/usr/bin/env bash
# Abre a janela "Silmaril (exploração)": o app em modo de desenvolvimento, que
# mostra cada mudança de tela em menos de um segundo, sem recompilar.
#   silmaril/explorar.sh            usa o próprio clone
#   silmaril/explorar.sh <nome>     usa o worktree .worktrees/<nome> (branch
#                                   explorar/<nome>, criada a partir de silmaril)
# A janela usa os agentes e as conversas de verdade (o Hermes instalado em
# %LOCALAPPDATA%\hermes) e guarda os próprios ajustes em %APPDATA%\Silmaril-exploracao,
# então convive com o Hermes oficial e com o Silmaril. Abrir uma exploração fecha a
# anterior (o servidor de telas usa a porta 5174).
set -euo pipefail

RAIZ=$(git -C "$(dirname "$0")/.." rev-parse --show-toplevel)
H="${LOCALAPPDATA:?}\\hermes"
T="$LOCALAPPDATA/hermes/tools"
node_dir=$(ls -d "$T"/node-26* | sort -V | tail -1)
pnpm_dir=$(ls -d "$T"/pnpm-* | sort -V | tail -1)
export PATH="$node_dir:$pnpm_dir:$PATH"

nome=${1:-}
alvo=$RAIZ
if [ -n "$nome" ]; then
  alvo="$RAIZ/.worktrees/$nome"
  if [ ! -d "$alvo" ]; then
    git -C "$RAIZ" worktree add -q -b "explorar/$nome" "$alvo" silmaril
  fi
fi

cd "$alvo"
[ -d node_modules ] || pnpm install --frozen-lockfile

# Uma exploração por vez: fecha a anterior (as janelas de desenvolvimento deste clone e
# dos worktrees dele), sem tocar no Silmaril.exe compilado nem no Hermes oficial.
powershell.exe -NoProfile -Command "
  Get-CimInstance Win32_Process |
    Where-Object { \$_.Name -in 'node.exe','electron.exe','pnpm.exe' -and \$_.CommandLine -like '*$(cygpath -w "$RAIZ")*' } |
    ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }" || true

export HERMES_HOME="$H"
export HERMES_DESKTOP_HERMES_ROOT="$H\\hermes-agent"
export HERMES_DATA_DIR_SUFFIX="-exploracao"
cd apps/desktop
exec pnpm run dev
