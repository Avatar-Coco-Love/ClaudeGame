// Game's world and site setup (moved out of game.js word for word, build 306): the World, Spires, Anomaly sites,
// Deep gel, chords, Seeps, Bolides, Kiln vents / locks / lairs / tempers, knots, seams, old works, then the Spire stamp. Order matters:
// each site is stamped after the ones before it and before the Spire stamp, so keep it as is (D-369's site check).
import { World } from './world.js';
import { makeAnomalies } from './anomaly.js';
import { makeGel, validGelSkip } from './gel.js';
import { makeChords, validChordSkip } from './chord.js';
import { makeSeeps, validSeepSkip } from './seep.js';
import { makeRipples } from './ripple.js';
import { framedEach } from './grow.js';
import { temperTaken, temperSites, makeTempers, validTemperSkip } from './temper.js';
import { siteChain, makeKnots, validKnotSkip } from './knot.js';
import { makeSeams, validSeamSkip } from './seam.js';
import { makeWorks, validWorkSkip } from './work.js';
import { makeBolides, validBolideSkip } from './bolide.js';
import { makeVents } from './vent.js';
import { makeLocks } from './lock.js';
import { makeBosses } from './boss.js';
import { chooseSpires, loadSpires, stampSpires, spireLight } from './spire.js';
import { validLean, familyMax } from './lean.js';
import { CHORD_COUNT, SEEP_COUNT } from './config.js';
import { KNOT_COUNT, BOLIDE_COUNT, SEAM_COUNT } from './config-2.js';

/** Builds `g.world` and every seeded site on it from `seed` (a save brings its own size / frame / skips); returns the
 *  vault skip list Game keeps as `vaultSkip`. */
export function setupWorld(g, seed, save, size, lean = null) {
  const skip = save && Array.isArray(save.vaultSkip) ? save.vaultSkip : []; // B-037: a save is never trusted to be well-formed
  g.world = new World(seed, skip, save && save.size ? save.size : size, save && save.frame); // S-93a: a grown world's frame
  const W = g.world.w;
  g.lean = validLean(save ? save.lean : lean); // S-100a: a save's own leaning (an old save: plain); passed to each site draw
  const max = f => familyMax({ knot: KNOT_COUNT, chord: CHORD_COUNT, seep: SEEP_COUNT, bolide: BOLIDE_COUNT, seam: SEAM_COUNT }[f], f, g.lean);
  // S-19 (D-049): the saved Spires, or chosen now from the seed (+ what an old/malformed save has seen, D-024).
  g.spires = (save && loadSpires(save.spires, W, W)) || chooseSpires(seed, save && save.explored, save && save.broken, W, W);
  g.anomaly = makeAnomalies(g.world, g.spires); // S-35: sites from the generated terrain, before the stamp (seed-only)
  // S-91a / S-92a / S-99a: seeps, bolides, knots on the world as generated, one pass (audit 299 debt); a grown world's
  // from its frame, its own Kiln (tempers, vents, lairs) drawn here: the frame has none.
  const chain = framedEach(g.world, g.spires, (w, sp) => siteChain(w, sp, w === g.world ? g.anomaly.sites : undefined, g.lean));
  const tk = chain.tk || temperTaken(g.world, g.spires, g.anomaly.sites), temperAt = chain.tk ? chain.tempers : temperSites(g.world, g.spires, undefined, tk);
  g.seepSkip = validSeepSkip(save && save.seepSkip, max('seep'));
  g.gelSkip = validGelSkip(save && save.gelSkip); g.gel = makeGel(g, g.gelSkip); g.gel.ripples = makeRipples(g); // S-87a, S-87c: Deep pockets carved open before the Spire stamp
  g.chordSkip = validChordSkip(save && save.chordSkip, max('chord')); g.chords = makeChords(g, g.chordSkip, save && save.chords); g.chords.max = max('chord'); // S-89a: after the gel, before the Spire stamp
  g.seeps = makeSeeps(g, chain.seeps, g.seepSkip); g.seeps.max = max('seep'); // S-91a: stamped after the chords, before the Spire stamp
  g.bolideSkip = validBolideSkip(save && save.bolideSkip, max('bolide')); g.bolides = makeBolides(g, chain.bolides, g.bolideSkip); g.bolides.max = max('bolide'); // S-92a: stamped open after the Seeps
  g.vents = makeVents(g.world, g.anomaly.sites, tk.vents); // S-48b: Kiln flare vents (seed-only, never saved)
  makeLocks(g); // S-58: Kiln outer vaults are Flare Locks (seed-only, never saved; hooks world.hitMul)
  makeBosses(g, tk.lairs); // S-60a: seed-only boss lairs (drawn last); stamped in Game, after a save's broken cells
  g.temperSkip = validTemperSkip(save && save.temperSkip); makeTempers(g, g.temperSkip, temperAt); // S-94a: Kiln veins, after the lairs (wraps hitMul)
  g.knotSkip = validKnotSkip(save && save.knotSkip, max('knot')); makeKnots(g, chain.knots, g.knotSkip); g.knots.max = max('knot'); // S-99a: Veil / Deep knots, sites chosen above
  g.seamSkip = validSeamSkip(save && save.seamSkip, max('seam')); makeSeams(g, chain.seams, g.seamSkip); g.seams.max = max('seam'); // S-102a: Veil / Deep seams, after the knots
  g.workSkip = validWorkSkip(save && save.workSkip); makeWorks(g, chain.works, g.workSkip); // S-118a1: Veil / Deep halls opened, after the seams
  g.buffs = [];       // S-35: active Anomaly buff ids (saved); they end at the next deposit that banks ≥ 1 item
  stampSpires(g.world, g.spires);
  g.spireLights = g.spires.filter(s => s.lit).map(spireLight); // S-28: the Renderer's lightSets[2]
  return skip;
}
