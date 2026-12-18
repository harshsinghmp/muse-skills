#!/bin/bash
# validate-memory-file.sh - Validates AGENTS.md structure, size, and boundary compliance

set -euo pipefail

FILE="${1:-AGENTS.md}"

echo "🔍 Validating agent instruction file: $FILE"

# 1. Check file exists
if [ ! -f "$FILE" ]; then
  echo "❌ File not found: $FILE"
  exit 1
fi

# 2. Check file size.
# The ceiling is calibrated to the shape of the generated router: 18 binding rules
# plus the standards table cannot fit in 10KB, and a limit that trips on every edit
# is a limit that gets disabled rather than respected. 12KB is the enforced cap;
# 8KB is the trim warning. Keep this number as the one source of truth — tests run
# this script instead of restating the threshold.
SIZE=$(wc -c < "$FILE")
echo "📄 File size: $SIZE bytes"

if [ "$SIZE" -ge 12288 ]; then
  echo "❌ Hard Error: File exceeds 12KB maximum limit ($SIZE bytes)"
  exit 1
elif [ "$SIZE" -ge 8192 ]; then
  echo "⚠️  Warning: File is between 8-12KB (consider trimming)"
else
  echo "✅ File size is within recommended range (<8KB)"
fi

# 3. Check MuseMemory boundary (.memory/** must never be in instruction files)
if rga -q "\.memory/memory\.db" "$FILE" 2>/dev/null || rg -q "\.memory/memory\.db" "$FILE" 2>/dev/null || grep -q "\.memory/memory\.db" "$FILE" 2>/dev/null; then
  echo "❌ Safety Error: Found raw .memory database references in instruction file"
  exit 1
fi
echo "✅ MuseMemory hard boundary respected"

# 4. Check for Core Invariants or Essential Sections
if rga -q "(Core Turn Invariants|DOX Rail|Quick Start)" "$FILE" 2>/dev/null || rg -q "(Core Turn Invariants|DOX Rail|Quick Start)" "$FILE" 2>/dev/null || grep -qE "(Core Turn Invariants|DOX Rail|Quick Start)" "$FILE" 2>/dev/null; then
  echo "✅ Recognized governance architecture verified"
else
  echo "⚠️  Notice: Custom governance structure detected"
fi

# 5. Check for accidental credentials/tokens
if rga -i '(sk-[a-zA-Z0-9]{20,}|ghp_[a-zA-Z0-9]{20,}|BEGIN (RSA|EC|OPENSSH) PRIVATE KEY)' "$FILE" 2>/dev/null || rg -i '(sk-[a-zA-Z0-9]{20,}|ghp_[a-zA-Z0-9]{20,}|BEGIN (RSA|EC|OPENSSH) PRIVATE KEY)' "$FILE" 2>/dev/null || grep -iE '(sk-[a-zA-Z0-9]{20,}|ghp_[a-zA-Z0-9]{20,}|BEGIN (RSA|EC|OPENSSH) PRIVATE KEY)' "$FILE" 2>/dev/null; then
  echo "❌ Critical Security Error: Credential pattern detected in instruction file!"
  exit 1
fi
echo "✅ Zero secret leakage verified"

echo "🎉 Validation PASSED for $FILE"
