import { Field, inputBox } from '../../components/Field';
import { NotFound } from '../../components/NotFound';
import { Screen } from '../../components/Screen';
import { SortableList } from '../../components/SortableList';
import { TopBar } from '../../components/TopBar';
import { toMinutes, toTime } from '../../domain/dates';
import { ENTRY_MINUTES, freeMinutes, reorderStops, visitStops } from '../../domain/plan';
import { t } from '../../locales';
import { updatePlan } from '../../platform/store';
import { usePlanParam } from './usePlanParam';

const duration = (minutes: number) =>
  [minutes >= 60 && t('route.hour', { n: Math.floor(minutes / 60) }), (minutes % 60 || minutes < 60) && t('route.minute', { n: minutes % 60 })].filter(Boolean).join(' ');

export function RouteScreen() {
  const plan = usePlanParam();
  if (!plan) return <NotFound />;
  const free = freeMinutes(plan);
  const stops = visitStops(plan);
  const number = 'num relative z-1 grid size-8 flex-none place-items-center rounded-full font-bold';
  return (
    <Screen title={t('route.title')} header={<TopBar band title={t('route.title')} backTo={`/plans/${plan.id}`} />} className="px-5 pt-5 pb-8">
      <div className="rounded-12 bg-fill px-4 py-4 text-on-fill">
        {free === null ? (
          <p className="font-medium">{t(plan.startTime ? 'route.needArrive' : 'route.needStart')}</p>
        ) : free < 0 ? (
          <p className="font-bold">{t('route.late')}</p>
        ) : (
          <div className="flex items-end justify-between gap-3">
            <div className="text-caption">
              <p>{t('route.free')}</p>
              <p className="num text-body">{t('route.freeDetail', { start: plan.startTime!, entry: toTime(toMinutes(plan.startTime!) - ENTRY_MINUTES) })}</p>
            </div>
            <strong className="num text-title-lg whitespace-nowrap">{duration(free)}</strong>
          </div>
        )}
      </div>
      {free !== null && <p className="mt-2 text-caption text-ink-muted">{t('route.freeHelp', { n: ENTRY_MINUTES })}</p>}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Field label={t('route.arrive')}>
          <input type="time" className={`${inputBox} num text-num font-bold`} value={plan.arriveTime ?? ''} onChange={(event) => updatePlan(plan.id, (p) => ({ ...p, arriveTime: event.target.value || null }))} />
        </Field>
        <Field label={t('route.start')}>
          <input type="time" className={`${inputBox} num text-num font-bold`} value={plan.startTime ?? ''} onChange={(event) => updatePlan(plan.id, (p) => ({ ...p, startTime: event.target.value || null }))} />
        </Field>
        <div className="col-span-2">
          <Field label={t('route.origin')}>
            <input className={inputBox} maxLength={60} placeholder={t('route.originPlaceholder')} value={plan.origin} onChange={(event) => updatePlan(plan.id, (p) => ({ ...p, origin: event.target.value }))} />
          </Field>
        </div>
      </div>
      <div className="mt-7 flex items-baseline justify-between">
        <h2 className="text-title font-bold">{t('route.order')}</h2>
        <p className="text-caption text-ink-muted">{t('route.orderBody')}</p>
      </div>
      {plan.origin && <p className="flex min-h-14 items-center border-b border-line pl-11 text-ink-muted">{plan.origin}</p>}
      <SortableList
        items={stops.map((stop) => ({ id: String(stop.position + 1), name: stop.title, position: stop.position }))}
        onReorder={(next) => updatePlan(plan.id, (p) => reorderStops(p, next.map((item) => item.position)))}
      >
        {(item, index) => (
          <span className="flex min-h-15 items-center gap-3 font-medium"><span className={`${number} bg-fill text-on-fill`}>{index + 1}</span>{item.name}</span>
        )}
      </SortableList>
    </Screen>
  );
}
