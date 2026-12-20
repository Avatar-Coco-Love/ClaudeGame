// S-111a (M40, D-459): the goal said. Nothing before the first Spire named the world's goal; after the first upgrade (the
// first minutes keep their mining lines) the hint slot says it until a Spire is seen. Not in the tutorial (no Spires there).
// Seen is read from the Spires themselves (`spiresSeen`), not `g.spireCount`, which is only set on a sighting this session.
import { spiresSeen } from './spire.js';

export const goalHint = g => !g.tutorial && g.spires.length > 0 && g.stats.upgrades > 0 && spiresSeen(g) === 0;
