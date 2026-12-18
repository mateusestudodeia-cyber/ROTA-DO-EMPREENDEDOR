# Claude Model Pricing Reference — July 2026

## Per 1M Tokens

| Model | Input | Output | Cache Write (5m) | Cache Write (1h) | Cache Read |
|---|---|---|---|---|---|
| Fable 5 | $10.00 | $50.00 | $12.50 | $20.00 | $1.00 |
| Opus 4.8 | $5.00 | $25.00 | $6.25 | $10.00 | $0.50 |
| Sonnet 5 (intro, expires Aug 31) | $2.00 | $10.00 | $2.50 | $4.00 | $0.20 |
| Sonnet 5 (standard, Sep 1+) | $3.00 | $15.00 | $3.75 | $6.00 | $0.30 |
| Sonnet 4.6 | $3.00 | $15.00 | $3.75 | $6.00 | $0.30 |
| Haiku 4.5 | $1.00 | $5.00 | $1.25 | $2.00 | $0.10 |

## Cost Ratios (vs Haiku)

| Model | Input | Output |
|---|---|---|
| Haiku 4.5 | 1x | 1x |
| Sonnet 5 (intro) | 2x | 2x |
| Sonnet 4.6 | 3x | 3x |
| Opus 4.8 | 5x | 5x |
| Fable 5 | 10x | 10x |

## Cache Economics

- Cache read = 10% of input cost (90% savings on cache hits)
- 5-minute cache write = 1.25x input (break-even after 1 read)
- 1-hour cache write = 2x input (break-even after 2 reads)
- Active coding keeps cache warm indefinitely (each hit resets timer)

## Subscription Tiers

| Plan | Cost | Default Model | Break-even vs API |
|---|---|---|---|
| Pro | $20/mo | Sonnet | ~10M tokens/mo |
| Max 5x | $100/mo | Opus | ~50M tokens/mo |
| Max 20x | $200/mo | Opus | ~100M tokens/mo |

*Pricing valid as of July 2026.*
