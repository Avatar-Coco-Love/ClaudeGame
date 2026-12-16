# 07 — Build Specs, part 53: M36 the Antipode, c2 and d refined (Design 362, D-440)

Continues `07-Build-Specs-52.md` (the rule, S-107a…c1; part 52 near the cap). This part replaces its c2 and d lines.

**Design 362 play-test** (v1.29.302, scratch probe on `updateAnti` + the real beam numbers, top build: beam 5.4 / s,
reach 7.5 cells; 8 seeds × Drift / Surge; `ANTIVIEW_SHOT` at 390 × 844, viewed):
- The re-formed room (D-437) is the same on every seed (the Gyre's stamp + the rim): all 8 seeds gave one result.
- **Every pin lasts exactly one bore (1.2 s):** the bored cell lets it reach I, so it is free. A bot that steps to the
  nearest bearing whose mirror is ≥ 1 cell deep in rock downs it in 49.5 s (24 pins, 25 moves, 30 bores, 37 s open),
  Drift = Surge; Surge hurt 4 hp (1 return hit, the step after an unpin). Inside the 1.0–1.5× Crucible band (40–60 s).
- **Stalemate found:** a mirror point < ANTI_PIN 0.75 cell inside rock (common once bored tunnels end near I) leaves it
  stopped, shut, not boring, its ghost half in the wall. A bot that only asks "is the mirror rock?" stalls for good after
  9 pins (6.6 s open in 300 s). With ANTI_PIN 0.4 (or 0.35) the same bot downs it in 46.7 s (29 pins), never stuck.
- Standing still and holding the beam: Drift 0 hurt (pinned once, then free and shut forever); Surge 574 return hits,
  ~7.7 hp / s (the 8 / s spec): the Surge fight punishes the one wrong habit, as meant.
- Look (phone): the banner sits clear under the bank card; the open plates read; the pinned ghost in bedrock is faint
  but there; no mark for it on the minimap yet (c2).

## S-107c2 — the pin rule fix + sounds, map + legend, Guide, ending n / 4
- **D-440 pin fix:** ANTI_PIN 0.75 → 0.4 (just over its body radius 12 px = 0.375 cell): any I in rock with the body
  stopped is a pin. Check (`anti.cjs`): a core spot whose mirror lies 0.5 cell inside a rock face pins it within 1.5 s
  (fails on the old code); the existing "pinned only with I in rock" check stays.
- Sounds (`audio.js`, offline in `audio.cjs`): `antiRise()` (a low turning tone ≤ 1.8 s under the `bossSting` the rise
  already plays), `antiOpen()` two notes ≤
  0.4 s (on each pin, throttled 0.5 s), `antiBore()` a dry tick, loud ≤ 0.1 s, `antiUndone()` ≤ 0.9 s. All under the
  boss sting's peak, < 1 % energy > 2 kHz (the Triad's check pattern).
- Map: `antiMark` (a small gold rhombus, `antiview.js`) at its body on minimap + map while it is risen and not down;
  legend row "Antipode" in `maplegend.js`, shown only while it lives (D-367: legend ≤ 6 lines at 320 Large; check it).
- Guide, Bosses card (`guide.js`): "The Antipode — rises where the Gyre fell. It stands opposite you; it opens only when
  rock stops it reaching that spot." with its glyph; `textsweep.cjs` stays clean at 320 × 568 Large.
- Ending (`ending.js`): `bossN` counts the Antipode on 256 worlds (`+ (game.anti ? 1 : 0)`), `bosses` its down: "4 / 4".
- Checks: the above; the old pinned / beam / view checks green. One screenshot: the minimap mark at 390 × 844.

## S-107d — `bossrun --boss=anti` gate + tuning; M36 ✅ v1.30
- Route (`antibot.mjs`, called from `surgebot.mjs`): the Gyre's start and Wards; walk in (the rim re-forms, door at you);
  pick the nearest spot 2–3.4 cells from C, 15° steps, whose own cell is open and whose mirror is rock; stand, beam
  **only while open** (`a.open`); on unpin, step again. The probe's picker is this route minus walking.
- Gate (8 seeds, in smoke, the world as played): all down; Surge / Drift 0.8–1.25; Surge deaths median ≤ 1; **≥ 1 return
  hit in the 8 Surge runs** (`a.retHits`; the probe's walk-in lag makes 1–7 likely; if 0, the bot holds the beam
  0.4 s past each unpin, as a player does, and that is logged); median 1.0–1.5× the Crucible's (`--ref`).
- Tune order if out of band: ANTI_HP, ANTI_BORE_S, ANTI_K, then ANTI_BEAM_DPS / ANTI_LAG. Log pins per down and the
  time from unpin to the next pin (the walk): if the median walk is > 2 s on phone-scale moves, lengthen the pin with
  ANTI_BORE_S before touching HP.
- M36 ✅: VERSION minor 1.30, `historyparts.js` names "M36 the Antipode", `04` / `02` updated.

## Cut (this pass)
- A pin lasting several bores (the 52 spec's "a few bores"): one bore per pin is what the room gives, and 24 short
  pins over ~50 s is the dance the boss is about; only tuning in d may lengthen it.
