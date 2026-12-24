# 07 — Build Specs, part 60: the players' big four, 1 of 2 (Design 397, D-475)

Continues `07-Build-Specs-59.md` (M42). The players' notes: `04-Roadmap-11.md`. One PR each (D-063), each slice usable end to
end (D-139), the same rule in Drift and Surge. This part: **M43 the Log and the living Nexus**. Part 61: **M44 light roads**
and **M45 old works**. Part 62: what Design 402 changed, with **the build order as it stands**.

**Design 397 play-test** (v1.35.337; desktop 1280 × 800 screenshots of the Nexus and Craft tabs and of a hand-dug road with
three Beacons; a scratch probe: greedy miner that buys and refracts, every system on, 25 min, seeds 1–6 × both modes; seeds 2
and 6 stuck early and are left out):
- **There is enough out there; nobody says what it is.** The miner uncovered **14–22 sites of 6 kinds** (Anomalies, Chords,
  Seeps, Bolides, Seams, Knots) and lived through **7–9 timed events** (Rifts, weather) in 25 min, longest quiet 2.8–5.4 min.
  Only the Anomaly is named on sight (the hint line); a Knot speaks up at the first wrong hit; Chord, Seep, Bolide and Seam
  stay silent, their names and rules only in the Guide, a wall of paragraphs with no "seen" or "done".
  So the missing thing is learning, not more kinds. The log and the first meeting come before new content.
- **Structures are thin:** only Vaults and Spires look built, and the nearest Spire is 64 cells out.
- **The Nexus** has four rows. Radiance widens the light 10 → 25 cells and nothing else; the light then holds
  35 / 72 / 107 / 144 / 213 / 260 ore cells at levels 0–5 (median, 24 seeds), all below the ▲ line (32 cells).
- **Drift building:** six placeables, none of which knows about another. Three Beacons in a row are three separate lamps.

## S-115a ✅ (D-478) — the Log: what you have met, what you have done (first; no save change)
- A **Log** sheet, opened from the pause menu, the title's Guide and the Nexus tab's Feats heading. One row per kind, in the
  order the world offers them: Anomaly, Vault, Rift, Weather (Aurora / Storm), Chord, Seep, Bolide, Knot, Seam, Gel and Ripple,
  Spire, Temper, Locks (Tide / Flare), the four bosses. Three states: **"?"** (glyph dim, "Not met yet", and the ring it lives in,
  never where), **met** (name, one-line rule), **done** (✓ and how many times). Heading "Met 7 · Done 3 of 17".
- `src/log.js`: `LOG` rows `{ id, glyph, hue, name, line, ring, met(g), done(g) }`. The Guide's Chord … Seam and boss
  paragraphs move into `line` (word for word where they fit two lines) and leave the Guide: one text, one place. The Guide keeps
  buttons, crafts, modes, resources, leanings and a "Log" button.
- Kept in its own key `lumencore.log.v1` (`{ met: {id: 1}, done: {id: n} }`), like the settings: what a player learned
  survives a New World and a New Cycle. An existing save fills it once from what it already holds (sites explored, bosses down,
  `stats.kinds`, caches broken). `privacy.html` lists the key; Delete all game data clears it.
- Met = the site's cell is explored within the core's light, or the event started; checked at 2 Hz over the site lists, never
  per frame. Done = the pay event that exists today. The tutorial writes nothing.
- Checks (`log.cjs`): a fresh player: all "?"; a Chord explored turns met, struck turns done ×1, broken too slowly doesn't; New
  World keeps both; an old save with a downed Crucible opens with it done; the junk key loads empty; `textsweep` 320 × 568 Large;
  `privacy.cjs` finds the key. Fails on the old code (no sheet).

## S-115b — the first meeting (no save change; **refined in part 62**)
- The first time a kind is met (log state "?" → met), one toast with its glyph and what to do, ≤ 60 characters ("∴ Chord: break
  every cell within 4 s"), a soft two-note cue, and a ring pulse at the site. One at a time, 12 s apart, held back while a
  hostile is within 8 cells, during a Wake or a boss, and before the first upgrade (the opening stays the tutorial's).
- First done: "Chord learned · 4 of 17" and the feat note. Later meetings stay silent. Existing first-time toasts (Burrower,
  Mote, Tracer) and the Anomaly hint are untouched (no second toast for those).
- A kind that gets this toast drops its `BEAM_NOTE` row (set it null, D-483): Chord, Seam, Vault wall, boss plate. Never two voices.
- Checks: planted Chord + Knot met in the same second → two toasts ≥ 12 s apart; a second Chord: none; a Glitch at 5 cells delays it;
  a New World: none. `audio.cjs`: the cue at or below a pickup's RMS.

## S-116a — Radiance brings it home (supersedes D-009 for the banking reach only; no save change; **refined in part 62**)
- From Radiance 1, **ore you break inside the Nexus's light flies to the Nexus and banks itself**; cargo is not used. Row text:
  "Ore broken inside the Nexus's light banks itself"; value line "13 cells → 16 cells" as now. Level 0 is as today, so
  the first minutes and the tutorial don't move.
- One test at the pickup's birth (`game.js` drop): its cell within `nexusLight()` of the Nexus → it is a `home` pickup that flies
  over rock like a Relay's streaks (`RELAY_STREAK_PX`). Anything that breaks ore counts: beam, Pulse, Arc, the Echo, a Geode's cell.
  Scattered cargo (`kept`) and pay drops don't. A home bank ends no Anomaly buff, refills no Lure, fires no `deposited` event;
  the HUD's "+n" shows it. The Glitch-repel and heal radii stay as they are (D-002).
- Why it is safe: the light ends at 25 cells and ▲ starts at 32, so every haul that matters stays a haul. It makes a **home garden**:
  a Geode (3 ◆-worth a minute each, at most 3) in the light needs no trips.
- The floor inside the light gets a thin ring at its edge (stroke, no blur) so the reach is visible.
- Checks (`homelight.cjs`): Radiance 1, a crystal at 12 cells banks with cargo 0 → 0, one at 14 cells doesn't; level 0 never; cargo
  full still banks; a buff survives; a Geode cell broken there banks; page hidden mid-flight and reloaded: nothing lost or doubled.
  Gate: `haulrun` at Radiance 0 / 3 / 5: ◆ per min ≤ 1.3 × level 0, Surge ÷ Drift 0.9–1.1. A miss lowers the radius share, not the bound.

## S-116b — the Nexus asks (closes M43; save step)
- Once something is met but not done, the Nexus tab opens with one line: "**The Nexus asks:** free a Knot · 41 cells NE" and
  "Another". The pick is the nearest explored, live, undone site (Chord, Seep, Bolide, Knot, Seam, Vault, Temper),
  kinds never done first. Its map mark gets a ring; the hint slot carries it after the ▲ wall line, before the goal line.
- Done, by the site's own rule: the site's pay as always, plus `ASK_PAY` 4 ▲ (Veil) / 8 ▲ (Deep and beyond) at the next bank.
  Spoiled (a snapped Seam, a shattered Knot): the ask moves on, no penalty. One at a time; "Another" is free, and never offers
  the same site twice in a row. Never a timer.
- Save: `ask: { fam, i } | null` (an old save: null).
- Checks (`ask.cjs`): the nearest met Knot is asked; freeing it pays once; shattering it re-asks; nothing met: no line; an ask
  whose site is gone on load clears; both modes alike. `leanrun` / `hallrun` still pass (asks are off in bots unless asked).
