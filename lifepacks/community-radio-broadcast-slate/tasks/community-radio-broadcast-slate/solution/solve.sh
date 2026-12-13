#!/bin/bash
# Reference solution entry point for community-radio-broadcast-slate. Usage: solve.sh SESSION_ID
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
node "$DIR/reference.cjs" "$1"
