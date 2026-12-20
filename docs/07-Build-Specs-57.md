# 07 — Build Specs, part 57: M40 the goal said (Design 382, D-459)

Continues `07-Build-Specs-56.md` (M39 the world link). One PR each (D-063); each slice usable end to end (D-139).

**Design 382 play-test** (v1.33.322). M39 end to end, scratch Playwright, touch: a sender at 360 × 640 ends cycle 2
(Welling, seed 31337), taps the Ending's code: the clipboard holds "Lumen Core world 000F-9MQT <address>?w=000F-9MQT".
Opening that address: a fresh profile → title line "World 000F-9MQT waits: finish your first world to begin it" + Forget
(360 × 640); a mid-cycle save → "finish this world" (320 × 568); an ended save → New Cycle opens filled. `w` dropped from
the address every time; no page errors; screenshots viewed. M39 works as specced. Found, **the unsaid goal**:
- Nothing before the first Spire says the world has a goal. The title reads "Carve neon caves. Haul light home. Grow the
  Nexus."; the six tutorial lessons, the finish card and the Guide never name a Spire (`guide.js`: no Spire row); the
  hint slot has Spire lines only once one is primed (`main.js` `hint`).
- Spires stand 64–74 cells out (`SPIRE_D`). Surgebot `mine` (start build, 15 min, 12 seeds × 2 modes): a Spire seen on
  4 / 24 runs (34–552 s); the bot ranged 25–94 cells, median ~48. Mining near ore never meets the goal.
- A found Spire with 0 ▲ says nothing either: inside it the hint slot is empty; the 80 ▲ it needs (`SPIRE_PRISMS`) shows
  only as the fed arc once feeding starts.
- The friend link inherits it: "finish your first world" can mean a long, aimless wait (Q-081 stands; see D-459).

## S-111a — say the goal (first; no save change)
- New `spirehint.js` (main.js is at 593 lines): `goalHint(g)` true when not the tutorial, the world has Spires, none
  seen (`g.spireCount === 0`) and at least one upgrade bought (the first minutes keep their mining lines). `goalLine()`
  in `config.js`: "Five dormant Spires wait past 64 cells out: find and relight them" (from `SPIRE_COUNT`, `SPIRE_D[0]`).
- `hint()`: after the ▲-wall line (more urgent), before "Cyan crystal veins …". Gone once a Spire is seen.
- Guide: a "Spires" paragraph after Tutorial: "The world's goal. Five dormant Spires stand 64–74 cells out. Inside
  one, ▲ feeds it (80 each); then beam its 8 facets lit (in Surge, guard its Wake). Light all five to end the world."
- Tutorial finish card lead adds: "Out in a world, find and relight the five Spires."
- Checks (new `spirehint.cjs`, in smoke): a fresh Game with 1 upgrade → the line (both modes); 0 upgrades → not; a Spire
  seen → not; tutorial → not; the ▲ wall planted → the ▲ line wins; `textsweep.cjs` the Guide and finish card at
  320 × 568 Large (no overflow); the hint at 320 × 568 Large ≤ 2 lines. Fails on the old code (no `spirehint.js`).

## S-111b — a found Spire says what it needs (no save change)
- `spireNeed(g)` (`spirehint.js`): the core in an unlit Spire's interior (`spireHere`) with fed < `SPIRE_PRISMS`.
  No ▲ carried or banked: "This Spire needs 80 ▲ (23 fed): bring Prisms" (`fed` live); feeding: "Feeding the Spire:
  23 / 80 ▲". Placed in `hint()` just after the primed lines (one Spire at a time; the toasts stay).
- After the first Spire is seen, while none is primed and the core is outside every Spire with < 80 ▲ held in all,
  the slot's last line (after S-111a's place) reads "Spires take 80 ▲ each: Prisms grow past 32 cells".
- Checks (`spirehint.cjs`): planted core inside an unfed Spire, 0 ▲ → "needs 80 ▲ (0 fed)"; 10 ▲ banked → "Feeding",
  and fed rises over 2 s; at 80 → the primed line as today; outside with 0 ▲ → the 80 ▲ line; a primed Spire → no
  S-111b line; both modes; reduced motion irrelevant (text only). Closes M40 → v1.34.

## Cut (this pass)
- A map ring or arrow toward unseen Spires: the Scanner (Research) and the Spire band in S-111a's line already say
  where; a free pointer would undo exploration. Revisit only if testers still can't find one (Design 387 measures).
- A seventh tutorial lesson on Spires: the arena has no Spire and is fenced; a card line costs nothing.
- Retitling the tagline: it describes the loop, not the goal; the Guide and hint are where a goal is read.
