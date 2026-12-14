// S-106b2 (D-432): a Scanner ore ping on the minimap / big map is the ore's own glyph at ping size (the pickup's path,
// render.js, scaled by ORE_PING_SCALE) instead of a square, so the five ores read by shape as well as colour (Shard / Prism
// are ΔE 18 under deuteranopia as squares). Cache and Anomaly pings stay squares (white / bigger). The legend's Ping row
// draws the same function, so the map and its key can't drift apart.
import { RESOURCE } from './config.js';
import { waves, pentagon } from './terrain.js';

export const ORE_PING_SCALE = 0.45; // the pickup is ~10 px tall → a ~4.5 px ping

/** The ore kind a ping colour belongs to (the legend gets colours only), or undefined. */
export const PING_KIND = Object.fromEntries(Object.entries(RESOURCE).map(([k, r]) => [r.color, k]));

/** Draws ore `kind`'s ping centred on (x, y) in colour `col`, `s` × the pickup's size (one path, one fill or stroke). */
export function orePing(m, x, y, kind, col, s = ORE_PING_SCALE) {
  m.fillStyle = col;
  if (kind === 'tide') { m.strokeStyle = col; m.lineWidth = Math.max(1, 1.6 * s); waves(m, x, y, 4.5 * s, 2 * s, 2 * s); m.stroke(); return; }
  if (kind === 'calx') { pentagon(m, x, y, 4.5 * s); m.fill(); return; }
  m.beginPath();
  if (kind === 'shard') { m.moveTo(x, y - 5 * s); m.lineTo(x + 3 * s, y); m.lineTo(x, y + 5 * s); m.lineTo(x - 3 * s, y); }
  else if (kind === 'lumen') m.arc(x, y, 3.5 * s, 0, Math.PI * 2);
  else { m.moveTo(x, y - 5 * s); m.lineTo(x + 4.5 * s, y + 3 * s); m.lineTo(x - 4.5 * s, y + 3 * s); } // prism
  m.closePath(); m.fill();
}
