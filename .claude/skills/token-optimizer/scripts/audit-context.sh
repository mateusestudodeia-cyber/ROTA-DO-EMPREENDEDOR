#!/usr/bin/env bash
# Gather token optimization metrics for the current project.
# Output is plain text, designed to be piped into a subagent for analysis.

set -uo pipefail

echo "=== TOKEN OPTIMIZER AUDIT ==="
echo "Date: $(date -Iseconds)"
echo "Project: $(basename "$(pwd)")"
echo "Directory: $(pwd)"
echo ""

# --- CLAUDE.md ---
echo "=== CLAUDE.md FILES ==="
for f in $(find . -maxdepth 3 -name "CLAUDE.md" 2>/dev/null) ~/.claude/CLAUDE.md; do
  if [ -f "$f" ]; then
    lines=$(wc -l < "$f")
    words=$(wc -w < "$f")
    est_tokens=$((words * 3 / 4))
    echo "$f: ${lines} lines, ${words} words, ~${est_tokens} est. tokens (0.75 tok/word)"
  fi
done
echo ""

# --- Settings ---
echo "=== SETTINGS FILES ==="
for f in ~/.claude/settings.json .claude/settings.json .claude/settings.local.json; do
  if [ -f "$f" ]; then
    echo "--- $f ---"
    cat "$f"
    echo ""
  else
    echo "--- $f --- NOT FOUND"
  fi
done
echo ""

# --- Environment vars ---
echo "=== RELEVANT ENV VARS ==="
echo "CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=${CLAUDE_AUTOCOMPACT_PCT_OVERRIDE:-not set}"
echo "CLAUDE_CODE_SUBAGENT_MODEL=${CLAUDE_CODE_SUBAGENT_MODEL:-not set}"
echo "ENABLE_PROMPT_CACHING_1H=${ENABLE_PROMPT_CACHING_1H:-not set}"
echo "ANTHROPIC_MODEL=${ANTHROPIC_MODEL:-not set}"
echo ""

# --- MCP config ---
echo "=== MCP CONFIGURATION ==="
for f in .mcp.json ~/.claude/.mcp.json; do
  if [ -f "$f" ]; then
    echo "--- $f ---"
    cat "$f"
    echo ""
  else
    echo "--- $f --- NOT FOUND"
  fi
done
echo ""

# --- Skills ---
echo "=== SKILLS INVENTORY ==="
skills_dir="${HOME}/.claude/skills"
if [ -d "$skills_dir" ]; then
  skill_count=$(find "$skills_dir" -name "SKILL.md" 2>/dev/null | wc -l)
  echo "Total skills: ${skill_count}"
  echo ""
  echo "Skill sizes (lines):"
  find "$skills_dir" -name "SKILL.md" -exec wc -l {} + 2>/dev/null | sort -rn | head -15
  echo ""
  echo "Skills missing disable-model-invocation:"
  find "$skills_dir" -name "SKILL.md" -exec sh -c '
    if ! grep -q "disable-model-invocation" "$1" 2>/dev/null; then
      echo "  MISSING: $1"
    fi
  ' _ {} \;
else
  echo "No skills directory found at ${skills_dir}"
fi
echo ""

# --- Plugins ---
echo "=== PLUGINS ==="
for f in ~/.claude/settings.json .claude/settings.json; do
  if [ -f "$f" ]; then
    plugins=$(grep -c '"plugin:' "$f" 2>/dev/null || echo "0")
    echo "$f: ${plugins} plugin references"
  fi
done
echo ""

# --- .claudeignore ---
echo "=== .CLAUDEIGNORE ==="
if [ -f .claudeignore ]; then
  echo "EXISTS — contents:"
  cat .claudeignore
else
  echo "MISSING — no .claudeignore found"
fi
echo ""

# --- .claude/rules ---
echo "=== PATH-SCOPED RULES ==="
rules_dir=".claude/rules"
if [ -d "$rules_dir" ]; then
  rule_count=$(find "$rules_dir" -type f 2>/dev/null | wc -l)
  echo "Rules directory: ${rule_count} files"
  find "$rules_dir" -type f -exec echo "  {}" \;
else
  echo "No .claude/rules/ directory"
fi
echo ""

# --- Hooks ---
echo "=== HOOKS ==="
for f in ~/.claude/settings.json .claude/settings.json .claude/settings.local.json; do
  if [ -f "$f" ] && grep -q '"hooks"' "$f" 2>/dev/null; then
    echo "--- Hooks in $f ---"
    grep -A 10 '"hooks"' "$f" | head -15
    echo ""
  fi
done
hook_count=$(grep -rl '"hooks"' ~/.claude/settings.json .claude/settings.json .claude/settings.local.json 2>/dev/null | wc -l)
if [ "$hook_count" -eq 0 ]; then
  echo "No hooks configured in any settings file"
fi
echo ""

# --- Cache patterns (recent transcripts) ---
echo "=== CACHE PATTERNS (last 24h) ==="
project_hash=$(echo "$(pwd)" | sed 's/\//-/g')
transcript_dir="${HOME}/.claude/projects/${project_hash}"
if [ -d "$transcript_dir" ]; then
  recent=$(find "$transcript_dir" -name "*.jsonl" -mtime -1 2>/dev/null | head -3)
  if [ -n "$recent" ]; then
    echo "Scanning recent transcripts..."
    for f in $recent; do
      hits=$(grep -o '"cache_read_input_tokens":[1-9][0-9]*' "$f" 2>/dev/null | wc -l)
      misses=$(grep -o '"cache_read_input_tokens":0' "$f" 2>/dev/null | wc -l)
      total=$((hits + misses))
      if [ "$total" -gt 0 ]; then
        hit_rate=$((hits * 100 / total))
        echo "--- $(basename "$f") ---"
        echo "  Hits: ${hits}, Misses: ${misses}, Total: ${total}, Hit rate: ${hit_rate}%"
        if [ "$hit_rate" -lt 80 ]; then
          echo "  WARNING: Low cache hit rate — check for model/effort switching or MCP churn"
        fi
      fi
    done
  else
    echo "No transcripts from last 24h"
  fi
else
  echo "No project transcript directory found"
fi
echo ""

# --- VS Code settings check ---
echo "=== VS CODE SETTINGS ==="
vscode_settings=".vscode/settings.json"
if [ -f "$vscode_settings" ]; then
  autosave=$(grep -o '"claudeCode.autosave"[[:space:]]*:[[:space:]]*[a-z]*' "$vscode_settings" 2>/dev/null || echo "not set")
  echo "claudeCode.autosave: ${autosave}"
else
  echo "No .vscode/settings.json found"
fi
echo ""

echo "=== AUDIT COMPLETE ==="
