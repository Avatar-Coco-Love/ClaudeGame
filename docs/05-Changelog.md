# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.29.299 — 2026-12-15
- A fourth boss stirs: once the Gyre is down, "Something turns under the Gyre", and coming back to its lair wakes the
  Antipode, a pale-gold rhombus that always heads for the spot opposite you. A faint outline shows where it wants to be.
  Only when rock stops it short does its shell open to your beam, and it bores through that rock a cell at a time, so
  keep moving round. Touching it shoves and heats the core, never hurts. Its own look, sounds and Surge form come next.

## v1.29.298 — 2026-12-15
- Design pass (no change on screen yet): a fourth boss is planned, the Antipode. It rises where the Gyre fell, always
  tries to stand opposite you, and opens up only when rock stops it getting there.

## v1.29.297 — 2026-12-15
- Launch prep is complete (v1.29): on a slow phone, Graphics Auto drops to its lightest level within about 6 seconds and
  then draws frames 3–4× faster, so older phones stay playable. No change on screen on a fast device.

## v1.28.296 — 2026-12-14
- Scanner pings on the minimap and the big map now show each ore's own shape (◆ ▲ ● ≈ ⬟) instead of a small square, so
  ores read apart without relying on colour; the map key's Ping row shows the same shapes.

## v1.28.295 — 2026-12-14
- Health check: the lime rims of gel pockets no longer poke slightly past their cell's corners next to dense rock.

## v1.28.294 — 2026-12-14
- Dense rock now carries two small corner marks in every ring, so it reads apart from plain rock by shape, not only by
  colour (it costs more to mine and holds the beam longer).

## v1.28.293 — 2026-12-13
- Design pass for colour-blind players (no change on screen yet): measured where colour alone carries a read; next,
  dense rock gets its own mark and map pings show the ore's shape.

## v1.28.292 — 2026-12-13
- Phones: the Guide's close button and the Feedback sheet's "Include game details" row are now full-size tap targets.
  Every screen is now checked automatically at the smallest phone size with Large text.

## v1.28.291 — 2026-12-13
- The Hallmark is finished (v1.28): checked by a bot in every leaning, in Drift and Surge, so every leaning's
  Hallmark can be earned in about 2–8 minutes of touring from a mid-game core.

## v1.27.290 — 2026-12-13
- Health check of the Hallmark's map, Ledger and tour work: no bugs found, no change in play. Older update notes
  moved to the Version history archive.

## v1.27.289 — 2026-12-13
- The Guide's Leanings section now explains the Hallmark: every one of the leaning's sites, spent well.

## v1.27.288 — 2026-12-13
- Design pass: the Hallmark played on phones in all five leanings (no change on screen); its last check is planned.

## v1.27.287 — 2026-12-12
- A Hallmark is now remembered: the Cycles sheet marks each hallmarked cycle "✓ Hallmark", and the New Cycle chooser
  puts a small ✓ after any leaning you have hallmarked before. Older saves keep every record.

## v1.27.286 — 2026-12-12
- In a leaning world the map now shows every live site of its doubled family from the start: the ones you have not
  found yet are drawn faint, so earning the Hallmark is a route you plan, not a hunt for the last one.

## v1.27.285 — 2026-12-12
- Fix: in a Welling world, a seep you woke no longer counts as asleep after a reload when a Weave happened to be
  sitting on its spring as you saved, so the Hallmark count stays right.

## v1.27.284 — 2026-12-12
- The **Hallmark**: in a leaning world, spend every one of its doubled sites well (every knot freed, chord resolved,
  seam cut clean, seep woken or bolide banked) to earn it. The map's leaning line counts it ("Leaning: Grained ·
  Hallmark 3 / 12"); a toast says when you make it, or when a shatter, silence or snap loses it for that world.

## v1.27.283 — 2026-12-12
- No change in play: a Grained world was played on phones in Drift and Surge (no problems found). Next update: the
  **Hallmark**. In a leaning world, spend every one of its doubled sites well (every seam cut clean, every knot freed…)
  to earn it; one snap or shatter loses it. The map will show where they all are, and the Cycles sheet will keep it.

## v1.27.282 — 2026-12-12
- The Seam is complete (v1.27): a New Cycle can now offer a fifth leaning, **Grained** — twice the seams, five or six
  a ring in the Veil and the Deep. The chooser still offers two leanings or Plain; the Guide's Leanings row names Seams.

## v1.26.281 — 2026-12-11
- The tutorial is complete (v1.26): the Guide now has a Tutorial row under Drift and Surge ("from the title, any time").
  The Guide's Seep, Bolide, Temper, Knot, Seam and Triad rows now use the same text size as the rows above them.

## v1.25.280 — 2026-12-11
- No change in play: a health check of the tutorial's newest parts found nothing wrong. The third boss is no longer
  drawn while it is off screen, a small saving each frame.

## v1.25.279 — 2026-12-11
- Tutorial, last lesson: opening the Core Matrix now brings the Drift / Surge switch into view on small phones and makes
  the Surge button glow until you tap it.

## v1.25.278 — 2026-12-11
- No change in play: the tutorial was played through end to end. Next, on small phones its last lesson will bring the
  Drift / Surge switch into view in the Core Matrix and make it glow, so it is easy to find.

## v1.25.277 — 2026-12-11
- New players are asked once: the first New World with no saved world offers "New here? A 3-minute tutorial first?"
  Tutorial runs it; Skip (or back / Esc) starts your world as before. Either answer is remembered, and the Tutorial
  button stays on the title for any later run.

## v1.25.276 — 2026-12-11
- The Tutorial now runs to the end: after banking your first Shards it asks you to buy an upgrade in the Core Matrix,
  then to switch to Surge, where one Glitch comes down a fresh tunnel for you to beam. A small card then closes it:
  Drift or Surge, one world, the same rewards. New World starts a real world (asking first if you have one), Title goes back.

## v1.25.275 — 2026-12-10
- A check-up pass: the boss banner now finds its place on screen a few times a second instead of every frame, so a
  boss fight costs a little less on slow phones. It still moves at once when you turn the phone. No other change in play.

## v1.25.274 — 2026-12-10
- New: a Tutorial button on the title, beside Settings and Guide. It opens a small practice cave (new each time,
  walled in) and teaches the first four steps one line at a time: move, mine, gather 8 Shards, bring them home to
  bank. Your saved world is never touched: back on the title, Continue picks up where you left it. Two more lessons
  (upgrade, Surge) and a finish card come next.

## v1.25.273 — 2026-12-10
- No change in play yet: a tutorial is planned as the next update. A Tutorial button on the title will open a small
  practice cave, new each time, with the same six short lessons in order (move, mine, gather Shards, bank them,
  upgrade, meet Surge). It never touches your saved world, and a first-time player can skip it.

## v1.25.272 — 2026-12-10
- Version 1.25: the Triad is finished. Its Heart is tougher (it now takes a few bared windows to break, not one or
  two) and its Nodes turn more slowly, so a fight runs about one and a half times as long as the Crucible's, in Drift
  and in Surge alike. Drive it into rock (Drift) or lead it down your own narrow tunnel (Surge) and cut the open Nodes.
