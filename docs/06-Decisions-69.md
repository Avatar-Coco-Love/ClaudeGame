# 06 — Decisions log, part 69

Continues `06-Decisions-68.md` (part 68 at 7.9 KB after D-460; same rules: supersede, never edit; list rejected
alternatives). D-461 on.

## D-461 — Audit 384: one "Copied" timer per label (B-174); a reused helper is tested twice at once
- B-174: `copyCode` (`worldcode.js`) kept one module timer for "Copied" (B-172). S-109b reused it for every row of the
  Cycles sheet, so a second row's tap cleared the first row's reset and its label stayed "Copied" until the sheet
  redrew. Now a `WeakMap` keeps one timer per label; B-172's restart on the same label holds. `worldcode.cjs` taps two
  rows 0.3 s apart and needs both labels back after 1.7 s (fails on the old code).
- Workflow review (D-138): the last two audits each found one bug, both in the newest UI, and B-174 is B-172's fix
  undone by reuse. Rule (here, not CLAUDE.md: it sits at its 8 KB cap): a helper with module state that a PR reuses in a list gets a check with
  two instances at once. Too much: none found this round (the sweep was ~10 files). Too little: nothing new.
- B-175 (`pwa.cjs`): the offline check waits till the warm cache stops growing, not only for 3 files (stricter, not weaker).
- Rejected: a timer stored on the label element (an expando on a DOM node); dropping the label change on the sheet
  (the Ending and the sheet should read alike, S-109b).

## D-462 — S-111b: a found Spire says what it needs; M40 ✅ v1.34
- `spireNeed(g)` (`spirehint.js`): in an unlit Spire's interior with fed < 80, "This Spire needs 80 ▲ (n fed): bring
  Prisms" with no ▲ held, else "Feeding the Spire: n / 80 ▲"; right after the primed lines in `hint()`. The string is
  in the HUD key, so fed updates live. `spireTip(g)`: outside every Spire, ≥ 1 seen, some unlit, none primed, < 80 ▲
  held → "Spires take 80 ▲ each: Prisms grow past 32 cells" as the slot's last line. Not in the tutorial.
- Spec reading: "the slot's last line" = the final fallback (after the Cyan-veins line, exclusive in practice).
- Rejected: the tip while a primed Spire waits (the primed Spire is the task, not more ▲); counting fed ▲ toward
  the 80 held (the tip is about where ▲ comes from); a pointer to the Spire (cut in `07-…-57`).

## D-463 — B-176: the hint wraps on every portrait phone (≤ 480 px), not only ≤ 380 px
- Play-test (Build 386, iPhone 12 390 × 844): the goal line was cut to "…find and…", Surge's ▲-wall line and the primed
  Spire's facet line too: nowrap + ellipsis above 380 px. The ≤ 380 px wrap + Core Matrix clearance (84 px; Large 92 px)
  now cover ≤ 480 px; the Large-only hint wrap at ≤ 420 px is folded in. Above 480 px the slot stays one line.
- Check: `hintwrap.cjs` sets every hint string (plain literals in `hint()` and the lesson table, plus the built lines)
  at 360–480 px, normal + Large: no "…", ≤ 2 lines, below Core Matrix. A new long hint is swept automatically (D-318
  shortened one line by hand: a rule broken twice gets a check).
- Rejected: wrapping at every width (desktop has room; the button's clearance stays put there); shortening the lines
  again (the goal line is the world's purpose, D-459); a 3-line allowance (pushes Core Matrix up the screen).

## D-464 — Design 387: M41 the way out (the goal's distance said; the band on the map); first upgrade unchanged
- Play-test + measure (`07-Build-Specs-58.md`): no screen measures "64 cells"; a straight dig to the Deep's edge sees a
  Spire on 32 % of bearings, the rest sweep a median 35 cells (p90 79). M41 (onboarding, `04-Roadmap-10` item 4):
  S-112a the goal line carries the core's live distance ("Relight five dormant Spires, 64–74 cells out (you: 41)");
  S-112b the map view rings the Spire band (64 / 74 cells) while any is unseen. Closes → v1.35.
- Supersedes D-459's cut "a map ring toward unseen Spires" in part: a ring at the band's radius, on the map view only,
  gives distance without bearing (the measured gap); a pointer and a minimap ring stay cut.
- Balance (Build 386's read): the 8 ◆ first upgrade comes ~11 s of mining in (Surgebot 43 ◆ / min, both modes): unchanged.
- Rejected: naming the ring instead ("in the Deep": the Deep is 48–80, the Spires only 64–74); a "Spires lie ahead"
  toast on entering the Deep (once, then gone); a wider Spire sight radius (every site's finding changes); a fourth
  Parked item (new ring, supporter purchase, daily world) before launch: still Parked (D-427, D-450).

## D-465 — Build 388: S-112a the goal line carries the core's live distance
- `spirehint.js` `goalText(g)` replaces config `goalLine()` (removed: no other caller): count + band from `SPIRE_WORD` /
  `SPIRE_D`, "(you: n)" = `coreCells(g)`, the core's whole cells from the Nexus centre; `coreCells` joins the HUD key
  (only while `goalHint`), so the slot rewrites only when the number changes. Guide / finish card unchanged.
- `hintwrap.cjs` sweeps the line at its widest ("(you: 199)"), also at 320 × 568 Large (that width: the goal line only).
- Rejected: one decimal ("41.3": churns the DOM every frame for nothing); the ring's name beside it (D-464); counting
  from the Nexus edge (the rings and SPIRE_D measure from the centre).

## D-466 — Audit 389: the ▲ wall line drops "Pink" (B-177); hintwrap sweeps every line at 320 × 568 Large
- At 320 × 568 Large, Surge's ▲ wall line took 3 lines and reached Core Matrix inside the Nexus. `prismHint`: "Prisms ▲
  grow past 32 cells out, in the Veil" (+ " · Glitches drop them too" in Surge): 2 lines there. Supersedes D-465's
  "that width: the goal line only": `hintwrap.cjs` now sets all 24 lines at 320 × 568 Large too (fails on v1.34.329).
- `hudzone.cjs` waits on state (title up, world started, bank + boss banner shown, two frames), not fixed sleeps:
  49 s → 36 s alone; the first slice of session 378's smoke-time debt (carried by two audits, D-144).
- Rejected: letting the slot sit lower at ≤ 340 px (moves the hint into the play area on every short phone for one
  line); dropping " · Glitches drop them too" (the Surge-only way to get ▲, D-454); a 3-line allowance (D-463).

## D-467 — Build 390: S-112b the map view rings the Spire band; the band shares the legend's Spire row
- `spirehint.js` `drawSpireBand` (called by `hud.js` `drawMinimap` for the map view only, under the marks): two dashed
  circles at `SPIRE_D` about the Nexus, `SPIRE_MARK_COLOR` at `SPIRE_BAND_ALPHA` 0.3, while `bandShown` (a Spire unseen,
  not the tutorial). Both modes; a 160 world too. Guide "Spires" ends "The map (N) rings the band until you've found all five."
- Legend: not a 26th row. The band notes the `spire` kind with a `band` token; that row shows one glyph (a small hexagon
  in a dashed ring) and reads "Spires" while the band is drawn, "Spire" after. Measured: at 320 × 568 Large the 25-kind
  legend sits at its line ceiling (D-367); the spec's sentence, "Spire band 64–74", "Spire band" and even a separate
  "Band" row each took one more line (and the landscape columns ran off screen). `spire.js` now notes its hexagon colour.
- Rejected: raising the legend's line ceiling (a check, not a knob); the band on the minimap (D-459 cut); a bearing.
