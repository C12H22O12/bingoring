/** Jamsil's outer wall in perspective, drawn for a 344 x 176 panel. */
type Stroke = { d: string; w: number };

const x = (u: number) => 40 + 290 * u;
const top = (u: number) => 74 - 60 * u;
const bottom = (u: number) => 112 + 44 * u;
const band = (u: number) => top(u) + (bottom(u) - top(u)) * 0.32;
const lip = (u: number) => top(u) - (5 + 9 * u);
const across = (y: (u: number) => number, w: number): Stroke => ({ d: `M${x(0)} ${y(0)}L${x(1)} ${y(1)}`, w });

function wall(): Stroke[] {
  const strokes: Stroke[] = [];
  for (const [u, s] of [[0.06, 0.45], [0.36, 1]]) {
    const cx = x(u);
    const base = top(u);
    const mast = 16 * s + (1 - s) * 40;
    const w = 11 * s + 1;
    const h = 14 * s;
    strokes.push({ d: `M${cx - 3 * s} ${base}L${cx - 1.5 * s} ${mast}M${cx + 3 * s} ${base}L${cx + 1.5 * s} ${mast}`, w: 1.5 });
    strokes.push({ d: `M${cx - w} ${mast - h}H${cx + w}V${mast}H${cx - w}ZM${cx - w} ${mast - h / 2}H${cx + w}M${cx} ${mast - h}V${mast}`, w: 1.3 });
  }
  strokes.push(across(lip, 2.4), across(top, 2.4), across(band, 1.8));
  strokes.push({ d: `M${x(0) - 12} ${bottom(0) - 2}L${x(1) + 6} ${bottom(1) + 1}`, w: 2.4 });
  strokes.push({ d: `M${x(1)} ${lip(1)}V${bottom(1)}`, w: 2.4 }, { d: `M${x(0)} ${lip(0)}V${bottom(0)}`, w: 1.4 });
  for (const k of [0.62, 0.82]) strokes.push(across((u) => top(u) + (bottom(u) - top(u)) * k, 1.1));
  for (let i = 1; i < 16; i++) {
    const u = (i / 16) ** 1.4;
    strokes.push({ d: `M${x(u)} ${band(u)}V${bottom(u)}`, w: 1.4 }, { d: `M${x(u)} ${lip(u)}V${top(u)}`, w: 1.1 });
  }
  return strokes;
}

export const JAMSIL_WALL = wall();
export const JAMSIL_LETTERS = ([['야', 0.6], ['구', 0.76], ['장', 0.91]] as const).map(([text, u]) => ({
  text, x: x(u), y: (top(u) + band(u)) / 2, size: (band(u) - top(u)) * 0.8,
}));
