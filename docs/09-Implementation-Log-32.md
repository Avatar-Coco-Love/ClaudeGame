# 09 — Implementation Log, part 32

Continues `09-Implementation-Log-31.md`; sessions 227–228 archived in audit 234 (`archive/2026-12-01-09-sessions-224-228.md`), 229–233 in audit 239 (`archive/2026-12-02-09-sessions-229-233.md`). Newest last.

## Session 234 — Audit: B-136 a Geode across the Veil / Deep line, 09 archive (v1.16.175, D-283)
- No subagent tool: sweep in-session, newest code first (D-232): `geode.js` (grow, re-crust listener and its nesting
  with the boss / minimap listeners, yield lift, load clamps), its hooks in `craft.js`, `boss.js` refund, `weave.js`,
  every `destroy` caller (Burrower is Kiln-only, Wake / shatter yields are lifted). No open debt carried twice (D-144).
- **B-136** (fixed): a Veil Geode on the Deep line grew Crystal into Deep cells; picked up, `geodeLoose` (ore keyed by
  the cell's ring) dropped 4 of its 8 cells in one frame, and a reload made them ROCK. Now growth stays in the Geode's
  ore's rings. New `geode.cjs` row fails on v1.16.174 (kept false), passes after.
- Checked, no bug: D-281 / D-282 numbers match `config.js`; re-crust inside `destroy` leaves later listeners seeing
  ROCK (boss `onBroken` wants EMPTY: a lair cell is never a grown one). Watch: a lair refund (old saves only) skips
  grown cells. Archived 09 sessions 224–228 and 05 v1.14.151–160 word for word.
- Workflow review: too little: S-88a's test `site()` kept only clean interior sites, so the ring line never ran. Too
  much: none seen. Rule (D-283): a clean-filter test site gets a sibling on the line it avoids.

## Session 235 — Build: S-88b Geode map mark, legend, Guide card, toast, chime (v1.16.176, D-284)
- `geode.js`: `drawGeodeMarks` (minimap + map view, notes the legend kind `geode`), `armGeodes` (called by the
  deposit), the toast and `audio.geode()` in the growth step. `maplegend.js` Geode row; `guide.js` `CRAFT_CARDS`.
- Tests: new `geodemap.cjs` (mark colour / alpha, toast rate limit, deposit arms, legend iff placed, minimap pixel);
  `guide.cjs` (S-81 reads the first list only now; Geode dim / lit); `audio.cjs` chime row (peak −36.1 dBFS < pickup
  −27.6). All new rows need code absent on v1.16.175.
- Smoke caught it: a 16th legend kind wrapped to 5 lines at 320 Large; column gap 9 → 7 px (D-284).
- **B-137** (open, flaky): `drawcost` "20 light holes ≤ 2×" read 2.30× once in a full smoke (1.63–1.75× alone,
  1.67× in the run before; no light code touched). Timing under load; logged in `04` Debt if it repeats.
- Seen at 390×844: the map legend shows "Nexus · ⬢ Geode" (cyan); the mark is small but clear beside the Nexus.
