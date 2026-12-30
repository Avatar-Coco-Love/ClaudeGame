// Boot, title screen, HUD, Core Matrix panel, save/load, main loop.
import './errlog.js'; // S-96b: first, so an early error is logged for Feedback
import { NEXUS_UPGRADES, RESEARCH, RESEARCH_HINT, upgradeCost, matrixCost, KINDS, MODES, BEAM_MODES, RESOURCE, VERSION, BEACON_COST, BEACON_STOCK, RELAY_COST, RELAY_STOCK, HEATSINK_COST, HEATSINK_STOCK, WARD_COST, WARD_STOCK, GEODE_COST, GEODE_STOCK, DECOY_STOCK, DECOY_R, SPIRE_WAKE_S, RIFT_CALL_COST, WEATHER_S, ANOMALY_KINDS } from './config.js'; import { WORDS, CRAFT_RULES, auroraLine, AURORA_TOAST_MS, switchLine, modeName } from './words.js'; import { prismWall, prismWallHint, refractCost, shownRows } from './prismwall.js'; import { askRow, askHint, askTick } from './askui.js'; import { askToast } from './ask.js'; import { goalHint, goalText, coreCells, spireNeed, spireTip, spireTipLine } from './spirehint.js'; import { haulTick, haulFar, fullLine, haulCraft, haulCraftLine } from './haul.js'; import { lumenHint, lumenText, researchReady, researchSaid, researchLine, researchHomeLine, nexusLine } from './lumenline.js';
import { weatherLeft } from './weather.js';
import { callBlock, callCooldown } from './rift.js';
import { orderLabel } from './echo.js';
import { createHudCard } from './hudcard.js';
import { hallNote } from './hallmark.js'; import { burrowerRumble } from './burrower.js'; import { updateBossBar } from './bossbar.js'; import { triadBare } from './triad.js';
import { canResearch, buyResearch } from './research.js';
import { ECHO_ROWS, echoRowDef, echoLevelCost, canBuyEchoLevel, buyEchoLevel } from './echolevels.js';
import { unlockedModes } from './beam.js';
import { canCraft, craftBeacon, canCraftRelay, craftRelay, placeKind, placeRefusal, PLACE_GLYPH, otherCarried, pickPlace } from './craft.js';
import { sinksOn, canCraftSink, craftSink } from './heatsink.js';
import { canCraftWard, craftWard } from './ward.js';
import { PLACE_NAME, PLACE_MAX, placeToast, liftKind, liftHint } from './placeui.js';
import { setupPlaceMenu, carried } from './placemenu.js';
import { setupBeamNote } from './beamnote.js';
import { canCraftGeode, craftGeode } from './geode.js';
import { WEAVE_REFUSAL } from './weave.js';
import { chartOn } from './chart.js';
import { feats, featProgress } from './feats.js';
import { spiresSeen, spiresLit, primedHere, spireHere } from './spire.js';
import { tickEnding, endingSummary, fmtTime } from './ending.js';
import { Game, cleanRecords } from './game.js';
import { Renderer } from './render.js';
import { Input } from './input.js';
import { Audio } from './audio.js';
import { Music } from './music.js';
import { loadSettings, saveSettings } from './settings.js';
import { createDev } from './dev.js';
import { registerOffline } from './pwa.js';
import { back } from './back.js'; // S-96c2: Android back + Esc, one layer stack
import { setupKeys } from './keysui.js';
import { Quality, GRAPHICS } from './quality.js';
import { MapView } from './mapview.js';
import { worldNote } from './worldnote.js';
import { setupGrow } from './growui.js';
import { guideState, renderGuide } from './guide.js';
import { bankToast } from './bolideview.js';
import { temperHint } from './temperview.js';
import { knotHint, knotToast } from './knotview.js';
import { seamToast } from './seamview.js'; import { workToast } from './work.js'; import { wanderToast, WANDER_DIVE, wanderHum } from './wanderview.js';
import { setupHistory } from './history.js';
import { setupLedger } from './ledgerui.js';
import { setupFeedback } from './feedbackui.js';
import { setupLean } from './leanui.js'; import { ledgerRows, cycleLine } from './ledger.js'; import { codeRow, copyCode } from './worldcode.js'; import { setupWorldLink } from './worldlink.js'; import { cycleToast, nexusLeanLine } from './leanview.js';
import { setupPrivacy } from './privacy.js'; import { Slots, setupSlots, BAD_NOTE, SAVE_FAIL, TAKEN_NOTE } from './slots.js'; import { setupAskBox } from './askbox.js'; import { setupHaptics } from './haptics.js';
import { noteFrame } from './feedback.js';
import { toast, tickToast, clearToasts, toastUp, KEEP, NOW } from './toast.js'; import { Hail } from './hail.js'; import { setupFindCard } from './findcard.js'; import { makeTutorial, tutorialStep, tutorialLine } from './tutorial.js'; import { setupTutCard, tutorialMatrix } from './tutcard.js'; import { setupPause } from './pausemenu.js'; import { setupLog } from './logui.js'; import { TITLE_MUSIC, setupMenuSound } from './menusound.js'; import { setupTutOffer } from './tutoffer.js'; import { TUT_SIZE } from './config-2.js'; // Audit 294 (D-359): the toast slot

const $ = id => document.getElementById(id);

const slots = new Slots(); // F-4 (D-530): the only door to the stored worlds
const canvas = $('game');
const audio = new Audio(), music = new Music(audio); // S-44: the bed plays under audio.master
const input = new Input(canvas);
const renderer = new Renderer(canvas, $('minimap'));
const mapView = new MapView(renderer, $('mapview'), $('bigmap')); // D-191
let game = null;
let paused = true;
let panelOpen = false;
let saveTimer = 0, deaths = 0; // S-96b deaths: this session's core losses, for Feedback's details
let bitToasted = false, moteToasted = false, tracerToasted = false; // S-53c / S-54: the bite and snatch toasts show once per session
let selectedMode = 'drift';
let lastHud = ''; // updateHud's change key (S-39: cleared when a key is rebound)

const quality = new Quality(); // S-41 (D-109): Settings → Graphics; Auto steps the renderer's level from frame time
quality.skip1 = (window.devicePixelRatio || 1) <= 1; // audit 79: L1 is L0 on such a screen
const settings = loadSettings(); // shared live object: Game reads shake/reducedMotion from it (S-3)
const hudCard = createHudCard(settings); // S-83 (D-255): the top-left card
$('version').textContent = 'v' + VERSION;
applySettings();
const keys = setupKeys({ settings, saveSettings, input, changed() { lastHud = ''; } }); // S-39: rebinding redraws the hint
back.setBusy(e => !!input.capture || findCard.deaf(e)); // a "press a key" capture takes Esc first; a first-find card isn't closed by a held one

