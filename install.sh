#!/bin/sh
# AVIG installer. POSIX sh. Non-destructive by default.
set -eu

ROOT="."
TARGET="agents"
FORCE=0
SRC=""

usage() {
    cat <<'EOF'
AVIG installer

Usage: sh install.sh [options]

Options:
  --root <path>          Repository root (default: current directory)
  --target <name>        agents | claude | codex | cursor | all (default: agents)
  --force                Replace existing AVIG files
  -h, --help             Show this help

Examples:
  sh install.sh --root /path/to/repo --target all
  curl -fsSL <raw-install.sh> | sh -s -- --target claude
EOF
}

fail() {
    printf 'error: %s\n' "$1" >&2
    exit 1
}

while [ "$#" -gt 0 ]; do
    case "$1" in
        --root)
            [ "$#" -ge 2 ] || fail "--root needs a value"
            ROOT="$2"
            shift 2
            ;;
        --target)
            [ "$#" -ge 2 ] || fail "--target needs a value"
            TARGET="$2"
            shift 2
            ;;
        --force)
            FORCE=1
            shift
            ;;
        -h|--help)
            usage
            exit 0
            ;;
        *)
            fail "unknown option: $1"
            ;;
    esac
done

for tool in find mkdir cp sed cat; do
    command -v "$tool" >/dev/null 2>&1 || fail "required tool missing: $tool"
done

[ -d "$ROOT" ] || fail "root directory not found: $ROOT"
SRC="$ROOT/skills/avig"
[ -d "$SRC" ] || fail "canonical skill not found: $SRC/skills/avig"

case "$TARGET" in
    agents|claude|codex|cursor|all) ;;
    *) fail "invalid target: $TARGET" ;;
esac

install_skill() {
    name="$1"
    destination="$2"
    if [ "$FORCE" -eq 1 ] && [ -d "$destination" ]; then
        rm -rf "$destination"
    fi
    mkdir -p "$destination"
    count=0
    find "$SRC" -type f | while IFS= read -r file; do
        relative=${file#"$SRC"/}
        output="$destination/$relative"
        parent=$(dirname "$output")
        mkdir -p "$parent"
        if [ ! -f "$output" ]; then
            cp "$file" "$output"
        fi
        count=$((count + 1))
    done
    printf 'installed AVIG skill into %s (%s)\n' "$destination" "$name"
}

if [ "$TARGET" = "agents" ] || [ "$TARGET" = "all" ]; then
    install_skill "agents" "$ROOT/.agents/skills/avig"
fi
if [ "$TARGET" = "claude" ] || [ "$TARGET" = "all" ]; then
    install_skill "claude" "$ROOT/.claude/skills/avig"
fi
if [ "$TARGET" = "codex" ] || [ "$TARGET" = "all" ]; then
    install_skill "codex" "$ROOT/.codex/skills/avig"
fi
if [ "$TARGET" = "cursor" ] || [ "$TARGET" = "all" ]; then
    install_skill "cursor" "$ROOT/.cursor/skills/avig"
    rule_source="$ROOT/.cursor-plugin/rules/avig.mdc"
    rule_dest="$ROOT/.cursor/rules/avig.mdc"
    if [ -f "$rule_source" ]; then
        mkdir -p "$ROOT/.cursor/rules"
        if [ ! -f "$rule_dest" ] || [ "$FORCE" -eq 1 ]; then
            cp "$rule_source" "$rule_dest"
            printf 'installed Cursor rule into %s\n' "$rule_dest"
        fi
    fi
fi

printf 'AVIG install complete. Run: node src/cli.mjs validate\n'
