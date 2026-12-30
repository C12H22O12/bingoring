import { STADIUM_ART } from '../../components/art/stadiumLines';
import type { ShareSettings } from '../../domain/plan';
import type { Outcome } from '../../domain/results';
import type { StadiumId } from '../../domain/stadiums';
import { t } from '../../locales';
import { JAMSIL_LETTERS, JAMSIL_WALL } from './panelArt';

/* One renderer for the preview and the saved file, so they cannot differ. */

export const CARD_WIDTH = 360;
export const cardHeight = (ratio: ShareSettings['ratio']) => (ratio === '9:16' ? 640 : 450);

export type CardModel = {
  team: string; // data-team value
  stadiumId: StadiumId;
  stadium: string;
  city: string; // latin, on the stamp
  title: string;
  date: string; // 09.10
  longDate: string; // 2026.09.10 and the weekday
  time: string | null;
  myName: string;
  opponent: string;
  score: { mine: number; theirs: number } | null;
  cancelled: boolean;
  outcome: Outcome;
  isHome: boolean;
  cells: ('done' | 'missed')[];
};

const COLORS = ['card-bg', 'card-fg', 'card-fg-small', 'my-score', 'opp-score', 'result-bg', 'result-fg', 'grid'] as const;
const SHARED = ['panel', 'ink', 'line', 'pinstripe', 'watermark', 'record-draw-bg'] as const;
type Palette = Record<(typeof COLORS)[number] | (typeof SHARED)[number], string>;

/** Reads the colours of a team from the stylesheet. */
export function readPalette(team: string): Palette {
  const probe = document.createElement('i');
  probe.dataset.team = team;
  document.body.append(probe);
  const style = getComputedStyle(probe);
  const read = (name: string) => style.getPropertyValue(name).trim();
  const palette = Object.fromEntries([...COLORS.map((c) => [c, read(`--t-${c}`)]), ...SHARED.map((c) => [c, read(`--${c}`)])]);
  probe.remove();
  return palette as Palette;
}

const BODY = '"Pretendard Variable", Pretendard, sans-serif';
const NUM = '"Barlow Condensed", "Pretendard Variable", sans-serif';

/** Canvas does not wait for web fonts by itself. Never rejects: a font that fails is drawn with the system one. */
export const loadCardFonts = (model: CardModel) => {
  const text = [model.title, model.stadium, model.myName, model.opponent, model.longDate, model.city, ...Object.values(RESULT_LABEL), t('card.cancelled'), 'vsBINGORING·'].join('');
  const loads = [500, 700, 800].map((w) => document.fonts.load(`${w} 20px ${BODY}`, text)).concat(document.fonts.load(`500 20px ${NUM}`, '0123456789:.'));
  // One failed subset settles its load early, so wait for the rest too.
  return Promise.allSettled(loads).then(() => document.fonts.ready);
};

type Ctx = CanvasRenderingContext2D;
type TextStyle = { font: string; color: string; align?: CanvasTextAlign; spacing?: number };

function write(ctx: Ctx, text: string, x: number, y: number, { font, color, align = 'left', spacing = 0 }: TextStyle) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(text, x, y);
  return ctx.measureText(text).width;
}

const RESULT_LABEL: Partial<Record<Outcome, string>> = { win: t('card.win'), loss: t('card.loss'), draw: t('card.draw') };

const LAYOUT = {
  '4:5': { pad: 24, top: 43, score: 92, scoreY: 146, scoreGap: 10, name: 20, nameY: 182, circle: 32, stamp: 118, stampAt: { x: 278, y: 190 }, tilt: -6, panel: 176, inset: 20 },
  '9:16': { pad: 34, top: 55, score: 136, scoreY: 260, scoreGap: 12, name: 24, nameY: 310, circle: 38, stamp: 140, stampAt: { x: 274, y: 376 }, tilt: -7, panel: 168, inset: 22 },
} as const;

export const stampSpot = ({ ratio, stampAt }: ShareSettings) => ({ ...(stampAt ?? LAYOUT[ratio].stampAt), radius: LAYOUT[ratio].stamp / 2 });

