# 07 — Build Specs, part 67

Continues `07-Build-Specs-66.md`. Fixes and debt only (owner).

## ✅ S-121 — the turn: no dead stop, no crawl at a tunnel's corner (Build 431, built: D-522; from the playtest of session 429, D-520)
**The snag (B-193).** `cornerAssist` (`body.js`) looks 0.55 cell across, but the core coasts ~21 px (44 at full Thrusters) after a key is let go: press Up a little past a side tunnel and nothing is in reach, a dead stop. And it slides by the step of the
blocked axis, whose velocity the wall resets to 0 every frame: ~28 px/s at 60 fps (twice that at 30) of the core's 190. Right, then only Up from e px past the side tunnel's middle, seconds until in it, start Thrusters:

| e (px) | −40 | −24 | 0 | 8 | 12 | 24 | 28 |
|---|---|---|---|---|---|---|---|
| as shipped | 0.93 | 0.40 | 0.78 | 1.00 | stops | stops | stops |
| long reach only | 0.82 | 0.40 | 0.78 | 1.00 | 0.98 | 1.13 | stops |
| **S-121** | 0.40 | 0.32 | 0.37 | 0.40 | 0.42 | 0.50 | stops |

At full Thrusters (398 px/s) the shipped core stops from 12 px **early** on; S-121 from 16 px late. Real worlds (24 seeds, 144 trips, 3,284 corners, turns up to 20 px early or late), stops of 0.15 s or more: keys 62 → 50, stick 141 → 83
(what is left is mostly a hand that overshot into another tunnel); at Thrusters 4: 88 → 54 and 129 → 71.

**The change** (prototyped): for the core, read what is **held**, not the velocity.
- `turnSlide(world, b, axis, { held, step, reach })` replaces `cornerAssist` when the core moves: blocked on an axis that is held, and held across no more than in; both sides if the cross part ≤ `HELD_CROSS` (0.35), else the held side only; nearest
  offset ≤ reach whose way there is open floor and whose way in is clear; slide min(offset, step × in ÷ length), step = target speed × dt; then take the blocked step again if it is free now (else a small slant never gets past).
- `TURN_REACH` 1 cell; 0.55 (as now) while mining, so digging beside a gap stays put. Echo and hunters: untouched.
- The prototype, as measured (in `moveBody`, blocked on x: `if (turnSlide(world, b, 'x', core, steps) && !collides(world, b.x + ix, b.y, b.r)) b.x += ix;`, y alike; `TURN_CROSS` is `HELD_CROSS`):
```js
function turnSlide(world, b, axis, { held, step, reach }, steps) {
  const cross = axis === 'x' ? 'y' : 'x', into = Math.abs(held[axis]), side = Math.abs(held[cross]), dir = Math.sign(held[axis]), probe = 2;
  if (!dir || side > into * 1.001) return false; // pressed more across than in: it slides by itself
  const at = (o, ahead) => axis === 'x' ? collides(world, b.x + ahead, b.y + o, b.r) : collides(world, b.x + o, b.y + ahead, b.r);
  const both = side <= into * TURN_CROSS, open = { 1: both || held[cross] > 0, [-1]: both || held[cross] < 0 };
  for (let off = 1; off <= reach; off++) for (const sign of [1, -1]) {
    if (!open[sign]) continue;
    if (at(off * sign, 0)) { open[sign] = false; continue; } // a wall that way: nothing past it is in reach
    if (!at(off * sign, dir * probe)) { b[cross] += sign * Math.min(off, step / steps * into / Math.hypot(into, side)); return true; }
  }
  return false;
}
```
- **Checks** for `turns.cjs`: −24 … 24 px in ≤ 0.6 s; Up into the middle of a lone rock goes round it (a dead stop now); mining the wall 0.9 cell beside a gap stays put, flying slides over.

**Why it isn't in yet: gates went out** (31 of 33 passed).
- `bossrun --boss=anti`: Surge ÷ Drift 1.271 on its 8 seeds (bound 1.25; shipped 1.189). On 64: 1.050 new, 0.838 old. **Noise at 8 seeds**, both ways.
- `wanderrun`: gifts 128 of 144 (needs 130; was 138). On 72 seeds a cell 385 of 432 (89.1 %) against 402 (93.1 %), most in Deep Surge (54 against 61) and Veil Drift (64 against 69). Two standard errors: **maybe real.** Band 0.938, pay 1.147: fine.
- The long reach alone (row two): `anti` passes, `wanderrun`'s band is 0.851 (0.9–1.1) on 24 seeds, gifts 136. That band read 0.953, 0.955, 0.909 and 0.851 for four near-equal movements: 24 seeds are too few for it.

**Build, in this order:**
1. Log how each lost visit ended (scared by the beam, out of `WANDER_NEAR`, a fight), old and new. If the bot's follow is at fault, fix the bot; if the ship really flies worse behind a Wanderer, fix the slide.
2. `wanderrun` on 72 seeds a cell, `bossrun --boss=anti` on 64 (pooled, as `echobot --orders` went to 144 in D-519), **same bounds**, proved first on the shipped movement (`--from=N` reads one set, D-521; numbers in
   `04-Roadmap-12.md`). There both have a miss: Antipode seed 15 in Drift (all near rock bored: the bot is out of spots), and one visit of 432 never came (`wanderrun` asks for all). Say how each is counted before the swap.
3. Swap the slide in, run every gate. A miss is read on two more sets of seeds (D-518); no pay or bound moves for this.

**Rejected:** a faster `cornerAssist` for everyone (faster hunters round corners: new balance); wider starting tunnels, a smaller hitbox, the long reach for exact key presses only (D-520).