// ---------- title screen ----------
const onTitle = () => !$('title').classList.contains('hidden');
function showTitle() {
  back.closed('play'); paused = true; mapView.close(); slots.playing = null; // F-4: saved by toTitle; nothing is written from here on
  $('title').classList.remove('hidden');
  $('hud').classList.add('hidden');
  drawTitle(); selectMode(slots.read()?.mode || selectedMode); // an empty slot keeps the picked mode
} /** The title for its picked slot: again on a pick, a delete, or another tab's save. */
function drawTitle() {
  slotRow.draw(); const save = slots.read(), bad = !save && slots.exists();
  $('continue').classList.toggle('hidden', !save);
  if (save) {
    $('continue').querySelector('small').textContent =
      `Your ${modeName(save.mode)} world · ${save.bank.shard}${RESOURCE.shard.glyph} ${save.bank.prism}${RESOURCE.prism.glyph}${['lumen', 'tide', 'calx'].map(k => save.bank[k] ? ` ${save.bank[k]}${RESOURCE[k].glyph}` : '').join('')} banked`;
  }
  const note = bad ? BAD_NOTE : slots.stopped ? TAKEN_NOTE : worldNote(save); // D-228: only when the saved world lacks what a New World has; Continue stays the default
  $('world-note').classList.toggle('hidden', !note); $('world-note').textContent = note; showGrow(save); // S-93a
  $('new-cycle').querySelector('small').textContent = `A fresh ${modeName(save?.mode)} world · records carry over`;
  // S-29: once a world has ended its New Cycle waits on the title too; from cycle 1 the title names the cycle and the best time.
  $('new-cycle').classList.toggle('hidden', !(save && save.ended));
  const cyc = save && Number.isInteger(save.cycle) ? save.cycle : 0; // S-101d: a leaning world names its own best
  $('cycle-line').classList.toggle('hidden', cyc < 1); $('cycle-line').textContent = save ? cycleLine(cyc, save.lean, save.records) : ''; link.show(save); // S-110a
}

