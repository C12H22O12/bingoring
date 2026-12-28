import { useMemo, useRef, type PointerEvent, type ReactNode } from 'react';
import { textButton } from '../../components/buttons';
import { Icon } from '../../components/Icon';
import { NotFound } from '../../components/NotFound';
import { PhotoInput } from '../../components/PhotoInput';
import { Screen } from '../../components/Screen';
import { Segments } from '../../components/Segments';
import { Switch } from '../../components/Switch';
import { TopBar } from '../../components/TopBar';
import type { Plan, ShareSettings } from '../../domain/plan';
import { t } from '../../locales';
import { updatePlan, usePhotos } from '../../platform/store';
import { usePlanParam } from '../plan/usePlanParam';
import { CardCanvas } from './CardCanvas';
import { cardModel } from './cardModel';
import { CARD_WIDTH, cardHeight, stampSpot } from './drawCard';
import { usePhotoBitmap } from './usePhotoBitmap';

export function DecorateScreen() {
  const plan = usePlanParam();
  return plan ? <Decorate plan={plan} /> : <NotFound />;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function Decorate({ plan }: { plan: Plan }) {
  const { share } = plan;
  const model = useMemo(() => cardModel(plan), [plan]);
  const photos = usePhotos(plan.id);
  const photo = usePhotoBitmap(photos.find((item) => item.id === share.photoId)?.url);
  const drag = useRef<{ what: 'stamp' | 'photo'; x: number; y: number; from: { x: number; y: number } } | null>(null);
  const change = (edit: Partial<ShareSettings>) => updatePlan(plan.id, (p) => ({ ...p, share: { ...p.share, ...edit } }));

  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const k = CARD_WIDTH / box.width;
    return { x: (event.clientX - box.left) * k, y: (event.clientY - box.top) * k };
  };
  const start = (event: PointerEvent<HTMLCanvasElement>) => {
    const at = point(event);
    const spot = stampSpot(share);
    const onStamp = share.stamp && Math.hypot(at.x - spot.x, at.y - spot.y) < spot.radius;
    if (!onStamp && !photo) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = onStamp ? { what: 'stamp', ...at, from: spot } : { what: 'photo', ...at, from: { x: share.photoX, y: share.photoY } };
  };
  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current) return;
    const at = point(event);
    const { what, from } = drag.current;
    const dx = at.x - drag.current.x;
    const dy = at.y - drag.current.y;
    const H = cardHeight(share.ratio);
    if (what === 'stamp') {
      change({ stampAt: { x: clamp(from.x + dx, 0, CARD_WIDTH), y: clamp(from.y + dy, 0, H) } });
    } else if (photo) {
      const scale = Math.max(CARD_WIDTH / photo.width, H / photo.height) * share.zoom;
      const slack = { x: CARD_WIDTH - photo.width * scale, y: H - photo.height * scale }; // zero or negative
      change({
        photoX: slack.x > -1 ? 50 : clamp(from.x + (dx / slack.x) * 100, 0, 100),
        photoY: slack.y > -1 ? 50 : clamp(from.y + (dy / slack.y) * 100, 0, 100),
      });
    }
  };
  const end = () => {
    drag.current = null;
  };
  const zoom = (by: number) => change({ zoom: clamp(Math.round((share.zoom + by) * 10) / 10, 1, 3) });

  return (
    <Screen title={t('decorate.title')} className="overflow-hidden bg-panel" header={<TopBar title={t('decorate.title')} backTo={`/records/${plan.id}/image`} className="bg-panel" />}>
      <div className="grid flex-none justify-items-center gap-2 px-5 pt-1 pb-3">
        <div className={`overflow-hidden rounded-16 shadow-float ${share.ratio === '4:5' ? 'w-[clamp(200px,30dvh,264px)]' : 'w-[clamp(140px,21dvh,186px)]'}`}>
          <CardCanvas
            model={model} settings={share} photo={photo} role="img" aria-label={t('share.preview', { title: model.title })}
            className="cursor-grab touch-none" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
          />
        </div>
        <p className="text-caption text-ink-muted">{t(photo ? 'decorate.hintPhoto' : 'decorate.hintStamp')}</p>
        <Segments value={share.ratio} options={['4:5', '9:16']} onChange={(ratio) => change({ ratio, stampAt: null })} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto rounded-t-16 bg-bg px-5 pt-5 pb-[max(env(safe-area-inset-bottom),24px)] shadow-sheet">
        <h2 className="text-title font-bold">{t('decorate.background')}</h2>
        <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pt-3 pb-4">
          <Choice label={t('decorate.teamColor')} on={!share.photoId} onPick={() => change({ photoId: null })}>
            <span data-team={plan.team ?? 'none'} className="block size-full rounded-12 border border-line bg-(--t-card-bg)" />
          </Choice>
          {photos.map((item, i) => (
            <Choice key={item.id} label={t('decorate.recordPhoto', { n: i + 1 })} on={share.photoId === item.id} onPick={() => change({ photoId: item.id, zoom: 1, photoX: 50, photoY: 50 })}>
              <img src={item.url} alt="" className="size-full object-cover" />
            </Choice>
          ))}
          <div className="w-17 flex-none text-center text-caption">
            <PhotoInput planId={plan.id} position={null} max={1} onAdded={(added) => change({ photoId: added.id, zoom: 1, photoX: 50, photoY: 50 })} className="grid size-17 cursor-pointer place-items-center rounded-12 bg-fill-subtle">
              <Icon name="plus" /><span className="sr-only">{t('decorate.album')}</span>
            </PhotoInput>
            <span aria-hidden="true" className="mt-1 block">{t('decorate.album')}</span>
          </div>
        </div>
        {photo && (
          <>
            <Row title={t('decorate.zoom')}>
              <button type="button" aria-label={t('decorate.zoomOut')} disabled={share.zoom <= 1} onClick={() => zoom(-0.2)} className="grid size-11 place-items-center rounded-12 bg-fill-subtle disabled:opacity-40"><Icon name="minus" /></button>
              <span className="num w-12 text-center" aria-live="polite">{t('decorate.times', { n: share.zoom.toFixed(1) })}</span>
              <button type="button" aria-label={t('decorate.zoomIn')} disabled={share.zoom >= 3} onClick={() => zoom(0.2)} className="grid size-11 place-items-center rounded-12 bg-fill-subtle disabled:opacity-40"><Icon name="plus" /></button>
              <button type="button" onClick={() => change({ photoX: 50, photoY: 50, zoom: 1 })} className={`${textButton} pl-2`}>{t('decorate.center')}</button>
            </Row>
            <Row title={t('decorate.dim')} body={t('decorate.dimBody')}><Switch label={t('decorate.dim')} checked={share.dim} onChange={(dim) => change({ dim })} /></Row>
          </>
        )}
        <Row title={t('decorate.stamp')}>
          {share.stamp && share.stampAt && <button type="button" onClick={() => change({ stampAt: null })} className={`${textButton} pr-2`}>{t('decorate.stampReset')}</button>}
          <Switch label={t('decorate.stamp')} checked={share.stamp} onChange={(on) => change({ stamp: on })} />
        </Row>
        <Row title={t('decorate.art')} body={t('decorate.artBody')}><Switch label={t('decorate.art')} checked={share.art} onChange={(art) => change({ art })} /></Row>
      </div>
    </Screen>
  );
}

const Choice = ({ label, on, onPick, children }: { label: string; on: boolean; onPick: () => void; children: ReactNode }) => (
  <button type="button" aria-pressed={on} onClick={onPick} className="group w-17 flex-none text-center text-caption whitespace-nowrap">
    <span className="block size-17 overflow-hidden rounded-12 group-aria-pressed:ring-2 group-aria-pressed:ring-ink group-aria-pressed:ring-offset-2">{children}</span>
    <span className="mt-1 block group-aria-pressed:font-bold">{label}</span>
  </button>
);

const Row = ({ title, body, children }: { title: string; body?: string; children: ReactNode }) => (
  <div className="flex min-h-17 items-center gap-2 border-t border-line">
    <div className="flex-1"><p className="font-medium">{title}</p>{body && <p className="text-caption text-ink-muted">{body}</p>}</div>
    {children}
  </div>
);