export function drawCard(ctx: Ctx, model: CardModel, settings: ShareSettings, photo: ImageBitmap | null, colors: Palette) {
  const L = LAYOUT[settings.ratio];
  const W = CARD_WIDTH;
  const H = cardHeight(settings.ratio);
  const story = settings.ratio === '9:16';
  const fg = photo ? '#ffffff' : colors['card-fg'];
  const small = photo ? '#ffffff' : colors['card-fg-small'];
  ctx.textBaseline = 'alphabetic';
  ctx.lineCap = ctx.lineJoin = 'round';

  // Background
  ctx.fillStyle = colors['card-bg'];
  ctx.fillRect(0, 0, W, H);
  if (photo) drawPhoto(ctx, photo, settings, W, H);
  else drawUniform(ctx, model.team, colors, W, H);

  // Top line
  write(ctx, model.title, 28, L.top, { font: `500 ${story ? 18 : 17}px ${BODY}`, color: small });
  write(ctx, story ? model.longDate : model.date, W - 28, L.top, { font: `500 ${story ? 21 : 20}px ${NUM}`, color: small, align: 'right' });
  if (story) write(ctx, [model.stadium, model.time].filter(Boolean).join(' · '), 28, 133, { font: `500 18px ${NUM}`, color: small });

  // Score, or the match when there is none
  if (model.score) {
    const font = `500 ${L.score}px ${NUM}`;
    let x = 28 + write(ctx, String(model.score.mine), 28, L.scoreY, { font, color: photo ? '#ffffff' : colors['my-score'] }) + L.scoreGap;
    ctx.globalAlpha = 0.35;
    x += write(ctx, ':', x, L.scoreY, { font, color: fg }) + L.scoreGap;
    ctx.globalAlpha = 1;
    write(ctx, String(model.score.theirs), x, L.scoreY, { font, color: photo ? '#d9d7d2' : colors['opp-score'] });
  } else {
    write(ctx, model.cancelled ? t('card.cancelled') : model.stadium, 28, L.scoreY - L.score * 0.18, { font: `700 ${story ? 44 : 34}px ${BODY}`, color: fg });
  }
  const baseline = L.nameY + L.name * 0.36;
  let x = 28 + write(ctx, model.myName, 28, baseline, { font: `700 ${L.name}px ${BODY}`, color: small }) + 10;
  const label = model.score && RESULT_LABEL[model.outcome];
  if (label) {
    const r = L.circle / 2;
    ctx.fillStyle = colors['result-bg'];
    ctx.beginPath();
    ctx.arc(x + r, L.nameY, r, 0, Math.PI * 2);
    ctx.fill();
    write(ctx, label, x + r, L.nameY + r * 0.38, { font: `700 ${story ? 20 : 17}px ${BODY}`, color: colors['result-fg'], align: 'center' });
    x += L.circle + 10;
  }
  write(ctx, `vs ${model.opponent}`, x, baseline, { font: `500 ${L.name}px ${BODY}`, color: small });

  drawPanel(ctx, model, settings, colors, H - 8 - L.panel, L.panel, L.inset);

  if (settings.stamp) {
    const spot = stampSpot(settings);
    ctx.save();
    ctx.translate(spot.x, spot.y);
    ctx.rotate((L.tilt * Math.PI) / 180);
    drawStamp(ctx, model, L.stamp, fg);
    ctx.restore();
  }
}

function drawPhoto(ctx: Ctx, photo: ImageBitmap, { zoom, photoX, photoY, dim }: ShareSettings, W: number, H: number) {
  const scale = Math.max(W / photo.width, H / photo.height) * zoom;
  const w = photo.width * scale;
  const h = photo.height * scale;
  ctx.drawImage(photo, ((W - w) * photoX) / 100, ((H - h) * photoY) / 100, w, h);
  if (dim) {
    ctx.fillStyle = 'rgb(0 0 0 / 0.34)';
    ctx.fillRect(0, 0, W, H);
  }
}

function drawUniform(ctx: Ctx, team: string, colors: Palette, W: number, H: number) {
  if (team === 'lg') {
    ctx.fillStyle = colors.pinstripe;
    for (let x = 14; x < W; x += 16) ctx.fillRect(x, 0, 2, H);
  }
  if (team === 'lotte') {
    ctx.strokeStyle = 'rgb(255 255 255 / 0.12)';
    ctx.lineCap = 'butt';
    ctx.lineWidth = 22;
    for (const x of [386, 437]) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x - H, H);
      ctx.stroke();
    }
    ctx.lineCap = 'round';
  }
  if (team === 'lg' || team === 'none' || team === 'ink') {
    ctx.strokeStyle = colors.line;
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, W, H);
  }
}