function selectMode(mode) {
  selectedMode = mode;
  document.querySelectorAll('.mode-card').forEach(el => { el.classList.toggle('selected', el.dataset.mode === mode); el.setAttribute('aria-checked', el.dataset.mode === mode); }); $('new-world').querySelector('small').textContent = `Starts in ${modeName(mode)}`; // B-198: the cards are New World's alone
}
document.querySelectorAll('.mode-card').forEach(el => { el.addEventListener('click', () => selectMode(el.dataset.mode)); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') el.click(); }); }); // B-205

function start(save, carry = null, tut = false) { // S-104a: `tut` = the tutorial arena (a fresh 160 Drift world, never saved)
  audio.unlock();
  const seed = save ? save.seed : carry && Number.isInteger(carry.seed) ? carry.seed : (Math.random() * 2 ** 31) | 0; // S-100a: a New Cycle's seed was drawn before its card
  const next = new Game({ seed, mode: tut ? 'drift' : save ? save.mode : carry ? carry.mode : selectedMode, save, audio, settings, lean: carry ? carry.lean : null, size: tut ? TUT_SIZE : undefined });
  if (tut) makeTutorial(next);
  if (carry) { next.cycle = carry.cycle; next.records = carry.records; } // S-29: all that crosses into a new cycle (+ settings, apart)
  // B-141: `game` changes only once the new world is drawn; on a throw the old one stays (page hide never saves a half start)
  try { renderer.attach(next); } catch (e) { renderer.attach(game); throw e; }
  game = next; if (tut) slots.playing = null; else slots.play(); // F-4: this world's slot until the title shows again
  music.setSeed(seed); // S-44: its own draws (seed + 'music'), never game.rng
  $('title').classList.add('hidden');
  $('hud').classList.remove('hidden');
  $('integrity-row').classList.toggle('hidden', game.mode !== 'surge');
  hudCard.reset(game, performance.now() / 1000); // S-83: a new world's card starts shown
  clearToasts(); // a world's toasts never carry into the next
  paused = false; back.opened('play', toTitle); // S-96c2: back in play does what ≡ does
  if (tutCard.open) tutCard.hide();
  persist(); findCard.load();
}

const askBox = setupAskBox({ $, back }); // F-5
const slotRow = setupSlots({ $, slots, askBox, changed() { drawTitle(); const s = slots.read(); if (s) selectMode(s.mode); } });
addEventListener('storage', () => { if (onTitle()) drawTitle(); else if (slots.taken()) persist(); }); // another tab saved or deleted
$('continue').addEventListener('click', () => { const s = slots.read(); if (s) start(s); else drawTitle(); });
$('tutorial-btn').addEventListener('click', () => start(null, null, true)); // S-104a (D-407): the stored save is never touched
const showGrow = setupGrow({ $, slots, start, toast, askBox }); // S-93a (D-302): the title's Grow button
const tutOffer = setupTutOffer({ $, back, settings, setSetting }); // S-104c (D-412)
const chooseLean = setupLean({ $ }); // S-100a (D-371): the New Cycle chooser
/** S-29 (D-062), S-100a: the chooser (two seeded leanings or Plain; a cancel keeps the world), then a fresh random world one
 *  cycle on. Carries cycle, records, mode; resets everything else. `then` runs after the new world starts. */
function newCycle(save, opener, then, code) {
  const next = (Number.isInteger(save.cycle) ? save.cycle : 0) + 1, seed = (Math.random() * 2 ** 31) | 0; // the offer is this seed's
  chooseLean(seed, `Begin cycle ${next}? A fresh world: bank, upgrades, Spires, Beacons and Relays start over. Your records and settings carry on.`, opener, (lean, code) => { // S-108b: a World code's seed in place of the drawn one
    log.fill(); link.clear(); // S-110a: Begin clears a waiting linked world
    start(null, { seed: code ?? seed, lean, cycle: next, records: cleanRecords(save.records), mode: save.mode === 'surge' ? 'surge' : 'drift' });
    if (then) then();
    toast(cycleToast(game), 3200, KEEP); // S-100b: "Cycle n · Knotted: twice the knots", once (never saved)
  }, save.records, next, code || link.code()); // S-101b: the buttons read the Ledger; S-109b: `code` fills the field (S-110a: or a waiting link's)
}
$('new-cycle').addEventListener('click', () => { const s = slots.read(); if (s && s.ended) newCycle(s, $('new-cycle')); });
$('new-world').addEventListener('click', () => {
  if (!slots.any() && tutOffer.ask()) return; // S-104c: the first-run offer (once; Skip comes back here)
  slotRow.room(() => { log.fill(); start(null); }); // F-4: asks when the slot is taken
});

// ---------- HUD ----------
const findCard = setupFindCard({ $, back }), hail = renderer.hail = new Hail({ say: (m, ms) => toast(m, ms, KEEP), show: findCard.show, told: () => log.write(), busy: toastUp, cue: () => audio.hail() }); // S-115b, S-123: a kind's first meeting (its card) and first "done"
const carded = id => !panelOpen && hail.due(game, log.log, id); // the event's card says it now, so no toast does
const log = setupLog({ $, back, readSave: () => slots.read() || slots.read(slots.latest()), blocked: () => wiped, news: (met, done) => hail.hear(met, done) }); // S-115a: met and done, kept beside the settings
let wiped = false, saveFailed = false; // S-96c: Delete all game data; nothing may write the save back while the page reloads; saveFailed: said once, until a save works again
function persist() {
  if (!game || game.demo || game.tutorial || wiped || slots.playing === null) return;
  if (slots.taken()) { slots.stop(); showTitle(); return; } // B-209 (D-534)
  log.look(game); const ok = slots.write(game.toSave());
  if (!ok && !saveFailed) toast(SAVE_FAIL, 6000, KEEP);
  saveFailed = !ok;
}

function hint() {
  const g = game, touch = input.usingTouch;
  if (g.tutorial) return tutorialLine(g, touch, keys); // S-104a: the lesson line heads the hint slot
  if (g.stats.mined === 0) return touch ? 'Left thumb: move · Right thumb: aim + mine' : `${keys.move()} to move · Aim with mouse · Hold click or ${keys.K('mine')} to mine`;
  if (g.cargoRoom() <= 0) return fullLine(g); // S-119a: a Relay named after two far fills
  if (primedHere(g) && g.mode === 'surge') return g.wake && g.wake.s === spireHere(g) ? 'Circle the core: beam the Glitches before they reach it' // S-23; B-051: this Spire's Wake
    : g.wake ? 'Another Spire is waking — go back and guard it' : g.wakeBlock ? 'Step out and back in to wake the Spire again' : '';
  if (primedHere(g)) return WORDS.panels; // S-28 (D-080), both input kinds
  if (spireNeed(g)) return spireNeed(g); // S-111b (D-459): what this Spire needs, fed live
  const lift = liftHint(g, touch, keys); if (lift) return lift; // S-34, S-51, S-56, S-77a, S-88a, S-114b
  if (placeMenu.hintOn()) return touch ? `Hold ${PLACE_GLYPH[placeKind(g)]} to choose what to place` : `Hold ${keys.K('place')} to choose what to place`; // S-114b
  if (g.inNexus()) return researchReady(g) ? researchHomeLine(touch, keys.K('matrix')) : haulCraft(g) ? haulCraftLine(touch, keys.K('matrix')) : nexusLine(g); // D-520
  if (researchReady(g)) return researchLine(touch, keys.K('matrix')); // S-119b
  if (g.stats.upgrades === 0 && g.bank.shard >= upgradeCost(0).shard) return touch ? 'Upgrade ready — back to the Nexus' : `Upgrade ready — press ${keys.K('matrix')} at the Nexus`; // B-010
  if (g.stats.upgrades === 0 && g.bank.shard + g.cargo.shard >= upgradeCost(0).shard) return 'Bring shards home to the Nexus to upgrade';
  if (beamNote.line()) return beamNote.line(); // D-483: a kind of cell met for the first time
  if (prismWallHint(g)) return WORDS.prisms; // S-110c (B-173): ▲ is all that stops an upgrade; S-113a (B-178): above knot / temper / heat / anomaly
  if (knotHint(g)) return "Knot: carve a ring round it; don't hit it"; // S-99b1: the first hit on a seen knot, KNOT_HINT_S
  if (temperHint(g)) return 'Temper: keep beaming until heat passes the tick'; // S-94b2 (D-318): before the cool-down hint
  if (g.heat > 0.3 && !g.heatState.taught) return 'Kiln rock heats your beam: let it cool'; // S-48a: until the first overheat ends
  if (g.anomaly.near) return 'Anomaly: open its rock, fly through. Lasts until you deposit'; // S-37: until the first take this session
  if (askHint(g)) return askHint(g); // S-116b (D-494): a new ask, ASK_SAY_S
  if (lumenHint(g) || goalHint(g)) return lumenHint(g) ? lumenText(g) : goalText(g); // S-119b: every row at 3, no ● yet; S-111a (D-459): after the ▲ wall, until a Spire is seen; S-112a: with "(you: n)"
  if (g.stats.mined < 12) return 'Cyan crystal veins drop Shards ◆';
  return spireTip(g) ? spireTipLine() : ''; // S-111b: after a Spire is seen, where ▲ comes from
}

let nameTimer = 0; // S-75: on touch the beam mode's name shows 1 s below ⟂ (D-235) on a switch
function flashModeName() { const b = $('mode-btn'); b.classList.add('named'); clearTimeout(nameTimer); nameTimer = setTimeout(() => b.classList.remove('named'), 1000); }
function updateHud() {
  const g = game;
  hudCard.update(g, performance.now() / 1000, g.buffs.join() + orderLabel(g)); // S-83: gauges, "+n", quiet (every frame: the fade is timed)
  const cap = g.stat('cargo'), total = g.cargoTotal();
  const lumenSeen = seen(g, 'lumen'); // S-10: ● appears once you have held one
  const oreSeen = [seen(g, 'tide'), seen(g, 'calx')]; // S-49: ≈ / ⬟ the same way (never in a 160 world: none there)
  const scanReady = g.scan.cooldown <= 0;
  const key = [g.buffs.join(), g.bank.shard, g.bank.prism, g.bank.lumen, lumenSeen, g.bank.tide, g.bank.calx, oreSeen.join(), total, cap, Math.ceil(g.player.integrity), g.inNexus(), input.usingTouch, g.stats.mined > 0, g.stats.mined < 12, g.stats.upgrades, panelOpen, !!g.research.scanner, scanReady, unlockedModes(g).length, g.beamMode, g.craft.beacon, g.craft.relay, g.craft.sink, g.craft.ward, g.craft.decoy, g.craft.geode, g.craft.last, liftHint(g, input.usingTouch, keys), liftKind(g), placeMenu.hintOn(), beamNote.line(), g.ringNow, primedHere(g), g.mode, !!g.wake, !!g.wakeBlock, endingOpen, g.anomaly.near, !!g.research.echo, orderLabel(g), g.heat > 0.3 && !g.heatState.taught, temperHint(g), knotHint(g), g.nexusLevels.lens && callBlock(g), g.tutorial && g.tutorial.step, prismWallHint(g), (lumenHint(g) || goalHint(g)) && coreCells(g), lumenHint(g), researchReady(g), spireNeed(g), spireTip(g), askHint(g), haulFar(g) && fullLine(g), haulCraft(g)].join('|'); // S-28: the primed hint
  if (key !== lastHud) {
    lastHud = key;
    $('bank-shard').textContent = g.bank.shard;
    $('bank-prism').textContent = g.bank.prism;
    $('bank-lumen').textContent = g.bank.lumen;
    if (panelOpen) renderBank(); // B-025: a deposit streams for up to ~5 s while the sheet is open
    $('bank-lumen').parentElement.classList.toggle('hidden', !lumenSeen);
    ['tide', 'calx'].forEach((k, i) => { $('bank-' + k).textContent = g.bank[k]; $('bank-' + k).parentElement.classList.toggle('hidden', !oreSeen[i]); });
    document.documentElement.classList.toggle('ores', oreSeen[0] || oreSeen[1]); // B-089 (audit 104): phones wrap the bank 3 + 2 (style.css)
    renderBuffs(g); // S-35
    const echo = !!g.research.echo, ol = orderLabel(g); // S-43: the order chip and ◇ show once the Echo is researched
    $('echo-chip').classList.toggle('hidden', !echo); $('echo-btn').classList.toggle('hidden', !echo);
    $('echo-name').textContent = ' ' + ol; $('echo-chip').title = `Echo order: ${ol} (${keys.K('echoOrder')} to switch)`;
    $('echo-btn').title = `Echo order: ${ol} (${keys.K('echoOrder')})`;
    $('matrix-btn').classList.toggle('hidden', !g.inNexus()); $('hint').classList.toggle('out', !g.inNexus());
    $('scan-btn').classList.toggle('hidden', !g.research.scanner); // S-11: shown once unlocked, dim while cooling down
    $('scan-btn').classList.toggle('cooling', !scanReady);
    const lens = !!g.nexusLevels.lens, cb = lens ? callBlock(g) : 'lens'; // S-63: ❖ once the Lens is built, dim while it can't call
    $('call-btn').classList.toggle('hidden', !lens); $('call-btn').classList.toggle('cooling', !!cb);
    $('call-btn').title = `Call a rift: ${RIFT_CALL_COST} ▲ (${keys.K('call')})`;
    $('mode-btn').classList.toggle('hidden', unlockedModes(g).length < 2); // S-13: only once there is a second mode
    $('mode-btn').title = `Beam: ${BEAM_MODES[g.beamMode].name} (${keys.K('beamMode')} to switch)`;
    $('mode-name').textContent = BEAM_MODES[g.beamMode].name; // S-17: the button names the current mode
    $('mode-glyph').textContent = BEAM_MODES[g.beamMode].glyph || '⟂'; // S-55: Arc shows a zigzag
    const pk = placeKind(g), pn = PLACE_NAME[pk]; // S-16, S-22: shown while anything is carried: the item B / ✦ places, and its count
    const lift = liftKind(g); // S-34, S-51: on a Relay / Heat Sink the same button picks it up (touch players have no B key)
    $('beacon-btn').classList.toggle('hidden', g.craft.beacon + g.craft.relay + g.craft.sink + g.craft.ward + g.craft.decoy + g.craft.geode < 1 && !lift);
    $('place-glyph').textContent = PLACE_GLYPH[lift || pk];
    $('beacon-count').textContent = lift ? '↑' : g.craft[pk];
    $('place-more').textContent = lift ? '' : otherCarried(g).map(k => PLACE_GLYPH[k]).join(''); // S-95: the other carried kinds, a read
    const why = !lift && pk === 'sink' ? placeRefusal(g, 'sink') : null, off = why === 'kiln'; // S-51: greyed out off Kiln floor, with the reason
    $('beacon-btn').classList.toggle('off', off);
    const lbl = lift ? `Pick up this ${PLACE_NAME[lift]}` : off ? `${pn}: ${placeToast('sink', 'kiln')}` : `Place a ${pn}`;
    $('beacon-btn').title = `${lbl} (${keys.K('place')})`; $('beacon-btn').setAttribute('aria-label', lbl);
    document.body.classList.toggle('touch', input.usingTouch); // hides keyboard badges (S-2)
    const h = hint();
    $('hint').textContent = h;
    $('hint').classList.toggle('hidden', !h || panelOpen || endingOpen); // never under the open Matrix (B-008)
  }
  for (const ev of g.events) {
    // B-155 (D-374): 'cargo-full' gets no toast; the bottom hint says it once and stays until there is room (and audio.full())
    if (ev === 'deposited') { toast('Deposited'); persist(); if (panelOpen) renderPanel(); } // B-025: buy buttons follow the new bank
    if (ev === 'ring') toast(`Entering the ${g.ringName()}`, 2600, KEEP);
    if (ev === 'cache') toast('Vault cache opened', 2600, KEEP);
    if (ev === 'chord') toast(g.chords.toast, 2600, KEEP); // S-89a: resolved +n / fell silent
    if (ev === 'temper') { const p = g.tempers.paid; toast(`Temper broken +${p.calx} ⬟ +${p.shard} ◆`, 2600, KEEP); } // S-94a
    if (ev === 'knot-freed' || ev === 'knot-shattered') { toast(knotToast(g.knots.last), 2600, KEEP); persist(); } // S-99b1
    if (ev === 'seam-paid' || ev === 'seam-snapped') { toast(seamToast(g.seams.last), 2600, KEEP); persist(); } // S-102a
    if (ev === 'bolide') { toast(bankToast(g.bolides.banked), 2600, KEEP); persist(); } // S-92b: banked +n ◆ +n ▲
    if (ev === 'geode-grew') toast(g.geodeGrew, 2200, KEEP); // S-88b: ≤ 1 a minute (geode.js)
    if (ev === 'feint-seen') { toast('A Feint reads your beam: pin it in a tunnel', 3800, KEEP); persist(); } // S-78c: once per world (saved)
    if (ev === 'feat' && g.featNew) toast(`Feat: ${g.featNew.name} (${g.featNew.done} / ${g.featNew.total})`, 3200, KEEP); // S-66b
    if (ev === 'boss') { toast(`The ${g.bossDown} is down`, 3200, KEEP); persist(); } // S-60a
    if (ev === 'triad' || ev === 'anti') { toast(g[ev].toast, 3200, KEEP); persist(); } // S-103a: stirs / broken; S-107a: turns / undone
    if (ev === 'spire') { toast(`A dormant Spire (${g.spireCount}/${g.spires.length})`, 3200, KEEP); persist(); } // S-27
    if (ev === 'spire-primed') { if (!g.wake) toast('Spire primed', 3200, KEEP); persist(); } // S-20; B-052: a Wake's own toast says it
    if (ev === 'ending') { persist(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } // S-24; B-056
    if (ev === 'spire-relit') { toast(`Spire relit (${g.spireLitCount}/${g.spires.length})`, 3200, KEEP); persist(); } // S-20, D-069
    if (ev === 'wake-start') toast(`Spire waking — hold ${SPIRE_WAKE_S} s`, 3200, NOW); // S-23; audit 59: at once, one line on phones
    if (ev === 'wake-failed') { toast('Wake failed — step out and back in', 3800, KEEP); persist(); }
    if (ev === 'beam-mode') { toast(BEAM_MODES[g.beamMode].name, 1200, NOW); flashModeName(); }
    if (ev === 'echo-order') { toast(`Echo: ${orderLabel(g)}`, 1400, NOW); persist(); } // S-43
    if (ev === 'beacon') { toast(placeToast(g.placeKind, g.placeResult, g), 1400, NOW); if (g.placeResult === 'placed' || g.placeResult === 'picked') persist(); } // S-16, S-22, S-34
    if (ev === 'work') { toast(workToast(g.works.last), 3200, KEEP); persist(); } else if (ev === 'wander') { toast(wanderToast(g.wander.last), 3200, KEEP); persist(); } else if (ev === 'wander-dive') toast(WANDER_DIVE, 2600, KEEP); // S-118a1, S-118b
    if (ev === 'ask') { toast(askToast(g.askPaid), 3200, KEEP); persist(); } // S-116b
    if (ev === 'road') toast(g.road.say, 2600, KEEP); // S-117a: once a world
    if (ev === 'weather-start' && !carded('weather')) g.weather.kind === 'storm' ? toast(`Static storm — more Glitches for ${weatherLeft(g) || WEATHER_S} s`, 3200, KEEP) : toast(auroraLine(weatherLeft(g) || WEATHER_S), AURORA_TOAST_MS, KEEP); // S-33, D-528
    if (ev === 'rift-open' && !carded('rift')) toast(g.rift.open && g.rift.open.called ? `Rift called — ${RIFT_CALL_COST} ▲` : 'A rift opened nearby', 3200, KEEP); // S-57a, S-63
    if (ev === 'weave-refused') toast(WEAVE_REFUSAL[g.weave.refused], 1600, NOW); // S-79a: once per hold
    if (ev === 'rift-call') toast(CALL_REFUSAL[g.callResult] ? CALL_REFUSAL[g.callResult](g) : 'No rift can open here', 1800, NOW); // S-63: nothing was spent
    if (ev === 'weather-end') toast(g.weather.was === 'storm' ? 'The storm passes' : 'The green sky fades', 2600, KEEP);
    if (ev === 'anomaly') { const k = ANOMALY_KINDS[g.lastBuff]; toast(`${k.name} — ${k.text} until you deposit`, 3200, KEEP); persist(); } // S-35
    if (ev === 'buffs-end') { buffFlash(g.endedBuffs); persist(); }
    if (ev === 'burrow-bite') { // S-53c: the cargo bar flashes lilac; the first bite of a session also says why
      const bar = $('cargo-fill'); bar.classList.remove('bit'); void bar.offsetWidth; bar.classList.add('bit');
      if (!bitToasted) { bitToasted = true; toast('A Burrower bit your hold', 2600, KEEP); }
    }
    if (ev === 'mote-take') { // S-54: a mint flash; the first of a session says why
      const bar = $('cargo-fill'); bar.classList.remove('mote'); void bar.offsetWidth; bar.classList.add('mote');
      if (!moteToasted) { moteToasted = true; toast('A mote snatched from your hold', 2600, KEEP); }
    }
    if (ev === 'tracer-take') { // S-72: the mote's flash; the first of a session says why
      const bar = $('cargo-fill'); bar.classList.remove('mote'); void bar.offsetWidth; bar.classList.add('mote');
      if (!tracerToasted) { tracerToasted = true; toast('A Tracer snatched from your hold — beam it to win most of it back', 3000, KEEP); }
    }
    if (ev === 'destabilized') deaths++, toast('Core destabilized — your cargo scattered where you fell', 3800, KEEP);
  }
  { const hm = hallNote(g); if (hm) toast(hm, 3200, KEEP); } // S-105a: the Hallmark made / lost, once a world
  g.events.length = 0;
}

// S-35: one chip per active buff; at the deposit that ends them, the chips flash and fade (`.gone`, 0.6 s).
const chipHtml = (id, cls = '') => { const k = ANOMALY_KINDS[id]; return `<span class="chip${cls}" style="--c:${k.rgb}" title="${k.name} until you deposit"><span class="chip-glyph">${k.glyph}</span><span class="chip-name"> ${k.name}</span></span>`; };
function renderBuffs(g) { $('buffs').innerHTML = g.buffs.map(id => chipHtml(id)).join(''); }
function buffFlash(ids) {
  const el = $('buffs');
  // B-080 (audit 84): a buff taken on the deposit's last frame keeps its chip beside the fading ones, and the redraw after
  // the fade shows what is active now (it used to leave the fading chips' frame, or nothing, until the HUD key changed).
  el.innerHTML = (game ? game.buffs : []).map(id => chipHtml(id)).join('') + (ids || []).map(id => chipHtml(id, ' gone')).join('');
  setTimeout(() => { if (game) renderBuffs(game); }, 600);
}

// ---------- Core Matrix panel ----------
function openPanel() {
  if (!game || paused || pause.open || findCard.open || !game.inNexus()) return; // never over the title screen (B-003)
  panelOpen = true; switched = false; back.opened('panel', closePanel); if (researchReady(game)) panelTab = 'research'; // S-119b
  renderPanel();
  $('matrix').classList.remove('hidden');
}
function closePanel() {
  back.closed('panel'); panelOpen = false;
  $('matrix').classList.add('hidden');
  persist();
}
let panelTab = 'core', switched = false; // the last Matrix tab, remembered for this page session (S-1); the mode was switched since the sheet opened (B-204)
function seen(g, k) { return g.stats[k] > 0 || g.bank[k] > 0; } // a later ore's chip shows once it was ever held (Lumen's rule, S-10)
const costHtml = c => KINDS.filter(k => c[k]).map(k => `<span class="${k}">${RESOURCE[k].glyph}${c[k]}</span>`).join(' ');
// S-16, S-22: the Craft tab's rows. Stock, not levels: the value line says what is carried and placed.
function craftRow(id, desc, stock, cost, can, craftIt) {
  const g = game, row = document.createElement('div'), list = { beacon: g.beacons, relay: g.relays, sink: g.sinks, ward: g.wards, decoy: g.decoys, geode: g.geodes }[id];
  row.className = 'upgrade'; row.dataset.id = id;
  row.innerHTML = `
    <div class="u-main"><div class="u-name">${PLACE_NAME[id]}</div><div class="u-desc">${desc} ${input.usingTouch ? `Tap ${PLACE_GLYPH[id]}` : `Press ${keys.K('place')}`} out in the caves${CRAFT_RULES[id]?.where ?? ''}${carried(g).length > 1 ? ' (hold it to choose)' : ''}${CRAFT_RULES[id]?.more ? '.' + CRAFT_RULES[id].more : ''}</div>
      <div class="u-val">Carried <b>${g.craft[id]}/${stock}</b> · Placed ${list.length}/${PLACE_MAX[id]}</div>
      ${g.craft[id] > 0 ? `<button class="pick${placeKind(g) === id ? ' on' : ''}">${placeKind(g) === id ? 'Places next' : 'Place this next'}</button>` : ''}</div>
    <button class="buy" ${can(g) ? '' : 'disabled'}>${costHtml(cost)}</button>`;
  row.querySelector('.pick')?.addEventListener('click', () => { if (pickPlace(g, id)) { renderPanel(); persist(); } }); // S-95 (D-317)
  row.querySelector('.buy').addEventListener('click', () => {
    if (!craftIt(g)) return;
    renderPanel(); persist();
    $('upgrade-list').querySelector(`[data-id="${id}"]`)?.classList.add('flash');
  });
  return row;
}
// S-11: a Research node is a one-time unlock, so its row has no levels or pips.
function researchRow(r) {
  const g = game, owned = !!g.research[r.id];
  const row = document.createElement('div');
  row.className = 'upgrade'; row.dataset.id = r.id;
  row.innerHTML = `
    <div class="u-main"><div class="u-name">${r.name}</div><div class="u-desc">${r.desc}</div>
      <div class="u-val">${owned ? 'Unlocked' : 'One-time unlock'}</div></div>
    <button class="buy" ${canResearch(g, r.id) ? '' : 'disabled'}>${owned ? 'OWNED' : costHtml({ lumen: r.cost })}</button>`;
  row.querySelector('.buy').addEventListener('click', () => {
    if (!buyResearch(g, r.id)) return;
    renderPanel(); persist();
    $('upgrade-list').querySelector(`[data-id="${r.id}"]`)?.classList.add('flash');
    if (r.id === 'wide') toast(input.usingTouch ? 'Wide Beam online — tap ⟂ to switch' : `Wide Beam online — press ${keys.K('beamMode')} to switch`, 3200);
    if (r.id === 'echo') toast(input.usingTouch ? 'Echo online (Auto) — tap ◇ for Mine / Defend / Auto' : `Echo online (Auto) — press ${keys.K('echoOrder')} for Mine / Defend / Auto`, 3200); // S-43
    if (r.id === 'scanner') toast(input.usingTouch ? 'Scanner online — tap ◎ to ping' : `Scanner online — press ${keys.K('scan')} to ping`, 3200);
  });
  return row;
}
// S-63: why a Lens call was refused (nothing is spent)
const CALL_REFUSAL = { nexus: () => 'No rift can open inside the Nexus', open: () => 'A rift is already open', busy: () => 'The caves are too restless to call a rift',
  cooldown: g => `The Lens recharges — ${callCooldown(g)} s`, prisms: () => `A call needs ${RIFT_CALL_COST} ▲`, site: () => 'No rock here to open a rift in' };
function upgradeRow(u, lvl, cost, affordable, onBuy, top = u.max, refract = 0) { // S-113a: refract = the "or n ◆" price (0: none)
  const maxed = lvl >= top;
  const row = document.createElement('div');
  row.className = 'upgrade';
  // S-50: Overdrive pips (hollow, a thin inner line) join the row only once its base max is reached
  const pips = Array.from({ length: lvl >= u.max ? top : u.max }, (_, i) => `<i class="${[i >= u.max ? 'od' : '', i < lvl ? 'on' : ''].join(' ').trim()}"></i>`).join('');
  const now = u.fmt(u.value(lvl)), next = maxed ? '' : ` → <b>${u.fmt(u.value(lvl + 1))}</b>`;
  row.innerHTML = `
    <div class="u-main"><div class="u-name">${u.name}</div><div class="u-desc">${u.desc}</div>
      <div class="u-val">${now}${next}</div><div class="pips">${pips}</div></div>
    <div class="buys"><button class="buy" ${affordable ? '' : 'disabled'}>${maxed ? 'MAX' : costHtml(cost)}</button>${refract ? `<button class="buy refract">or <span class="shard">${RESOURCE.shard.glyph}${refract}</span></button>` : ''}</div>`;
  row.dataset.id = u.id;
  row.querySelectorAll('.buy').forEach(b => b.addEventListener('click', () => {
    if (!onBuy(b.classList.contains('refract'))) return;
    renderPanel(); persist();
    $('upgrade-list').querySelector(`[data-id="${u.id}"]`)?.classList.add('flash'); // S-4: the bought pip row brightens
  }));
  return row;
}
// The sheet's bank line alone: cheap enough to redo on every deposit tick without rebuilding the rows under the pointer (B-025).
function renderBank() {
  const g = game;
  $('matrix-bank').innerHTML = `<span class="shard">${RESOURCE.shard.glyph} ${g.bank.shard}</span><span class="prism">${RESOURCE.prism.glyph} ${g.bank.prism}</span>` +
    ['lumen', 'tide', 'calx'].filter(k => seen(g, k)).map(k => `<span class="${k}">${RESOURCE[k].glyph} ${g.bank[k]}</span>`).join('');
}
// S-66a (D-216): text only, ✓ done else ·, all of this world's feats from the start.
function featsBlock(g) {
  const fs = feats(g), box = document.createElement('div'), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  box.className = 'feats'; box.id = 'feats';
  box.innerHTML = `<div class="feats-head"><h3>Feats ${fs.filter(f => f.done).length} / ${fs.length}</h3><button type="button" data-open="log" aria-label="Open the Log">Log</button></div>` + fs.map(f =>
    `<div class="feat${f.done ? ' done' : ''}" data-feat="${f.id}"><span class="mark">${f.done ? '✓' : '·'}</span><span><b>${esc(f.name)}</b> ${featProgress(f)}<small>${esc(f.rule)}</small></span></div>`).join('');
  return box;
}
function renderPanel() {
  const g = game;
  $('matrix-title').textContent = { nexus: 'Nexus', research: 'Research', craft: 'Craft' }[panelTab] || 'Core Matrix';
  document.querySelectorAll('#matrix .tabs button').forEach(b => {
    const on = b.dataset.tab === panelTab;
    b.classList.toggle('selected', on); b.setAttribute('aria-selected', on);
  });
  renderBank();
  const list = $('upgrade-list');
  list.innerHTML = '';
  if (panelTab === 'craft') {
    list.appendChild(craftRow('beacon', WORDS.beacon, BEACON_STOCK, { prism: BEACON_COST }, canCraft, craftBeacon));
    list.appendChild(craftRow('relay', WORDS.relay, RELAY_STOCK, RELAY_COST, canCraftRelay, craftRelay));
    if (sinksOn(g)) list.appendChild(craftRow('sink', 'Kiln floor only: within 5 cells your beam heats 60 % slower. Beside a lit road: 7 cells.', HEATSINK_STOCK, HEATSINK_COST, canCraftSink, craftSink)); // S-51
    list.appendChild(craftRow('ward', WORDS.ward, WARD_STOCK, WARD_COST, canCraftWard, craftWard)); // S-56
    list.appendChild(craftRow('geode', 'Grows ore into the rock beside it, again after you mine it. Beside a lit road it grows 50 % faster.', GEODE_STOCK, GEODE_COST, canCraftGeode, craftGeode)); // S-88a
  } else if (panelTab === 'research') { researchSaid(g);
    for (const r of RESEARCH) {
      list.appendChild(researchRow(r));
      if (r.id === 'echo' && g.research.echo) for (const k of ECHO_ROWS) // S-70: Focus / Volley / Tether under the Echo row
        list.appendChild(upgradeRow(echoRowDef(k), g.echoLevels[k], { lumen: echoLevelCost(g, k) }, canBuyEchoLevel(g, k), () => buyEchoLevel(g, k)));
    }
    if (RESEARCH.every(r => g.research[r.id] || !canResearch(g, r.id)) && !RESEARCH.every(r => g.research[r.id])) {
      const tip = document.createElement('div');
      tip.className = 'research-hint'; tip.textContent = RESEARCH_HINT;
      list.appendChild(tip);
    }
  } else if (panelTab === 'nexus') {
    const ll = nexusLeanLine(g); if (ll) list.appendChild(ll); { const a = askRow(g, log.log, renderPanel); if (a) list.appendChild(a); } // S-100b: the world's leaning, on top; S-116b: the Nexus asks
    for (const u of NEXUS_UPGRADES) {
      if (u.kiln && !chartOn(g)) continue; // S-52: no Chart row in a 160 world
      const lvl = g.nexusLevels[u.id];
      list.appendChild(upgradeRow(u, lvl, lvl < u.max ? u.cost(lvl) : null, g.canAffordNexus(u.id), () => {
        const ok = g.buyNexus(u.id); // S-63: the Lens says how to call
        if (ok && u.id === 'lens') toast(`Lens built — ${input.usingTouch ? 'tap ❖' : 'press ' + keys.K('call')} to call a rift (${RIFT_CALL_COST} ▲)`, 3200);
        if (ok && u.id === 'lure') toast(`Lure built — ${DECOY_STOCK} Decoys after every deposit; ${input.usingTouch ? `tap ${PLACE_GLYPH.decoy}` : 'press ' + keys.K('place')} to drop one: a hunter within ${DECOY_R} cells circles it`, 3600); // S-77b2
        return ok; }));
    }
    list.appendChild(featsBlock(g)); // S-66a: Feats n / N below the rows
  } else {
    for (const u of shownRows(g)) {
      const lvl = g.upgrades[u.id];
      const top = g.topLevel(u);
      list.appendChild(upgradeRow(u, lvl, lvl < top ? matrixCost(u, lvl) : null, g.canAfford(u.id), refract => g.buy(u.id, { refract }), top, refractCost(g, u.id)));
    }
    if (prismWall(g)) { const tip = document.createElement('div'); tip.className = 'research-hint prism-wall'; tip.textContent = WORDS.prisms; list.appendChild(tip); } // S-110c
  }
  document.querySelectorAll('#matrix .mode-toggle button').forEach(b => b.classList.toggle('selected', b.dataset.mode === g.mode)); $('mode-line').innerHTML = (switched ? `<b>Now in ${modeName(g.mode)}.</b> ` : '') + MODES[g.mode].blurb; // B-204: the toast lies under the sheet
  tutorialMatrix(g); // S-104d1 (B-163): lesson 6's Surge switch in reach, pulsing
  const spires = spiresSeen(g) ? ` · Spires ${spiresLit(g)}/${g.spires.length} lit` : ''; // S-27: once one is found
  $('stats').textContent = `Cells mined ${g.stats.mined} · Glitches cleared ${g.stats.glitches} · Time ${Math.floor(g.stats.time / 60)}m${spires}`; // minutes only: the line redraws with the sheet, not per second
  $('ending-open').classList.toggle('hidden', !g.ended); // S-24: the card stays reachable
}
$('matrix-btn').addEventListener('click', openPanel);
$('scan-btn').addEventListener('click', () => input.pressed.add('scan'));
$('mode-btn').addEventListener('click', () => input.pressed.add('beamMode'));
let placeWant = null; // S-114b: the kind picked in the place ring; the next played frame places it
const placeMenu = setupPlaceMenu({ $, back, input, settings, saveSettings, game: () => game, choose: k => { placeWant = k; },
  live: () => !paused && !panelOpen && !endingOpen && !game.endSeq && back.top() === 'play' });
const beamNote = setupBeamNote($('hint'), settings, saveSettings); // D-483: what a cell is for, once, in the hint slot
$('echo-btn').addEventListener('click', () => input.pressed.add('echoOrder')); // S-43
$('call-btn').addEventListener('click', () => input.pressed.add('call')); // S-63
input.mapEl = $('minimap'); // D-252: the input layer tells a tap on the minimap (opens the map) from a swipe (aims)
document.querySelectorAll('#matrix .tabs button').forEach(b => b.addEventListener('click', () => { panelTab = b.dataset.tab; renderPanel(); }));
$('matrix-close').addEventListener('click', closePanel);
document.querySelectorAll('#matrix .mode-toggle button').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.mode !== game.mode) { game.setMode(b.dataset.mode); switched = true; } // the one it is in: nothing to clear
  $('integrity-row').classList.toggle('hidden', game.mode !== 'surge');
  renderPanel(); persist();
  toast(switchLine(game.mode), 3200, NOW); // B-199: what changed; the panel's #mode-line holds the mode's whole text
}));
function toTitle() { persist(); closePanel(); showTitle(); }
const tutCard = setupTutCard({ $, back, toTitle }); // S-104b: the tutorial's finish card
const pause = setupPause({ $, back, toTitle, isTut: () => !!game.tutorial }); setupMenuSound(audio); // S-114a: Esc in play; the menus' sound
$('menu-btn').addEventListener('click', toTitle);

