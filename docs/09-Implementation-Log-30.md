# 09 — Implementation Log, part 30

Continues `09-Implementation-Log-29.md` (near the 8 KB cap). Newest last.

## Session 215 — Build: S-79d2 Weave read at 32 seeds; bounds out of band, report only (v1.14.156, D-262)
- The add-on first (D-253): `huntrun --no-echo --weave --seeds=32` (4.5 min, 4 runs side by side on 4 cores). Saving
  Drift −31.9 %, Surge −24.5 % (FAIL), floor ok (with the Weave 10.2 / 14.8 %), sealed 612, 215 later reached the core.
  The 16-seed gate run with `--weave` (Decoy, Feint): −7.4 / −24.9 %; its cost, Decoy and Feint verdicts still PASS.
- Knobs, one at a time, 32 seeds (copies of `src` / `tools` in the scratchpad): `WEAVE_LIFE_S` 30 −26.8 / −28.3,
  60 −41.4 / −23.4; `WEAVE_BOT` 3 −30.1 / −39.1, 8 −65.5 / −34.3. More cells only cost more ◆; none is in band.
- Why: each Weave run lays ~27 cells (27 ◆, ~2.7 % of a ~1000 ◆-eq haul) and Drift hull falls only 3–13 %. New
  report part on the bounds line, "◆ refunded": Drift 7.0 %, Surge 3.2 % at 32 seeds. The price is most of the loss;
  the seal itself saves little, Drift twice Surge. Q-052 reopened for Design 217 (no tuning here, D-253).
- Seen: the plain 32-seed pooled band reads Drift / Surge 0.653 (Kiln Surge 24.9 % vs Drift 10.3 %), while smoke's
  16-seed run reads 0.955. Same pattern as the reach (D-261): Q-056 for Design 217, no change here.
- Check: `weave.cjs` S-79c row now needs the "◆ refunded … (report, not gated: D-262)" part (the old line has none, so
  it fails on v1.14.155). M20 not closed; VERSION 1.14.156. Full smoke 812 / 812.

## Session 216 — Build: S-81 Guide (v1.14.157, D-263)
- `guide.js`: nine cards (glyph, name, one line, the bound key via `keys.K`), Drift / Surge from `MODES`, resources
  (● ≈ ⬟ once held). `#guide` dialog, Escape / ✕ / backdrop close, focus returns to the title's Guide button.
- Unlocks read the live game (≡ → title) or the save (`store.read()`), so a Continue player sees theirs before playing.
- Seen (390 × 844 screenshot, viewed): fits without horizontal scroll; dim cards read as locked, glyphs still legible.
- `guide.cjs` (in smoke): state from a save and a Game alike, opens from title and ≡, a rebind (scan → G) shows, five
  dim cards for a fresh player, Escape + focus, phones 320×568 / 844×390 / 390×844 × Large: no overflow, text ≥ 12 / 15,
  no keys on touch. Fails on v1.14.156 (no `#guide-btn`). Measured: Large 12 px text was 14.4 px, so Guide text is 13 px.
