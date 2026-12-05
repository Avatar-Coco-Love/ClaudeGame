# 09 — Implementation Log, part 40

Continues `09-Implementation-Log-39.md` (part 39 at 7.5 KB after session 306). Newest last.

## Session 307 — Design: M29 Leanings planned (v1.22.248, D-371, D-372)
- Play-test (1280×720, Drift, pinned seed, 40 s of mining with keys + mouse): the loop reads; cargo fills at 20 in
  ~40 s. **B-155:** at that moment the toast "Cargo full — return to the Nexus" and the bottom hint "Cargo full — follow
  the arrow back to the Nexus" show together (one thing said twice). Logged for Audit 309 (D-372). No page errors.
- Choice: M22…M28 each added a site kind; every cycle is still the same game on a new seed (D-062 deferred cycle
  variety). M29 = Leanings: a New Cycle's world holds twice one family (knots / chords / seeps / bolides), picked from
  two seeded offers or Plain. Specs S-100a…c in `07-Build-Specs-43.md`; Q-071 (New World offer) open, leaning no.
- Probe (node, 16 seeds × 160 / 256, `src/` copied with one count doubled): knots 16 / 15.9, chords 24, seeps 12,
  bolides 8 placed; later families lose ≤ 1 site in 16 worlds; all four doubled at once: knots 14, seeps 11.5,
  bolides 7 (so one family a world). `new Game` 256 within noise (20.7–24.0 ms vs 23.1).
- Code read for the specs: site counts are module constants (`KNOT_MAX` etc. bound the `valid*Skip` filters), so S-100a
  makes them per game; `main.js` New Cycle still uses `confirm()` (the chooser replaces it in a `back.js` layer).