// ---------- Ending (S-24, D-090) ----------
let endingOpen = false, endSkip = false;
function openEnding() {
  const e = endingSummary(game), row = (k, v) => `<dt>${k}</dt><dd>${v}</dd>`;
  $('ending-stats').innerHTML = row('Time to light them all', e.time) + ledgerRows(game, row) + codeRow(game.records.cycles && game.records.cycles[game.cycle], game.records.cycles, game.cycle) + row('Cells mined', e.mined) +
    row('Spires relit in Drift', e.drift) + row('Spires relit in Surge', e.surge) + (e.restored ? row('Spires restored', e.restored) : '') +
    row('Glitches cleared', e.glitches) + (e.bosses !== null ? row('Bosses', `${e.bosses} / ${e.bossN}`) : '') + row('Feats', `${e.feats} / ${e.featN}`) + (e.cycle >= 1 && Number.isFinite(e.best) ? row(`Best of ${e.cycle + 1} cycles`, fmtTime(e.best)) : '');
  closePanel(); endingOpen = true; back.opened('ending', closeEnding); $('hint').classList.add('hidden'); $('ending').classList.remove('hidden'); $('ending-continue').focus(); // B-054: no hint under the card (B-008)
}
function closeEnding() { back.closed('ending'); endingOpen = false; $('ending').classList.add('hidden'); input.pressed.clear(); }
$('ending-continue').addEventListener('click', closeEnding);
$('ending-cycle').addEventListener('click', () => { persist(); if (!paused) newCycle(game.toSave(), $('ending-cycle'), closeEnding); });
$('ending-open').addEventListener('click', openEnding);
$('ending-stats').addEventListener('click', ev => { const b = ev.target.closest('.code-copy'); if (b) copyCode(b, b.previousSibling); }); // S-108a
// Any key or tap skips the sequence (and does nothing else: the press is swallowed).
for (const ev of ['keydown', 'pointerdown']) addEventListener(ev, e => {
  if (game && game.endSeq && !paused) { endSkip = true; if (ev === 'keydown') e.preventDefault(); } // B-056: no focused button fires
  else if (ev === 'keydown' && endingOpen && e.repeat) e.preventDefault(); // B-055: a held skip key doesn't click Continue
}, true);

