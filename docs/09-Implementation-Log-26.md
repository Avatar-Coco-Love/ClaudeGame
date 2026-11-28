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

## Session 188 — Build: S-78b2a, the Feint's lunge (v1.13.129, D-231, Q-049)
- Built the lunge (`feint.js`: open side − `FEINT_LUNGE` × the ray, normalised; the tell chevron uses it) and the pooled
  per-mode kill bound in `huntrun --feint`. `feint.cjs`: the lunge check (vx < 0 with an east ray, chevron along it) fails
  on the old code; the slot-hook check now names the default.
- Measured D-206 with slot 'alt' at 8 seeds for f 0.3…0.7 and 1.0 (D-231): only 0.35 passes, and it then fails D-218's
  Surge floor (−0.1 %) and the Drift kill bound. So 'alt' stays a hook (S-78b2b, Q-049); B-117 stays open.
- Observed: Deep Surge's hunter cost is +0.6 % with today's rule: no margin, every Feint variant tips it below 0. In the Kiln
  a Feint in the second slot roughly halves the Surge cost (26.9 % → 17.7 % at 0.35): it dodges instead of closing.
