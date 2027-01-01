import { Link, useNavigate } from 'react-router';
import { primaryButton, secondaryButton } from '../../components/buttons';
import { EmptyState } from '../../components/EmptyState';
import { Icon, type IconName } from '../../components/Icon';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { TabBar } from '../../components/TabBar';
import { toast } from '../../components/Toast';
import { iconButton, TabHeader } from '../../components/TopBar';
import { useSheet } from '../../components/useSheet';
import { daysUntil, ddayLabel, monthDay, weekday } from '../../domain/dates';
import { isRecord, nearestVisitDate, progress, type Plan } from '../../domain/plan';
import { t } from '../../locales';
import { deletePlan, usePlans } from '../../platform/store';
import { matchName } from './PlanBand';

export function PlansScreen() {
  const { sheet, open, close } = useSheet();
  const plans = usePlans().filter((plan) => !isRecord(plan)).sort((a, b) => a.visitDate.localeCompare(b.visitDate));
  const nearest = nearestVisitDate(plans);
  const chosen = plans.find((plan) => plan.id === sheet);
  return (
    <Screen title={t('tab.plans')} header={<TabHeader title={t('tab.plans')} />} footer={<TabBar />}>
      {plans.length === 0 ? (
        <EmptyState title={t('plans.empty')} body={t('plans.emptyBody')} action={<Link to="/" className={primaryButton}>{t('plans.emptyAction')}</Link>} />
      ) : (
        <>
          <div className="flex items-baseline justify-between px-5 pt-5">
            <h2 className="text-title font-bold">{t('plans.upcoming')}</h2>
            <span className="text-caption text-ink-muted">{t('plans.count', { n: plans.length })}</span>
          </div>
          <ul>{plans.map((plan) => <PlanRow key={plan.id} plan={plan} isNearest={plan.visitDate === nearest} onMenu={() => open(plan.id)} />)}</ul>
          <div className="p-5"><Link to="/" className={`${secondaryButton} w-full`}><Icon name="plus" />{t('plans.new')}</Link></div>
        </>
      )}
      {chosen && <PlanMenu plan={chosen} onClose={close} />}
    </Screen>
  );
}

function PlanRow({ plan, isNearest, onMenu }: { plan: Plan; isNearest: boolean; onMenu: () => void }) {
  const { filled, done } = progress(plan);
  const isToday = daysUntil(plan.visitDate) === 0;
  return (
    <li className="flex items-center border-b border-line pr-2">
      <Link to={isToday ? `/plans/${plan.id}/check` : `/plans/${plan.id}`} className="flex min-w-0 flex-1 items-center gap-3 py-4 pl-5">
        <span className={`num grid h-16 min-w-14 flex-none place-items-center rounded-12 px-2 text-title font-bold ${isNearest ? 'bg-mark text-on-mark' : 'bg-fill-subtle'}`}>{ddayLabel(plan.visitDate)}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{matchName(plan)}</span>
          <span className="num block text-ink-muted">{monthDay(plan.visitDate)} ({weekday(plan.visitDate)}) {plan.startTime}</span>
          <span className="mt-1 flex items-center gap-2">
            <Progress total={9} value={isToday ? done : filled} />
            <span className="num font-bold">{isToday ? `${done}/${filled}` : `${filled}/9`}</span>
          </span>
        </span>
      </Link>
      <button type="button" aria-label={t('plans.menu', { name: matchName(plan) })} className={iconButton} onClick={onMenu}><Icon name="more" /></button>
    </li>
  );
}

export const Progress = ({ total, value, onBand }: { total: number; value: number; onBand?: boolean }) => (
  <span aria-hidden="true" className="flex flex-1 gap-1">
    {Array.from({ length: total }, (_, i) => <i key={i} className={`h-1.5 flex-1 rounded-4 ${i < value ? (onBand ? 'bg-sub' : 'bg-bar') : onBand ? 'bg-current/28' : 'bg-fill-subtle'}`} />)}
  </span>
);

function PlanMenu({ plan, onClose }: { plan: Plan; onClose: () => void }) {
  const navigate = useNavigate();
  const go = (to: string) => void navigate(to, { replace: true });
  const rows: { icon: IconName; title: string; body?: string; run: () => void }[] = [
    { icon: 'edit', title: t('plans.edit'), run: () => go(`/plans/${plan.id}`) },
    { icon: 'copy', title: t('plans.copy'), body: t('plans.copyBody'), run: () => go(`/stadiums/${plan.stadiumId}?copy=${plan.id}`) },
    {
      icon: 'trash',
      title: t('plans.delete'),
      run: () => {
        onClose();
        toast(t('plans.deleted'), { label: t('common.undo'), run: deletePlan(plan.id) });
      },
    },
  ];
  return (
    <Sheet title={matchName(plan)} subtitle={`${monthDay(plan.visitDate)} (${weekday(plan.visitDate)})`} onClose={onClose}>
      {rows.map(({ icon, title, body, run }) => (
        <button key={title} type="button" onClick={run} className="flex min-h-17 w-full items-center gap-3 border-b border-line text-left">
          <span className="grid size-11 flex-none place-items-center rounded-12 bg-fill-subtle text-point-ui"><Icon name={icon} /></span>
          <span><span className="block font-medium">{title}</span>{body && <span className="block text-caption text-ink-muted">{body}</span>}</span>
        </button>
      ))}
    </Sheet>
  );
}
