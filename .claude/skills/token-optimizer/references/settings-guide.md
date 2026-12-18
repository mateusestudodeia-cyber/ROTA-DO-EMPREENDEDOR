# Recommended Settings for Token Optimization

## Environment Variables

| Variable | Default | Recommended | Impact |
|---|---|---|---|
| `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` | 83.5% | `65` | Compact earlier, avoid expensive late compactions |
| `CLAUDE_CODE_SUBAGENT_MODEL` | (parent model) | `claude-haiku-4-5-20251001` | 3-5x cheaper research/exploration |
| `ENABLE_PROMPT_CACHING_1H` | 0 (API only) | `1` | Extend cache TTL from 5m to 1h (API key users only) |

## settings.json Example

```json
{
  "env": {
    "CLAUDE_AUTOCOMPACT_PCT_OVERRIDE": "65",
    "CLAUDE_CODE_SUBAGENT_MODEL": "claude-haiku-4-5-20251001",
    "ENABLE_PROMPT_CACHING_1H": "1"
  }
}
```

## Key Thresholds

### Auto-Compaction
- **83.5% (default):** Compacts at ~167K/200K — model is at its least capable, compaction itself is expensive
- **60-70% (recommended):** Earlier compaction preserves quality; manual `/compact` at 50-60% is even better
- **Below 50%:** Unnecessary — wastes a compaction cycle

### Cache TTL
- **5 minutes (API default):** Fine for fast iteration; avoid sleeping >270s between turns
- **1 hour (ENABLE_PROMPT_CACHING_1H):** For sustained sessions; 2x write cost but amortized over many reads
- **Subscription users:** Always get 1h TTL; this setting is irrelevant

### The 270-Second Rule
- Cache stays warm under 270s between messages
- At ~300s: cache miss window
- Over 300s: full cache miss, all context reprocessed
- Never `sleep 300` in scripts — use 270 or 1200+

## VS Code Integration

### Autosave Cache Killer
`claudeCode.autosave: true` triggers LSP diagnostic updates that mutate tool results, causing full cache invalidation. Disable it:
```json
// VS Code settings.json
{
  "claudeCode.autosave": false
}
```

## What NOT to Change

- **Model/effort mid-session (thrashing):** Each switch invalidates the entire cache prefix and forces a cold re-read. Repeated back-and-forth flips accumulate rebuild cost that often exceeds just staying on the pricier model. A single *deliberate* pivot between phases (plan on Opus → implement on Sonnet) is fine — or use `/model opusplan` to automate that boundary. For one-off different-tier subtasks, use a subagent (independent cache, no main-thread invalidation) instead of switching. See `references/model-selection.md`.
- **MCP servers mid-session:** Connecting/disconnecting changes tool schemas = cache miss
- **Precompute compaction:** `precomputeCompactionEnabled` can cost ~$5/session if stale; check issue #70459 if seeing unexpected costs
