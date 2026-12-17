#!/bin/sh
set -eu

action=${1:?Choose check or setup}
case "$action" in check|setup) ;; *) exit 2 ;; esac

# The extension host can retain its pre-install PATH until VS Code restarts.
cli=$(command -v coderabbit || true)
if [ -z "$cli" ] && [ -x "${CODERABBIT_INSTALL_DIR:-$HOME/.local/bin}/coderabbit" ]; then
    cli="${CODERABBIT_INSTALL_DIR:-$HOME/.local/bin}/coderabbit"
fi

# Checking availability never executes the CLI or downloads anything.
if [ "$action" = check ]; then
    if [ -n "$cli" ]; then exit 0; else exit 3; fi
fi

if [ -z "$cli" ]; then
    installer=$(mktemp)
    trap 'rm -f "$installer"' EXIT HUP INT TERM
    curl --fail --silent --show-error --location --connect-timeout 15 --max-time 120 --proto '=https' --proto-redir '=https' \
        https://cli.coderabbit.ai/install.sh -o "$installer"
    # Skills do not need authentication. Leave sign-in to the first CLI review.
    CRS=vsc1 CR_CLI_SKIP_LOGIN=1 sh "$installer"
    cli="${CODERABBIT_INSTALL_DIR:-$HOME/.local/bin}/coderabbit"
fi

"$cli" --version
if ! "$cli" --help | grep -Eq '^[[:space:]]+skills([[:space:]]|$)'; then
    echo 'This CLI does not support skills yet. Run coderabbit update, then retry Set up CLI and skills.' >&2
    exit 1
fi
"$cli" skills
