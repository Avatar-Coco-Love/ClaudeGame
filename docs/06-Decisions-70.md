# 06 — Decisions log, part 70

Continues `06-Decisions-69.md` (part 69 at 7.0 KB after D-467; same rules: supersede, never edit; list rejected
alternatives). D-468 on.

## D-468 — Build 391: touch / worldcode wait on state (session 378's smoke-time debt, slice 2)
- New `tests/waits.cjs`, the one copy of the waits: `titleUp` (New World laid out), `inGame` (title hidden, a player),
  `until` (a `waitForFunction` that returns false instead of throwing, so the check after it fails on the real state)
  and `settle` (n frames, then every finite CSS transition / animation finished, e.g. the toast's .25 s slide).
  `touch.cjs` has no fixed sleep left (75 → 50 s alone); `worldcode.cjs` keeps only its timer sleeps (B-172 / B-174
  measure a 1.5 s label, the Escape / field steps) and the shared-address load (23 → 17 s). `hudzone.cjs` imports `TITLE_UP`.
- Measured, the floor: `touch.cjs` spends ~11 s generating 29 worlds and ~14 s loading pages; the rest is checks.
- Rejected: a shorter fixed sleep (flaky on a loaded runner, D-466's reason); `until` that throws (a timeout would hide
  which check failed); fewer viewports (coverage cut, not a wait).

## D-469 — Design 392: Q-083 settled; M42 the steady glow (reward cadence, then feel), `07-Build-Specs-59.md`
- Scored on a phone play-test + a 15-min headless probe (both modes): fun, relaxing, challenging read well; engaging is
  held back by rewarding, the weakest: every ◆-only row is bought by 1.1–1.8 min, then the ▲ wall leaves 6.5 to > 13.9
  min with nothing to buy while ◆ piles up. Play launch needs only owner steps (Q-067 / Q-068 / Console, `11`):
  sessions keep building; the day Q-067 lands, its steps go first (D-427 stands).
- M42: S-113a refract (◆ pays a Matrix row's missing ▲ at 12 : 1; the ▲ wall line outranks the anomaly line, B-178),
  S-113b haptics on touch (a Settings toggle, no save change), S-113c `pacerun` gate (longest upgrade gap ≤ 180 s in
  the first 15 min, both modes): M42 → v1.36. Cut: "a new ring or biome" (parked since M35).
- Rejected: Prisms nearer (PRISM_D 32 → 24: undoes D-454's push outward and the Veil's identity); ▲ in the first two
  levels' price (moves the wall to 20 s, a worse cliff); a cheaper rate (≤ 6 ◆: going out stops paying); a ◆ → ▲
  exchange into the bank (would feed Spires: the goal bought by grinding); a daily world first (no play data, D-450).

## D-470 — Build 393: S-113a refract as specced (12 ◆ per ▲), the wall line shortened to fit
- `REFRACT_RATE` 12; `prismwall.js` `refractCost` / `canRefract`, `game.buy(id, { refract })`: normal Matrix levels only, the
  bank's ▲ first; a second "or ◆n" button under the row's price. Nexus, Spires, crafting never take ◆ for ▲.
- The wall line wins over the knot / temper / heat / anomaly lines (B-178). To stay ≤ 2 lines at 320 × 568 Large
  (`hintwrap`): Drift "Prisms ▲ grow 32+ cells out, in the Veil · or refract ◆ at the Nexus", Surge "Prisms ▲ grow 32+
  cells out · Glitches drop them · or refract ◆" (Surge drops "in the Veil": the Glitch drop is its nearer source).
- `tools/pacerun.mjs` (surgebot's mine route, start build, greedy shop; 12 runs): worst gap 7.9–13.0 min without refract,
  2.0–3.7 with it (3 Drift seeds over 3.0: 3.1, 3.2, 3.7, all past minute 10). Rates 10 / 11 did not fix it (4.4 / 4.0 on
  Drift seed 6: run noise, not the rate), so 12 stays; S-113c settles the bar (pacing, not the bound).
- Rejected: one combined price ("◆59" alone hides that ▲ is the real cost); refract in the Nexus / Spires (D-469).

## D-471 — Audit 394: a tall row exempts a small tap target only if the row is the target; touch's toast loop in one world
- `textsweep` used to pass a < 44 px button whose parent row was ≥ 44 px: the title's three `.big.secondary` buttons
  (39 px, 42 Large) and the finish card's Title button slipped through (B-179). Now only a `label` / `[role=switch]` row
  counts; its self-test plants a 20 px button in a 50 px row. `.big.secondary` joins the coarse 44 px list.
- `touch.cjs` toast loop (8 sizes): one world resized with `setViewportSize`, `clearToasts()` between sizes (the old
  toast queued the next death toast ~3.7 s): 13 → 2.6 s (session 378 debt, slice 3).
- Rejected: a second, normal-text pass of the whole sweep (doubles its time; both sizes found the same five buttons).

## D-472 — S-113b: haptics ride the Audio cues; one more Settings cell on landscape phones
- `haptics.js` wraps five Audio methods (break, depositDone, upgrade, hurt, spireRelit) on the live instance, so every
  place that plays the sound buzzes too and the game code stays untouched. "Deposit" is the bank chime (once a trip, and
  the Spire / Knot / Temper / Bolide pays that reuse it), not each item tick: a 15 ms buzz per item would hum.
- Patterns in `config-2.js` (`config.js` is at 595 lines). Vibration is its own Settings key, default on, and works muted.
- The twelfth Settings cell made 568 × 320 scroll (touch.cjs: 1 row below): while the Vibration row shows, the title
  shares Volume's row (one grid cell) and the sheet's bottom padding is 6 px; 300 / 300 px, no scroll.
- Rejected: buzz calls inside game.js and each system (12 call sites, easy to miss one); hiding Mute on landscape phones.

## D-473 — S-114a: players' feedback first; M, Esc, the map, menu sound, plain words
- The owner's friends played (chat, session 396); that outranks the queue: S-113c (the `pacerun` gate) waits, not dropped.
  The whole list with statuses is `04-Roadmap-11.md`.
- M opens the map, N mutes. Settings saved with the old pair swap once (`keysV`); a player who moved either key keeps theirs.
- Esc in play opens a pause menu; ≡ and Android back keep going straight to the title.
- You are a gold arrow with a breathing ring; "You" is written at the arrow on the map view.
- Upgrade text says what the player gets, in cells or percent, never px or dps.
- Rejected: ≡ also opening the pause menu (one more tap for every phone player, who asked for nothing, and it changes the back
  order); a "You" legend row (the legend is full at 320 px Large, D-367 / D-467); keeping N as a second map key (it mutes);
  a feedback server of our own (Q-068, still open).

## D-474 — Plan first, then subagents (owner, session 396)
- Owner, in chat: "Next time don't start implementing immediately, propose a plan, and also always use sub agents." With the
  owner present, the first reply to feedback or a request is a short plan (what, in which PRs, what is left out); code waits
  for their OK.
- Reading code, building and testing are always a subagent's work, one fresh one per PR. The main conversation reads only
  `docs/02`, plans and relays. Session 396 read the code itself and neared 300k tokens on one PR.
- Unchanged: scheduled runs and a bare "continue" (D-136) don't wait, the roadmap is the approved plan; a subagent given one
  PR does it itself. The 3-PR cap (D-095) now counts subagents' PRs: the main conversation builds none itself.
- Rejected: exploring first and delegating only the build (the exploring was the cost); waiting for an OK in unattended runs
  (nobody is there to give it).
