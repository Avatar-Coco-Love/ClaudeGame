# 07 — Build Specs, part 66: the last two bot gates (Design 427)

Continues `07-Build-Specs-65.md`. Fixes and debt only (owner). One PR each, in this order: **S-120a** (Build 428), **S-120b** (Build 435; **its numbers: `07-Build-Specs-68.md`**, read again after S-121). No save change in either.
Every number marked *measured* was run in Design 427 on a scratch copy with the bots emptying the hold (`whole`, D-516); the rest is proposed.

## What Design 427 measured first: how far a verdict can be trusted
- **`echobot --orders` on 48 seeds is partly a coin toss.** As shipped, on 1001–1048 / 2001–2048 / 3001–3048, Auto's damage ÷ Defend's at level 2 reads 0.941 / 1.194 / 1.063 (bound 1.1), all 144: 1.063. Drawing 48 of the
  144 at random, nine draws in ten fall in 0.88–1.26. The added gain's Drift ÷ Surge (≤ 1.5) at level 0: 1.572 / 1.456 / 1.301, draws 1.26–1.67. The shares are steady (± 1.6 points).
- So two notes in `04-Roadmap-12` were luck, not cause. Focus doesn't change the guard: at 0.5 / 0.55 / 0.6 / 0.65 the ratio is 0.986 / 1.003 / 1.048 / 1.075 over 144. **And a harder lunge doesn't take from the
  Echo:** with S-120a's Focus and a 1 s hold its added gain at level 2 is 1.35 at a lunge of 22, 1.34 at 36, 1.35 at 50. The Echo and the Burrower can be tuned apart.
- **Temper's gate has the same fault.** `temperrun` as shipped, Surge ÷ Drift (0.8–1.25): seeds 1–32 1.118, 33–64 **0.826, a FAIL** (one seed left out: 0.77), 65–96 0.879; all 96: 0.920.

## S-120a — the Echo's level 2 and its guard ✅ built (Build 428, D-519: every line as measured here)
**The numbers** (`config.js`), all four in one go; *measured* together on 144 seeds:

| | now | new |
|---|---|---|
| `ECHO_LEVELS.focus` dmg | 0.5 / 0.7 / 0.9 | **0.5 / 0.55 / 0.6** |
| `ECHO_AUTO_S` | 0.25 | **0.1** |
| `ECHO_AUTO_HOLD` | 2 | **1.2** |

| Line (bound) | level 0 now → new | level 2 now → new | new, per set of 48 (level 2) |
|---|---|---|---|
| Drift share (15–35 %) | not gated | **40.1 → 33.9 %** | 34.2 / 33.2 / 34.3 |
| Surge share (15–35 %) | not gated | 27.4 → 22.7 % | 20.9 / 23.1 / 24.2 |
| Auto ÷ Mine gain (≥ 0.9) | 0.980 → 1.002 | 0.974 → 0.992 | 0.985 / 0.992 / 0.998 |
| Auto ÷ Defend damage (≤ 1.1) | 1.049 → 0.963 | 1.063 → 0.971 | 0.915 / 1.024 / 0.978 |
| Drift ÷ Surge gain (0.8–1.25) | 0.895 → 0.875 | 0.931 → 0.898 | 0.907 / 0.891 / 0.895 |
| added gain, Drift ÷ Surge (≤ 1.5) | 1.433 → 1.281 | 1.365 → 1.339 | 1.486 / 1.283 / 1.267 |

- **Why these.** The share is the digging: level 2 at 0.5 still reads 31.4 %, at 0.55 32.8, 0.6 34.0, 0.65 34.9 (old guard). The guard's half is the *hold*: 2 s of standing ready after the last threat is Surge ore not
  mined. At 4 s the added gain fails (1.53–1.56); at 1 s it reads best (1.26 / 1.35) but **the Echo flickers**: a foe swinging over the range's edge gives 9 switches in 10 s, not 1. 1.2 s keeps it at 1.
- **The gate on 144 seeds:** `ordersGate` pools bases 1000, 2000, 3000 (48 each); no verdict under 144. Bounds as they are. It is ~19 CPU-minutes (three times today): one `worker_threads` worker a base (cached after).
  `whole: false` goes from `echobot` (three places); `surgebot.cjs`' list of tools on the old trip then holds only `biomefoe`.
