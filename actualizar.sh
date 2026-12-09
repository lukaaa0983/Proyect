#!/data/data/com.termux/files/usr/bin/bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

echo ""
echo "=================================="
echo "       PROYECTO G - ACTUALIZADOR"
echo "=================================="
echo ""

fail() {
  echo ""
  echo "ERROR: $1"
  exit 1
}

git rev-parse --is-inside-work-tree >/dev/null 2>&1 ||
  fail "No se encontró el repositorio Git."

# Actualizar este mismo script si GitHub tiene una versión más nueva.
echo "Comprobando actualizador en GitHub..."
LOCAL_HEAD="$(git rev-parse HEAD)"
git fetch origin main || fail "No se pudo consultar GitHub."
REMOTE_HEAD="$(git rev-parse origin/main)"

if [ "$LOCAL_HEAD" != "$REMOTE_HEAD" ]; then
  TEMP_UPDATER="$(mktemp)" || fail "No se pudo crear archivo temporal."

  if ! git show origin/main:actualizar.sh > "$TEMP_UPDATER"; then
    rm -f "$TEMP_UPDATER"
    fail "No se pudo descargar el actualizador de GitHub."
  fi

  if ! cmp -s "$TEMP_UPDATER" "$ROOT/actualizar.sh"; then
    cp "$TEMP_UPDATER" "$ROOT/actualizar.sh" || {
      rm -f "$TEMP_UPDATER"
      fail "No se pudo reemplazar el actualizador."
    }
    chmod +x "$ROOT/actualizar.sh"
    rm -f "$TEMP_UPDATER"
    echo "Actualizador renovado. Reiniciando..."
    exec bash "$ROOT/actualizar.sh" "$@"
  fi

  rm -f "$TEMP_UPDATER"
fi

command -v node >/dev/null || fail "Node.js no está instalado."
command -v npm >/dev/null || fail "npm no está instalado."

[ "$(git branch --show-current)" = "main" ] ||
  fail "La rama actual no es main."

[ -f bot/config.js ] ||
  fail "No existe bot/config.js."

echo "Detené Proyecto G antes de continuar."
read -r -p "¿Está detenido? [s/N]: " CONFIRM

case "$CONFIRM" in
  s|S|si|SI|Si) ;;
  *) echo "Cancelado."; exit 0 ;;
esac

echo ""
echo "Revisando cambios locales..."

if ! git diff --quiet HEAD -- . \
  ':(exclude)bot/config.js' \
  ':(exclude)prueba-escritura.txt' \
  ':(exclude)actualizar.sh'; then
  git status --short
  fail "Hay cambios locales en otros archivos."
fi

UNTRACKED="$(git ls-files --others --exclude-standard |
  grep -Ev '^(actualizar\.sh|prueba-escritura\.txt|cambios\.patch)$' || true)"

[ -z "$UNTRACKED" ] || {
  echo "$UNTRACKED"
  fail "Hay archivos nuevos sin seguimiento."
}

OLD_HEAD="$(git rev-parse HEAD)"

TEMP="$(mktemp -d)"
RESTORED=0

restore_config() {
  if [ "$RESTORED" -eq 0 ] && [ -f "$TEMP/config.js" ]; then
    cp -p "$TEMP/config.js" bot/config.js
    RESTORED=1
  fi

  if [ -f "$TEMP/prueba-escritura.txt" ]; then
    cp -p "$TEMP/prueba-escritura.txt" prueba-escritura.txt
  fi

  rm -rf "$TEMP"
}

trap restore_config EXIT

cp -p bot/config.js "$TEMP/config.js"
[ ! -f prueba-escritura.txt ] || cp -p prueba-escritura.txt "$TEMP/prueba-escritura.txt"

echo ""
echo "Consultando GitHub..."

git fetch origin main

REMOTE_HEAD="$(git rev-parse origin/main)"

if [ "$OLD_HEAD" = "$REMOTE_HEAD" ]; then
  echo "Ya tenés la última versión."
  exit 0
fi

git merge-base --is-ancestor "$OLD_HEAD" "$REMOTE_HEAD" ||
  fail "La actualización no es un avance seguro."

CHANGED="$(git diff --name-only "$OLD_HEAD" "$REMOTE_HEAD")"

echo ""
echo "Protegiendo configuración personal..."

if git ls-tree -r --name-only HEAD -- bot/config.js | grep -qx 'bot/config.js'; then
  git restore --source=HEAD --staged --worktree -- bot/config.js
fi

echo "Aplicando actualización..."

git merge --ff-only origin/main

restore_config

echo ""
echo "Revisando dependencias..."

if printf '%s\n' "$CHANGED" |
  grep -Eq '^backend/(package\.json|package-lock\.json)$' ||
  [ ! -d backend/node_modules ]; then
  echo "Instalando dependencias del backend..."
  (cd backend && npm install --no-audit --no-fund)
fi

if printf '%s\n' "$CHANGED" |
  grep -Eq '^bot/(package\.json|package-lock\.json)$' ||
  [ ! -d bot/node_modules ]; then
  echo "Instalando dependencias del bot..."
  (cd bot && npm install --no-audit --no-fund)
fi

echo ""
echo "=================================="
echo "   ACTUALIZACIÓN COMPLETADA"
echo "=================================="
echo ""
echo "Configuración local conservada."
echo "Sesiones y datos locales no eliminados."
echo ""
echo "Para iniciar Proyecto G:"
echo "npm start"
echo ""
