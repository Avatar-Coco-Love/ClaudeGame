# 06 — Decisions log, part 48

Continues `06-Decisions-47.md` (part 47 neared the 8 KB cap at D-309; same rules: supersede, never edit; list rejected
alternatives). D-310 on.

## D-310 — S-92b Bolides read as specced; ember gold, seen once carved, hum as repeated soft tones
- `BOLIDE_HUE` #e8a468 (ember gold): a search over bright hues found none that clears every ring fill / edge, the seep,
  the chord and Lumen's gold together at ΔE 25 (best 28 vs the rest, 16 vs Lumen under tritanopia), so the ores are told
  apart by shape (a hexagon outline, `hexline` in `colours.cjs`), as the chord and the seep already are.
- Seen: reveal is a radius through rock, so "explored" alone would show a sealed bolide. A site shows once a cell of its
  ring of 16 is open and explored (carved to), or it is towed; sticky (`s.seen`, unsaved: a moved one was towed, so its
  pocket is open and the rule finds it again on load).
- Hum: a 98 Hz sine every 0.7 s (`throttle`), vol 0.02: peak -43 dBFS, never above -45 RMS (vol 0.03 read loud for 50 ms).
  Knock on the taut edge only (rule side), throttled to 1 s. Bank: the deposit chime, not a new sound (one vocabulary).
- Legend: 20 kinds still fit (normal ≤ 4 lines, Large ≤ 5 at 320). The legend's distinct-glyph check lives in
  `bolidemap.cjs` (pixels of every glyph vs the bolide's), not `mapview.cjs`.
- Rejected: a continuous oscillator for the hum (a new audio path for one sound); a bright cyan / white hue (fails the
  Veil edges and Shard); drawing the bolide whenever its cells are explored (seen through rock).
