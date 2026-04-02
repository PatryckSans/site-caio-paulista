#!/bin/bash
# Scan staged files for common secret patterns
PATTERNS=(
  'AKIA[0-9A-Z]{16}'
  'aws_secret_access_key'
  'aws_access_key_id'
  '-----BEGIN.*PRIVATE KEY-----'
  'sk-[a-zA-Z0-9]{20,}'
  'ghp_[a-zA-Z0-9]{36}'
  'xox[bpoas]-[a-zA-Z0-9-]+'
)

STAGED=$(git diff --cached --name-only --diff-filter=ACM | grep -v 'check-secrets.sh')
[ -z "$STAGED" ] && exit 0

FOUND=0
for pattern in "${PATTERNS[@]}"; do
  MATCHES=$(echo "$STAGED" | xargs grep -lPn "$pattern" 2>/dev/null)
  if [ -n "$MATCHES" ]; then
    echo "🚨 Possible secret found matching pattern: $pattern"
    echo "$MATCHES"
    FOUND=1
  fi
done

if [ "$FOUND" -eq 1 ]; then
  echo ""
  echo "❌ Commit blocked — remove secrets before committing."
  exit 1
fi