- **If it misses** after another change: Focus 2 at 0.57 (*measured* 33.7 % with the 1 s hold), not a bound.
- Level 1 (0.55) isn't gated and was not run on its own.
- **In play:** the owner of a level 2 Focus mines ~9 % less in Drift and ~6 % less in Surge; back at work sooner after a fight. The changelog says so. Prices (● 20 + 35) stay. The row fits (viewed: "× 0.5 → × 0.55", 320 px, Large).
- **Checks:** `echolevels.cjs` (Focus 0.55 / 0.6 in two places), `echoorder.cjs` (back to Mine after ~1.2 s: 0.9–1.5; ≤ 0.1 s + a frame into Defend; the edge check unchanged: 1 switch, and prove it fails at a hold of 1).
  `08-Systems-Reference-2`'s Echo line. Anything else that reads `ECHO_*`: `wakeprobe` with `ECHO=guard` (guard untouched: no rerun needed).

## S-120b — the Burrower: a smaller bite and a plain drop, not a harder lunge
**Its numbers are superseded by `07-Build-Specs-68.md` (Design 432):** also visits every 16–24 s, and Temper on 288 seeds. The reasons and the checks here stand.
**Superseded: "raise the lunge"** (`04-Roadmap-12`, D-516). *Measured*, Kiln haul with ÷ without (0.85–0.95 each, gap ≤ 0.05), 96 seeds; Temper and deaths (mid build, 20 min) on 96 seeds:

| Lunge / bite / a kill pays | Kiln Drift / Surge | Temper Surge ÷ Drift | deaths a run |
|---|---|---|---|
| 22 / 3 / belly + ◆ + ▲ (now) | 0.888 / **0.991** | 0.920 | 1.3 |
| 36 / 3 / as now | 0.888 / **0.957** | – | – |
| 50 / 3 / as now | 0.888 / 0.935 | **0.769** | 3.0 |
| 55 / 3 / as now | 0.888 / 0.929 | 0.821 | 2.9 |
| 44 / 2 / half the ◆ | 0.922 / 0.931 | 0.804 | 2.0 |
| 22 / 2 / belly only | 0.869 / 0.948, **gap 0.079** | 0.873 | 1.3 |
| **28 / 1 / belly only** | **0.943 / 0.949** | **0.834** | **1.5** |

- **Do the last row:** `BURROW_DMG` 28, `BURROW_BITE` 1, and `beaten()` drops only its belly: the rule a Ward's kill already has (D-154), so one rule for both (keep the prism draw, so later draws don't move). Two Wards beside it:
  0.946 / 0.912 (≤ 1.00). A lunge of 50 passes the Kiln too, but doubles a mid build's deaths and breaks Temper.
- **Why:** a kill's ◆ and ▲ paid Surge back what the lunge took; every beaten Burrower was a small gift.
- **Gates on 96 seeds:** Kiln `--seeds=96` (~6 CPU-minutes) and `temperrun --seeds=96` (~9): on 32 both swing by ± 0.03 and ± 0.15. `temperrun`'s own bounds stay; do its seeds **first**, on today's numbers (0.920).
  `biomefoe` drops `whole: false`; then the option itself goes from `runBot`, with the check that lists its users. The Shoal gate on the whole trip, *measured*: 0.884 / 0.933 on
  its 8 seeds (a gap of 0.049), 0.895 / 0.911 on 96: move it to `--seeds=32` (0.886 / 0.917) in the same PR.
- **The edge:** Surge sits 0.001 under 0.95. If the build reads over it: a lunge of 32 (proposed, not run with this drop), then Temper again. Never a bound.
- **Rerun** `echobot --orders` too (a mid build meets the Burrower there; the drop wasn't tried on it).
- **Checks:** `burrower.cjs`: lunge 28, a bite takes 1 (the dearest), a kill pays exactly its belly in both modes; `ward.cjs` unchanged. Words: changelog; `08`'s Burrower line; the header comments of `burrower.js` and `config.js`.
- **For the owner to feel, not a blocker:** beating it now buys 20–30 quiet seconds and what it held, no bounty. If that reads as empty, a visible belly (no pay) is the first answer.
