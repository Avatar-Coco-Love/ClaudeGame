# 07 — Build Specs, part 43: M29 Leanings (Design 307, D-371)

A New Cycle's world leans one way: the player picks one of two seeded leanings (or Plain) on the New Cycle card, and
that world holds twice one site family. Identity, not power (D-062): no stat, bank or unlock carries; cycle 0 never
leans (the Hearth teaches the base game). Order (D-372): S-100a → S-100b → S-100c. One PR each (D-063), each usable
end to end (D-139). Numbers in `config-2.js`; `main.js` (569) and `render.js` (587) near 600: a call at most there,
the chooser in a new `leanui.js`, the rule in a new `lean.js`.

**Design 307 probe** (node, 16 seeds × 160 / 256, one family × 2 at a time, a copy of `src/` with the count edited):
knots 16 / 16 at 160, 15.9 at 256; chords 24 / 24 both; seeps 12 / 12 both; bolides 8 / 8 both. The families drawn
after the doubled one lose ≤ 1 site in 16 worlds (knots 7.88 of 8 beside doubled chords). All four doubled at once does
not fit (knots 14, seeps 11.5, bolides 7): one family a world. `new Game` time within noise (256: 20.7–24.0 ms vs 23.1).

## S-100a — Leanings: the pick, the counts, save (M29, D-371)
- **Table** (`config-2.js`): `LEANINGS` = { knotted: { family: 'knot', name: 'Knotted', x: 2 }, resonant: chord,
  welling: seep, heavy: bolide } (names: Knotted, Resonant, Welling, Heavy). `lean.js`: `siteCount(base, family,
  lean)` = base × x for the leaning's family, else base; `leanOffer(seed)` = two distinct keys from a fresh
  `seededStream(seed, 'lean')` (D-025).
- **Counts:** `knotSites`, `chordSites` (via `framed` in `makeChords`), `seepSites`, `bolideSites` take the world's counts through
  `siteCount` (the lean passed down `setupWorld` → `siteChain` / `framedEach`, never module state: D-369 rejected
  hidden state on a shared World). `KNOT_MAX` etc. become per-game (`game.knots.max`…); the `valid*Skip` filters and
  any save array check use the game's count. A grown world keeps its leaning; its inner sites come from the 160 frame
  with the same leaning.
- **The card:** New Cycle (title button and the ending card) opens a chooser layer (`leanui.js`, a `back.js` layer;
  Esc / back cancels, as the old `confirm` did): the confirm text kept, then three buttons, the two offered leanings
  ("Knotted — twice the knots") and "Plain". The next world's seed is drawn before the card so the offer is that
  seed's; the pick goes in `carry.lean`. The title's cycle line adds " · Knotted" when leaning.
- **Save (format + 1, upgrade step):** `lean` = a key or null; an old save → null (plain: same sites as today).
  An unknown key → null (B-037).
- **Checks (`lean.cjs`, fails on today's code: no module):** each leaning places ≥ 15 / 16 of its doubled family
  at 160 and 256 (64 seeds) and every other family ≥ 97 % of plain; plain (null) worlds byte-identical to today's
  (sites + cells, 20 seeds: the D-369 dump); the offer is two distinct keys, seeded; cycle 0 / New World never leans;
  Drift = Surge sites; a save round trip keeps `lean` and the sites; a format-39 save loads plain; a knotted world's
  ninth knot frees and saves like the first; the chooser's Esc leaves the old world untouched.

## S-100b — Leanings read: title, Nexus, map legend, Guide, toast
- The world says which way it leans wherever a player looks for what is left: the start toast "Cycle n · Knotted:
  twice the knots" (once, unsaved); the map legend's header line "Leaning: Knotted" (no new row; fit rules of D-367
  hold at 320 Large, `mapview.cjs`); the Nexus tab's top line; a Guide card "Leanings" (dim until cycle 1).
- The chooser shows each leaning's glyph (the family's map mark: loop, chord lime, seep, hexagon) beside its name.
- Checks (`leanview.cjs`): toast once; legend header only when leaning and within the 320 fit; Guide card dim at
  cycle 0; the chooser's three buttons fit 320×568 Large (≥ 44 px tall each). One screenshot 390×844 of the chooser.

## S-100c — `leanrun` gate: each leaning plays fair (M29 ✅ when green) — built (Build 311, D-376: 32 seeds)
- `tools/leanrun.mjs` (in smoke via `lean.cjs`, the `knotrun` pattern): for each leaning, 16 seeds × 160 / 256: the
  doubled family's own gate run (`knotrun` / `chordrun` / `seeprun` / `bolidrun` worth ÷ mine) stays inside that gate's
  band (a doubled family's sites may sit closer together: the second site of a pair must not pay as if free), Surge ÷
  Drift within the band of D-002 (0.9…1.1), and `new Game` at 256 ≤ plain + 15 % (node median).
- If a band fails, the fix is that family's `LEANINGS` x (2 → 1.5), never its per-site pay (one pay a site kind).
- Version: M29 ✅ takes the next minor (D-357 ship order); `MINOR_NAMES` names it (D-368's check).

## Cut (D-371)
A harder world per cycle (compounds, D-062); a random leaning with no pick; leanings that stack over cycles; Temper
× 2 (256 and Kiln only, a 160 world could not lean that way); leanings that halve a family (a player who
learned a kind would meet fewer of it; doubling is the whole rule); new site kinds per leaning; offering a leaning on New World (Q-071).
