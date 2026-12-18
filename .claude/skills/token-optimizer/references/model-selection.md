# Model Selection by Task

## Why this matters

Over-reaching for the most expensive available model is the single biggest real-world source of token waste — far more than infrastructure or config. Whatever tiers exist, the default habit should be the right model for the job, not the biggest one.

## The escalation ladder

Default to the cheapest model that can plausibly do the task. Escalate only when the cheaper tier demonstrably fails on that specific task — not preemptively "just in case."

## Task → model table

| Task | Default | Escalate to | When |
|---|---|---|---|
| Boilerplate, simple scripts, utility functions | Haiku | Sonnet | output quality insufficient |
| Routine code review on a familiar codebase | Sonnet | — | rarely needed |
| Writing tests for existing code | Sonnet | — | |
| Docs / README drafting | Sonnet | — | |
| Multi-file refactor across a repo | Sonnet (agentic) | Opus | repo too large/complex for Sonnet to hold context |
| Debugging complex or distributed systems | Sonnet first | Opus | only after Sonnet is genuinely exhausted, not preemptively |
| Architecture decisions / design review | Sonnet draft | Opus | decision has high blast radius |
| Security review of code or infra | Sonnet first pass | Opus | full-codebase reasoning needed to catch subtle issues |
| Batch or repetitive inference at scale | Haiku | — | volume work, correctness bar is low |

## Check the cache before escalating model tier

A cache-cold Opus session costs more than a cache-warm Sonnet session doing the same work. Before bumping the model because a task feels slow or the output feels thin, confirm:

- Cache hit rate for the session (see the cache pattern check in `checklist.md`)
- Whether the prompt itself is the bottleneck — unclear task framing often looks like "the model isn't capable enough" when it's actually "the ask wasn't specific enough"

## Switching models mid-session

You *can* switch tiers on the go with `/model haiku|sonnet|opus|opusplan`; conversation history carries over. The warning Claude Code shows ("your next response will be slower and use more tokens") is not a block — it's the honest cost. The prompt cache is per-model, so switching forces the entire history to be re-read cold on the next turn (no 90% cache-read discount). After that one rebuild, the new model rides a warm cache again.

So switching is a judgment call, not a flat "never":

- **Worth it:** a deliberate one-time pivot between phases — e.g., Opus for architecture/planning, then drop to Sonnet or Haiku for the long implementation phase. One cold rebuild, then cheap turns for the rest of the phase.
- **Wasteful:** flipping back and forth repeatedly in a short session. Each flip pays a full re-read; the accumulated rebuilds often cost more than just staying on the pricier model would have.

### `/model opusplan` — automatic tier switching

`/model opusplan` handles the plan→implement pivot for you: Opus while in plan mode (Shift+Tab), auto-dropping to Sonnet once you exit plan mode to implement. Teams report ~60-80% savings vs. running Opus the whole time, without any manual flipping.

### Subagents are the cache-safe escape hatch

For a one-off subtask that needs a different tier, prefer a subagent over switching the main session. Subagents maintain their own independent cache, so a Haiku exploration or a one-shot Opus reasoning call runs without invalidating the main thread's warm cache at all. This is almost always cheaper than a round-trip `/model` switch just to handle one subtask.

## Fast / priority modes

Some harnesses offer a "fast" or "priority" mode that trades cost for latency, usually by running on a bigger model or a priority queue. Claude Code's `/fast` mode, for example, runs on Opus with faster output. Treat these the same as any other frontier-model escalation: justify it per task, don't leave it on by default. A session with `/fast` on for routine work pays Opus-tier cost for no capability benefit.

## What not to do

- Don't reach for the frontier model because you're unsure what tier a task needs — start cheap, escalate on demonstrated failure.
- Don't leave `/fast` mode on across a whole session for tasks that don't need the speed.
- Don't conflate "I want higher quality" with "I need a bigger model" — often the fix is a better prompt or more context, not a bigger model.
