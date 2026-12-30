import { useEffect, useRef, useState, type ComponentProps } from 'react';
import type { ShareSettings } from '../../domain/plan';
import { CARD_WIDTH, cardHeight, drawCard, loadCardFonts, readPalette, type CardModel } from './drawCard';

type Props = { model: CardModel; settings: ShareSettings; photo: ImageBitmap | null } & ComponentProps<'canvas'>;

export function CardCanvas({ model, settings, photo, ...rest }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const height = cardHeight(settings.ratio);
  const [ready, setReady] = useState(false);
  const [redrawn, setRedrawn] = useState(false);
  const words = `${model.title}${model.stadium}${model.myName}${model.opponent}`;
  useEffect(() => {
    let live = true;
    void loadCardFonts(model).finally(() => live && setReady(true));
    return () => {
      live = false;
    };
    // Fonts depend on the words only.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [words]);
  useEffect(() => {
    const canvas = ref.current!;
    const scale = Math.min(3, devicePixelRatio * 1.2);
    canvas.width = CARD_WIDTH * scale;
    canvas.height = height * scale;
    try {
      const ctx = canvas.getContext('2d')!;
      ctx.scale(scale, scale);
      drawCard(ctx, model, settings, photo, readPalette(model.team));
    } catch (error) {
      console.error(error); // an effect that throws would take the whole screen down
      setRedrawn(true); // one more try, like the file
    }
  }, [model, settings, photo, height, ready, redrawn]);
  return <canvas ref={ref} style={{ aspectRatio: `${CARD_WIDTH} / ${height}` }} {...rest} className={`block w-full ${rest.className ?? ''}`} />;
}

/** The file people save: 1080 x 1350 or 1080 x 1920. */
export async function renderCard(model: CardModel, settings: ShareSettings, photo: ImageBitmap | null, name: string): Promise<File> {
  await loadCardFonts(model);
  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH * 3;
  canvas.height = cardHeight(settings.ratio) * 3;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(3, 3);
  drawCard(ctx, model, settings, photo, readPalette(model.team));
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Encoding failed');
  return new File([blob], name, { type: 'image/png' });
}