// ---------- Settings (S-3) ----------
function applySettings() {
  audio.setVolume(settings.volume / 100);
  audio.setMuted(settings.muted);
  music.setLevel(settings.music / 100); // S-44
  if (settings.reducedMotion || !settings.shake) { if (game) game.shake = 0; }
  document.body.classList.toggle('reduce-motion', settings.reducedMotion);
  document.documentElement.classList.toggle('text-large', settings.largeText); // S-40: --ts 1.2 in style.css
  quality.setMode(settings.graphics); renderer.setQuality(quality.level); // S-41
  renderer.setFacets(settings.facets); // S-84 (D-256)
  $('set-graphics').textContent = { auto: 'Auto', high: 'High', low: 'Low' }[settings.graphics];
  $('mute-btn').textContent = settings.muted ? '♪̸' : '♪'; $('mute-btn').setAttribute('aria-pressed', String(!!settings.muted));
  $('set-volume').value = settings.volume;
  $('set-volume-val').textContent = settings.volume;
  $('set-music').value = settings.music; $('set-music-val').textContent = settings.music;
  for (const k of ['muted', 'shake', 'reducedMotion', 'largeText', 'hudAlways', 'facets', 'vibration']) { // S-83: hudAlways, S-84: facets, S-113b
    const b = document.querySelector(`#settings [data-setting="${k}"]`);
    b.setAttribute('aria-checked', settings[k]); b.textContent = settings[k] ? 'On' : 'Off';
  }
}
function setSetting(k, v) { settings[k] = v; saveSettings(settings); applySettings(); }
let settingsOpen = false;
function openSettings() { settingsOpen = true; back.opened('settings', closeSettings); applySettings(); haptics.show(); keys.opened(); $('settings').classList.remove('hidden'); $('settings-close').focus(); }
function closeSettings() { back.closed('settings'); settingsOpen = false; keys.closed(); $('settings').classList.add('hidden'); $('settings-btn').focus(); }
$('settings-btn').addEventListener('click', openSettings);
$('settings-close').addEventListener('click', closeSettings);
setupHistory({ settings, save: saveSettings }); // S-96a: Settings → About → Version history
setupLedger(() => slots.read(), code => { const s = slots.read(); if (s && s.ended) newCycle(s, $('new-cycle'), null, code); }); // S-101c: the title's cycle line → the Cycles sheet; S-109b: Play again
const link = setupWorldLink({ $, settings, setSetting, openCycle: (s, code) => newCycle(s, $('new-cycle'), null, code) }); // S-110a: `?w=` opens a world
setupFeedback(() => ({ game, settings, quality, touch: input.usingTouch, deaths })); // S-96b: About → Feedback, Guide card
setupPrivacy(() => { wiped = true; }, askBox); // S-96c: About → Privacy, Delete all game data
const haptics = setupHaptics({ audio, settings, input, row: $('vibration-row') }); // S-113b (D-472): buzzes ride the Audio cues
$('settings').addEventListener('click', e => { if (e.target.id === 'settings') closeSettings(); });
// S-81 (D-254): the Guide, from the title (≡ in play leads there). Unlocks come from the live world, else the save.
let guideOpen = false;
function openGuide() { guideOpen = true; back.opened('guide', closeGuide); renderGuide($('guide-body'), guideState(!onTitle() ? game : slots.read() || (game.demo ? null : game)), keys.K, input.usingTouch); $('guide').classList.remove('hidden'); $('guide-close').focus(); }
function closeGuide() { back.closed('guide'); guideOpen = false; $('guide').classList.add('hidden'); $('guide-btn').focus(); }
$('guide-btn').addEventListener('click', openGuide);
$('guide-close').addEventListener('click', closeGuide);
$('guide').addEventListener('click', e => { if (e.target.id === 'guide') closeGuide(); });
$('set-volume').addEventListener('input', e => { audio.unlock(); setSetting('volume', Number(e.target.value)); });
$('set-music').addEventListener('input', e => { audio.unlock(); setSetting('music', Number(e.target.value)); });
document.querySelectorAll('#settings [data-setting]').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.setting === 'muted') audio.unlock();
  setSetting(b.dataset.setting, !settings[b.dataset.setting]);
}));
$('mute-btn').addEventListener('click', () => { audio.unlock(); setSetting('muted', !settings.muted); });
$('set-graphics').addEventListener('click', () => setSetting('graphics', GRAPHICS[(GRAPHICS.indexOf(settings.graphics) + 1) % GRAPHICS.length]));