function drawPanel(ctx: Ctx, model: CardModel, settings: ShareSettings, colors: Palette, y: number, height: number, inset: number) {
  ctx.save();
  ctx.translate(8, y);
  ctx.fillStyle = colors.panel;
  ctx.beginPath();
  ctx.roundRect(0, 0, 344, height, 12);
  ctx.fill();
  ctx.clip();
  if (['none', 'lg', 'ink'].includes(model.team)) {
    ctx.strokeStyle = colors.line;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (settings.art) {
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = colors.grid;
    if (model.stadiumId === 'jamsil') {
      for (const { d, w } of JAMSIL_WALL) {
        ctx.lineWidth = w;
        ctx.stroke(new Path2D(d));
      }
      for (const { text, x, y: ly, size } of JAMSIL_LETTERS) {
        ctx.save();
        ctx.translate(x, ly);
        ctx.transform(1, Math.tan((-8 * Math.PI) / 180), 0, 1, 0, 0);
        write(ctx, text, 0, size * 0.36, { font: `700 ${size}px ${BODY}`, color: colors.grid, align: 'center' });
        ctx.restore();
      }
    } else {
      ctx.save();
      ctx.translate(146, (height - 118) / 2);
      ctx.scale(2.95, 2.95);
      ctx.lineWidth = 0.8;
      for (const d of STADIUM_ART[model.stadiumId]) ctx.stroke(new Path2D(d));
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  model.cells.forEach((cell, i) => {
    const x = inset + (i % 3) * 39;
    const cy = inset + Math.floor(i / 3) * 39;
    ctx.beginPath();
    ctx.fillStyle = cell === 'done' ? colors.grid : colors.panel;
    if (cell === 'done') ctx.roundRect(x, cy, 34, 34, 5);
    else ctx.roundRect(x + 1, cy + 1, 32, 32, 4);
    ctx.fill();
    if (cell !== 'done') {
      ctx.strokeStyle = colors['record-draw-bg'];
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  });
  write(ctx, 'BINGORING', inset, height - 16, { font: `500 14px ${BODY}`, color: colors.watermark, spacing: 2.2 });
  ctx.restore();
}

export type StampModel = Pick<CardModel, 'stadiumId' | 'stadium' | 'city' | 'date' | 'isHome'>;

/** Centred on the origin. */
export function drawStamp(ctx: Ctx, model: StampModel, size: number, color: string) {
  ctx.save();
  ctx.scale(size / 84, size / 84);
  ctx.strokeStyle = ctx.fillStyle = color;
  for (const [r, w] of [[40.5, 3], [33.8, 1.8]]) {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const x of [-36.4, 36.4]) {
    ctx.save();
    ctx.translate(x, 0);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-1.8, -1.8, 3.6, 3.6);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(-25.6, -16);
  ctx.scale(0.8, 0.8);
  ctx.lineWidth = 2.4;
  for (const d of STADIUM_ART[model.stadiumId]) ctx.stroke(new Path2D(d));
  ctx.restore();
  arcText(ctx, model.isHome ? 'OUR HOME' : model.city, 27.2, 0.6, 8.6, color, false);
  arcText(ctx, `BINGORING · ${model.date}`, 37.2, 1.3, 4.6, color, true);
  write(ctx, model.stadium, 0, 25.2, { font: `800 ${model.stadium.length > 6 ? 6 : 7}px ${BODY}`, color, align: 'center' });
  ctx.restore();
}

function arcText(ctx: Ctx, text: string, radius: number, spacing: number, size: number, color: string, below: boolean) {
  const chars = [...text];
  ctx.font = `800 ${size}px ${BODY}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  const widths = chars.map((c) => (((ctx.measureText(c).width + spacing) / radius) * 180) / Math.PI);
  let angle = -widths.reduce((a, b) => a + b, 0) / 2;
  chars.forEach((char, i) => {
    const mid = angle + widths[i] / 2;
    angle += widths[i];
    ctx.save();
    ctx.rotate(((below ? -mid : mid) * Math.PI) / 180);
    write(ctx, char, 0, (below ? radius : -radius) + size * 0.36, { font: `800 ${size}px ${BODY}`, color, align: 'center' });
    ctx.restore();
  });
}
