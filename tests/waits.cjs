// Waits on state, not fixed sleeps (session 378's smoke-time debt): Audit 389 hudzone, Build 391 touch + worldcode (D-468).
// titleUp: the title's New World button is laid out. inGame: a world runs. until: a state wait that never throws (the check
// that follows reads the real state and fails on its own). settle: n frames, then every finite CSS transition / animation ends.
const TITLE_UP = () => window.__lumen && window.__lumen.game && document.getElementById('new-world').getClientRects().length > 0; // any-seed: a visibility wait, no click
const titleUp = pg => pg.waitForFunction(TITLE_UP);
const inGame = pg => pg.waitForFunction(() => document.getElementById('title').classList.contains('hidden') && window.__lumen.game && window.__lumen.game.player);
const until = (pg, fn, arg, timeout = 4000) => pg.waitForFunction(fn, arg, { timeout }).then(() => true, () => false);
const settle = (pg, n = 2) => pg.evaluate(async n => {
  for (let i = 0; i < n; i++) await new Promise(r => requestAnimationFrame(r));
  await Promise.all(document.getAnimations().filter(a => a.effect && a.effect.getComputedTiming().iterations !== Infinity)
    .map(a => a.finished.catch(() => {})));
}, n);

module.exports = { TITLE_UP, titleUp, inGame, until, settle };
