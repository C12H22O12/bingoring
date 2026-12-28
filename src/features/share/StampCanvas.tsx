import { useEffect, useRef } from 'react';
import type { Plan } from '../../domain/plan';
import { t } from '../../locales';
import { cardModel } from './cardModel';
import { drawStamp, loadCardFonts } from './drawCard';

const SIZE = 112;

/** The visit stamp inside the app, in the team's accent colour. */
export function StampCanvas({ plan, press }: { plan: Plan; press?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const model = cardModel(plan);
  const key = `${plan.stadiumId}${plan.visitDate}${plan.team}`;
  useEffect(() => {
    let live = true;
    void loadCardFonts(model).finally(() => {
      const canvas = ref.current;
      if (!live || !canvas) return;
      const scale = Math.min(3, devicePixelRatio * 1.5);
      canvas.width = canvas.height = SIZE * scale;
      const ctx = canvas.getContext('2d')!;
      ctx.scale(scale, scale);
      ctx.translate(SIZE / 2, SIZE / 2);
      drawStamp(ctx, model, SIZE - 2, getComputedStyle(canvas).color);
    });
    return () => {
      live = false;
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return <canvas ref={ref} role="img" aria-label={t('stamp.label', { stadium: model.stadium, date: model.date })} className={`size-28 flex-none -rotate-8 text-point-ui ${press ? 'stamp-press' : ''}`} />;
}
