import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { findStadium } from '../../app/content';
import { BingoBoard } from '../../components/BingoBoard';
import { primaryButton, textButton } from '../../components/buttons';
import { NotFound } from '../../components/NotFound';
import { BottomBar, Screen } from '../../components/Screen';
import { Tabs } from '../../components/Tabs';
import { dismissToast, toast } from '../../components/Toast';
import { TopBar } from '../../components/TopBar';
import { useSheet } from '../../components/useSheet';
import { daysUntil, monthDay } from '../../domain/dates';
import { isRecord, liveSupplies, progress, toggleCell } from '../../domain/plan';
import { t } from '../../locales';
import { useHint } from '../../platform/settings';
import { updatePlan, usePhotos } from '../../platform/store';
import { StampCanvas } from '../share/StampCanvas';
import { NoteSheet } from './NoteSheet';
import { Progress } from './PlansScreen';
import { SupplyList } from './SupplyList';
import { usePlanParam } from './usePlanParam';

export function CheckScreen() {
  const plan = usePlanParam();
  const photos = usePhotos(plan?.id);
  const navigate = useNavigate();
  const { sheet, open, close } = useSheet();
  const [tab, setTab] = useState<'board' | 'supplies'>('board');
  const showHint = useHint('check');
  const stamp = useRef<HTMLElement>(null);
  const complete = plan ? progress(plan).complete : false;
  const wasComplete = useRef(complete);

  // The last check brings the stamp into view; opening a finished board does not scroll.
  useEffect(() => {
    if (complete && !wasComplete.current) stamp.current?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    wasComplete.current = complete;
  }, [complete]);

  if (!plan) return <NotFound />;
  const { done, filled } = progress(plan);
  const record = isRecord(plan);
  const supplies = liveSupplies(plan);
  const stadium = findStadium(plan.stadiumId)!;
  const firstPhotos = Object.fromEntries([...photos].reverse().filter((photo) => photo.position !== null).map((photo) => [photo.position, photo.url]));

  const press = (position: number) => {
    const cell = plan.cells[position];
    updatePlan(plan.id, (p) => toggleCell(p, position));
    // The last check gets the stamp instead; a message would cover it.
    if (cell.checkedAt || done + 1 === filled) dismissToast();
    else toast(t('check.checked', { title: cell.title! }), { label: t('check.addNote'), run: () => open(`note:${position}`) });
  };

  return (
    <Screen
      title={t('check.title')}
      header={
        <>
          <TopBar
            band
            title={t('check.title')}
            subtitle={`${stadium.name} · ${monthDay(plan.visitDate)}`}
            backTo={record ? `/records/${plan.id}` : '/plans'}
            right={<Link to={`/plans/${plan.id}`} className={`${textButton} px-3`}>{t('check.edit')}</Link>}
          />
          <section className="band flex-none px-5 pt-1 pb-5">
            <p className="flex items-baseline gap-1.5">
              <strong className="num text-[2.75rem] leading-none text-sub">{done}</strong>
              <span className="num text-title-lg opacity-80">/{filled}</span>
              <span className="pl-1 font-medium">{t('check.done')}</span>
            </p>
            <div className="mt-2 flex"><Progress onBand total={filled} value={done} /></div>
          </section>
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { value: 'board', label: t('plan.board') },
              { value: 'supplies', label: <>{t('plan.supplies')} <span className="num">{supplies.filter((s) => s.checked).length}/{supplies.length}</span></> },
            ]}
          />
        </>
      }
      footer={
        record ? (
          <BottomBar><Link to={`/records/${plan.id}`} className={primaryButton}>{t('check.toRecord')}</Link></BottomBar>
        ) : daysUntil(plan.visitDate) === 0 ? (
          <BottomBar>
            <button
              type="button"
              className={primaryButton}
              onClick={() => {
                updatePlan(plan.id, (p) => ({ ...p, finishedAt: new Date().toISOString() }));
                void navigate(`/records/${plan.id}`, { replace: true });
              }}
            >
              {t('check.finish')}
            </button>
          </BottomBar>
        ) : undefined
      }
    >
      {tab === 'board' ? (
        <div className="px-5 pt-5 pb-6">
          <BingoBoard mode="check" cells={plan.cells} photos={firstPhotos} onPress={press} onHold={(position) => open(`note:${position}`)} />
          {showHint && <p className="mt-3 text-caption text-ink-muted">{t('check.hint')}</p>}
          {complete && (
            <section ref={stamp} className="mt-5 flex items-center gap-4 rounded-16 bg-panel p-5">
              <StampCanvas plan={plan} press />
              <p className="flex-1 text-section font-bold">{t('check.complete')}</p>
            </section>
          )}
        </div>
      ) : (
        <SupplyList plan={plan} editable={false} />
      )}
      {sheet?.startsWith('note:') && <NoteSheet plan={plan} position={Number(sheet.slice(5))} photos={photos} onClose={close} />}
    </Screen>
  );
}
