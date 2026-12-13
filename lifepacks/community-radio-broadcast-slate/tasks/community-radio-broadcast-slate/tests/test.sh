#!/bin/bash
# Verifier entry point for community-radio-broadcast-slate.
# Scores one snapshot of all 7 Apps and the chat log, emitting Harbor's reward.json
# and item-level outcome.json without touching live App state.
set -uo pipefail

TESTS_DIR="$(cd "$(dirname "$0")" && pwd)"
LOG_DIR="${PALE_LOG_DIR:-/logs/verifier}"
STATE="${PALE_STATE_FILE:-/var/pale/collect/state.json}"
mkdir -p "$LOG_DIR"

if [ ! -f "$STATE" ]; then
  echo "test.sh: no state snapshot at $STATE" >&2
  exit 1
fi
cp "$STATE" "$LOG_DIR/state.json"
node "$TESTS_DIR/test_outcomes.cjs" "$LOG_DIR/state.json" "$LOG_DIR"