// ---------- loop ----------
let last = performance.now();
function frame(now) {
  const gap = now - last, dt = Math.min(0.05, gap / 1000);
  last = now;
  if (game) {
    document.body.classList.toggle('ending-seq', !!game.endSeq && !paused); // S-24: the HUD steps aside for the overview
    if (game.endSeq && !paused) { // S-24: keys and taps during the sequence only skip it
      if (tickEnding(game, dt, endSkip)) openEnding();
      if (game.endSeq || endSkip) input.pressed.clear();
      endSkip = false;
    }
    if (input.consume('mute')) $('mute-btn').click();
    if (input.consume('map')) { if (mapView.open) mapView.close(); else if (!paused && !panelOpen && !endingOpen && !pause.open && !findCard.open && !tutCard.open && !game.endSeq) mapView.show(); } // D-191
    if (input.consume('matrix')) { mapView.close(); panelOpen ? closePanel() : openPanel(); }
    // S-96c2: Esc closes layers in back.js (one order with Android back); with none open in play it opens the pause menu (S-114a)
    if (input.consume('escape') && !paused && !panelOpen && !endingOpen && !game.endSeq && back.top() === 'play') pause.show();
    if (panelOpen && !game.inNexus()) closePanel();
    const sp = renderer.worldToScreen(game.player.x, game.player.y);
    // S-11/S-13: F or Q pressed while paused or under the Matrix is dropped, never queued; during a hitstop it waits (B-024).
    const take = k => (paused || panelOpen || game.hitstop <= 0) && input.consume(k);
    const scan = take('scan'), beamMode = take('beamMode'), place = take('place') || placeWant, echoOrder = take('echoOrder'), call = take('call'); // S-16: B / ✦ (and S-43 R / ◇) follow the same rule
    const intent = (paused || panelOpen) ? { move: { x: 0, y: 0 }, aim: null, fire: false, cancel: true } : { ...input.read(sp), scan, beamMode, place, echoOrder, call };
    if (!paused && !game.endSeq && !endingOpen && !mapView.open && !tutCard.open && !pause.open && !findCard.open && !placeMenu.open) { // S-123: + the first-find card; S-114b: + the place ring; S-104b: + the finish card; S-24: the world holds still under the sequence and the card (D-191: and the map)
      if (game.hitstop > 0) game.hitstop -= dt; // S-4: a yield-cell break (or a cache, D-048) freezes the sim for a few frames
      else { renderer.revealed(game.update(dt, intent)); placeWant = null; placeMenu.tick(dt); }
      if (game.tutorial && tutorialStep(game)) { closePanel(); tutCard.show(); } // S-104b: once, as lesson 6 ends
      log.tick(game, dt); // before updateHud clears the events
      haulTick(game); updateHud(); askTick(game, dt, $('hint'));
      if (!panelOpen && !paused) hail.step(game, dt, log.log); // after the frame's own toasts; never over the Matrix (S-123)
      saveTimer += dt;
      if (saveTimer > 10) { saveTimer = 0; persist(); }
    } else {
      quality.reset(); // S-41: paused frames never count
      audio.beam(false); game.beam.charge = 0; // S-14: pausing drops a Pulse charge unfired
    }
    renderer.draw(dt, input);
    beamNote.update(game, dt, !game.tutorial && !paused && !panelOpen && !endingOpen && !game.endSeq && !mapView.open && !pause.open && !findCard.open && !placeMenu.open && !tutCard.open); // D-483
    mapView.draw(); // D-191
    // S-41 (D-109): the real (unclamped) gap between played frames, which includes the browser's canvas raster
    if (!paused && !game.endSeq && !endingOpen && !mapView.open && !pause.open && !findCard.open && !placeMenu.open && (noteFrame(now, gap), quality.sample(gap))) renderer.setQuality(quality.level); // S-96b: + Feedback's frame median
  }
  // S-44: the music bed follows the world (silent under the Ending sequence / card); on the title the calm Hearth bed plays (S-114a).
  const boss = updateBossBar(game, paused || panelOpen || endingOpen || !!game.endSeq || mapView.open || pause.open || findCard.open); // S-103c1: banner + boss music, one rule
  music.update(dt, game && !game.demo && !paused ? { ring: game.ringNow, mode: game.mode, wake: !!game.wake, ending: endingOpen || !!game.endSeq, rumble: burrowerRumble(game), boss: boss ? boss.ring : null, heart: triadBare(game), wander: wanderHum(game) } : TITLE_MUSIC);
  tickToast(dt);
  requestAnimationFrame(frame);
}

addEventListener('visibilitychange', () => { quality.reset(); if (document.hidden) { persist(); audio.beam(false); } });
addEventListener('pagehide', persist); addEventListener('pageshow', () => { if (slots.taken()) persist(); }); // back from the page cache, where no `storage` event comes (D-534)

// Render a live world behind the title screen so it isn't a blank page.
game = new Game({ seed: 1337, mode: 'drift', save: null, settings, audio: new Proxy({}, { get: () => () => {} }) }); // silent
game.demo = true; // background world for the title screen — never saved
renderer.attach(game);
showTitle(); link.start(slots.read()); // S-110a: an ended save + a link → the New Cycle card
requestAnimationFrame(frame);
requestAnimationFrame(() => requestAnimationFrame(registerOffline)); // S-38: after the first frame is drawn

const dev = createDev({ game: () => game, persist, modeChanged() {
  $('integrity-row').classList.toggle('hidden', game.mode !== 'surge');
  if (panelOpen) renderPanel();
} });
window.__lumen = { get game() { return game; }, renderer, input, settings, audio, music, dev, quality, mapView, hudCard, findCard }; // S-83: hudCard // debug handle for tests + bots
