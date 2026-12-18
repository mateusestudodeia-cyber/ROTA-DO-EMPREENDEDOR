# Token Optimization Audit Checklist

## Severity Levels

- **CRIT:** >50% potential savings, fix immediately
- **WARN:** 10-50% savings, fix when convenient
- **INFO:** <10% savings or best practice

## 1. CLAUDE.md

| Check | Target | Severity |
|---|---|---|
| Global CLAUDE.md lines | <200 | CRIT if >500, WARN if >200 |
| Global CLAUDE.md tokens | <500 | CRIT if >2000, WARN if >500 |
| Project CLAUDE.md lines | <50 | WARN if >100 |
| Contains framework basics (inferrable) | No | WARN |
| Contains generic advice ("write clean code") | No | WARN |
| Has HTML comments (stripped before injection) | OK | INFO |
| Duplicates content from skills | No | WARN |

### What to Keep in CLAUDE.md
- Build/test/lint commands
- Non-obvious architecture decisions
- Critical constraints and gotchas
- Project-specific file paths

### What to Move Out
- Workflow instructions >200 tokens → skills
- Domain-specific rules → `.claude/rules/` (path-scoped)
- Repeated procedures → skills with scripts

## 2. Settings

| Check | Target | Severity |
|---|---|---|
| `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` set | 60-70 | WARN if missing or >75 |
| `CLAUDE_CODE_SUBAGENT_MODEL` set | Haiku | WARN if missing |
| `ENABLE_PROMPT_CACHING_1H` (API users) | 1 | WARN if missing |
| Session/daily limits configured | Any value | INFO if missing |
| VS Code `claudeCode.autosave` | false | CRIT if true |
| Model/effort thrashing (repeated back-and-forth) in session | Avoid | WARN if detected |
| Deliberate one-time tier pivot (e.g. plan on Opus → implement on Sonnet) | OK | INFO — consider `/model opusplan` to automate |

## 3. MCP Servers

| Check | Target | Severity |
|---|---|---|
| Total active servers | 2-6 | WARN if >6 |
| Servers with CLI equivalents | Remove | WARN per server |
| Servers missing `defer_loading` | Add | INFO per server |
| Servers with >30 tools | Consolidate | WARN |
| Total estimated schema tokens | <50K | CRIT if >100K |

### CLI Equivalents (Zero Token Overhead)
| MCP Server | CLI Alternative |
|---|---|
| GitHub MCP | `gh` CLI |
| AWS MCP | `aws` CLI |
| GCloud MCP | `gcloud` CLI |
| Kubernetes MCP | `kubectl` CLI |
| Docker MCP | `docker` CLI |

## 4. Skills

| Check | Target | Severity |
|---|---|---|
| Skills over 200 lines | 0 | WARN per skill |
| Skills over 500 lines | 0 | CRIT per skill |
| Missing `disable-model-invocation` | 0 | WARN per skill |
| Total metadata overhead | <5K tokens | INFO |
| Rarely-used skills loaded globally | 0 | WARN |

## 5. .claudeignore

| Check | Target | Severity |
|---|---|---|
| File exists | Yes | CRIT if missing |
| Covers `node_modules/` | Yes | CRIT if missing |
| Covers build output (`dist/`, `build/`, `.next/`) | Yes | WARN if missing |
| Covers `.git/` | Yes | WARN if missing |
| Covers lock files | Yes | INFO |
| Covers media/binary files | Yes | INFO |

## 6. Hooks

| Check | Target | Severity |
|---|---|---|
| PostToolUse Bash output filter | Exists | WARN if missing |
| Filters test runner output | Yes | WARN if missing |
| Filters build/compile output | Yes | INFO |
| PreToolUse command guards | Optional | INFO |

### Recommended PostToolUse Hook
```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "head -100"
          }
        ]
      }
    ]
  }
}
```

## 7. Cache Patterns (from JSONL transcripts)

Reliable fields (always present in JSONL):
- `cache_read_input_tokens` — 0 means cache miss, >0 means hit
- `cache_creation_input_tokens` — tokens written to cache that turn

Note: `cache_miss_reason` exists under `message.diagnostics` but is version-dependent and not guaranteed. Use `cache_read_input_tokens` for analysis.

| Check | Target | Severity |
|---|---|---|
| Cache hit rate per session | >80% | WARN if <80%, CRIT if <50% |
| Sessions with all-zero cache reads | 0 | CRIT — likely model/effort switch |
| Unusually large cache creation spikes | Rare | WARN — check for full reprocessing |

## 8. Model Selection (Main Thread)

See `references/model-selection.md` for the task→model decision ladder.

| Check | Target | Severity |
|---|---|---|
| Frontier model (Opus/Fable) used for routine tasks (boilerplate, routine review, docs) | No | CRIT if consistent pattern |
| Escalation ladder followed (start cheap, escalate only on demonstrated failure) | Yes | WARN if not |
| `/fast` mode enabled for non-critical work | No | WARN |
| Model tier matches task complexity per session | Yes | INFO |

## 9. General Practices

| Check | Target | Severity |
|---|---|---|
| Using Edit over Write | Always | WARN if Write used on existing files |
| Grep/find before Read | Always | INFO |
| Sessions under 30 turns | Yes | WARN if >50 |
| Using subagents for research | Yes | INFO |
| Path-scoped rules in `.claude/rules/` | Has some | WARN if empty |

## Savings Reference

| Optimization | Typical Savings |
|---|---|
| CLAUDE.md trim (3K→300 tokens) | 91.9% of CLAUDE.md cost |
| Skills progressive disclosure | Up to 98% vs inline |
| .claudeignore added | 85.5% context reduction |
| MCP server removal (CLI alt) | ~1,300 tokens/server/message |
| Path-scoped rules | 41% overhead reduction |
| Subagent model → Haiku | 3-5x per delegated task |
| Cache TTL extension (5m→1h) | 82% input cost reduction |
| Edit vs Write | 95% per file modification |
| Auto-compact 83%→65% | Fewer expensive late compactions |
| Opus/Fable → Sonnet for routine tasks | ~40-60% per task |
