# 09 — Implementation Log, part 26

Continues part 25 (`09-Implementation-Log-25.md`, near the 8 KB cap). Newest at the bottom; read the tail only.

## Session 187 — Design: B-117, the Feint's slot and lunge (v1.13.128, D-230, Q-048)
- Play-test: `FEINT_SHOT` screenshot (the Deep), viewed: violet diamond + white chevron read clearly beside the Decoy.
- Measured `huntrun --feint --slot=alt`, 4 seeds × 6 min, three rings, with a local, uncommitted patch tilting the dash
  toward the ray's origin by f = 0 / 0.5 / 1. Only f 0.5 kept D-206's pooled band, floor and ceiling (0.845); numbers in D-230.
- Observed: 11–12 Feints a row, so per-row kill rates are noise (one kill = 8 points); the bot's tunnel mining pins most
  reads (Q-048). Cost Feint vs Tracer slot flipped sign between probes: report only.
- Specced S-78b2 (slot 'alt' default, `FEINT_LUNGE` 0.5, pooled kill bound) in `07-…-23`; S-78d narrowed to that bound.
- B-117: fix specced (S-78b2). No gameplay code; `src/feint.js` restored after the probe (git diff clean).
