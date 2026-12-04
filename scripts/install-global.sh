#!/usr/bin/env bash
set -euo pipefail

# Global installer for the ux-audit skill
# Supports Antigravity (~/.gemini/config/skills), Claude Code (~/.claude/skills), and Cursor (~/.cursor/skills)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
SKILL_SRC="${REPO_ROOT}/.agents/skills/ux-audit"

MODE="symlink"
TARGET="antigravity"

usage() {
  cat <<EOF
Usage: ./scripts/install-global.sh [options]

Options:
  --symlink             Install via symbolic link (default, auto-updates on git pull)
  --copy                Install via full directory copy (standalone)
  --target <name>       Target tool: antigravity (default), claude, cursor, all
  -h, --help            Show this help message
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --symlink)
      MODE="symlink"
      shift
      ;;
    --copy)
      MODE="copy"
      shift
      ;;
    --target)
      if [[ $# -lt 2 ]]; then
        echo "Error: --target requires a value (antigravity|claude|cursor|all)" >&2
        exit 1
      fi
      TARGET="$2"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage
      exit 1
      ;;
  esac
done

if [[ ! -f "${SKILL_SRC}/SKILL.md" ]]; then
  echo "Error: Skill source not found at ${SKILL_SRC}" >&2
  exit 1
fi

install_to() {
  local dest_parent="$1"
  local label="$2"
  local dest="${dest_parent}/ux-audit"

  mkdir -p "${dest_parent}"

  if [[ -L "${dest}" || -e "${dest}" ]]; then
    rm -rf "${dest}"
  fi

  if [[ "${MODE}" == "symlink" ]]; then
    ln -s "${SKILL_SRC}" "${dest}"
    echo "[OK] Linked ux-audit -> ${dest} (${label})"
  else
    cp -R "${SKILL_SRC}" "${dest}"
    echo "[OK] Copied ux-audit -> ${dest} (${label})"
  fi
}

case "${TARGET}" in
  antigravity)
    install_to "${HOME}/.gemini/config/skills" "Antigravity"
    ;;
  claude)
    install_to "${HOME}/.claude/skills" "Claude Code"
    ;;
  cursor)
    install_to "${HOME}/.cursor/skills" "Cursor"
    ;;
  all)
    install_to "${HOME}/.gemini/config/skills" "Antigravity"
    install_to "${HOME}/.claude/skills" "Claude Code"
    install_to "${HOME}/.cursor/skills" "Cursor"
    ;;
  *)
    echo "Error: invalid target '${TARGET}'. Choose: antigravity, claude, cursor, all" >&2
    exit 1
    ;;
esac

echo "Done! Invoke with /ux-audit in your AI coding assistant."
