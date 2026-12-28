import { Link, useSearchParams } from 'react-router';
import { findStadium } from '../../app/content';
import { BingoBoard } from '../../components/BingoBoard';
import { primaryButton } from '../../components/buttons';
import { Icon, type IconName } from '../../components/Icon';
import { NotFound } from '../../components/NotFound';
import { BottomBar, Screen } from '../../components/Screen';
import { Tabs } from '../../components/Tabs';
import { TopBar } from '../../components/TopBar';
import { useSheet } from '../../components/useSheet';
import { isRecord, liveSupplies, progress, type Plan } from '../../domain/plan';
import { t } from '../../locales';
import { usePlans } from '../../platform/store';
import { CellSheet } from './CellSheet';
import { HistorySheet } from './HistorySheet';
import { matchName, PlanBand } from './PlanBand';
import { SupplyList } from './SupplyList';
import { usePlanParam } from './usePlanParam';

export function PlanScreen() {
  const plan = usePlanParam();
  const [params, setParams] = useSearchParams();
  if (!plan) return <NotFound />;
  const tab = params.get('tab') === 'supplies' ? 'supplies' : 'board';
  const supplies = liveSupplies(plan);
  return (
    <Screen
      title={matchName(plan)}
      header={
        <>
          <TopBar
            band
            title={t('plan.title')}
            backTo={isRecord(plan) ? `/records/${plan.id}` : '/plans'}
            right={<span className="flex items-center gap-1 pr-3 text-caption"><Icon name="check" className="size-4" />{t('plan.saved')}</span>}
          />
          <PlanBand plan={plan} />
          <Tabs
            value={tab}
            onChange={(value) => setParams(value === 'supplies' ? { tab: value } : {}, { replace: true })}
            items={[
              { value: 'board', label: <>{t('plan.board')} <span className="num">{progress(plan).filled}/9</span></> },
              { value: 'supplies', label: <>{t('plan.supplies')} <span className="num">{supplies.filter((s) => s.checked).length}/{supplies.length}</span></> },
            ]}
          />
        </>
      }
      footer={<BottomBar><Link to={`/plans/${plan.id}/check`} className={primaryButton}>{t('plan.check')}</Link></BottomBar>}
    >
      {tab === 'board' ? <BoardTab plan={plan} /> : <SupplyList plan={plan} />}
    </Screen>
  );
}

function BoardTab({ plan }: { plan: Plan }) {
  const { sheet, open, close } = useSheet();
  const history = usePlans()
    .filter((other) => other.stadiumId === plan.stadiumId && other.id !== plan.id && isRecord(other))
    .sort((a, b) => b.visitDate.localeCompare(a.visitDate));
  const place = findStadium(plan.stadiumId)!.shortName;
  return (
    <>
      {history.length > 0 && (
        <button type="button" onClick={() => open('history')} className="border-b border-line text-left">
          <MenuRow icon="history" title={t('plan.history', { place })} body={t('plan.historyBody')} value={t('plans.count', { n: history.length })} />
        </button>
      )}
      <div className="px-5 py-5"><BingoBoard mode="plan" cells={plan.cells} onPress={(position) => open(`cell:${position}`)} /></div>
      <Link to={`/plans/${plan.id}/route`} className="border-y border-line"><MenuRow icon="route" title={t('plan.route')} body={t('plan.routeBody')} /></Link>
      {sheet === 'history' && <HistorySheet plan={plan} history={history} place={place} onClose={close} />}
      {sheet?.startsWith('cell:') && <CellSheet plan={plan} position={Number(sheet.slice(5))} onClose={close} />}
    </>
  );
}

export const MenuRow = ({ icon, title, body, value }: { icon: IconName; title: string; body?: string; value?: string }) => (
  <span className="flex min-h-16 items-center gap-3 px-5 py-3">
    <span className="grid size-11 flex-none place-items-center rounded-12 bg-fill-subtle text-point-ui"><Icon name={icon} /></span>
    <span className="min-w-0 flex-1">
      <span className="block font-medium">{title}</span>
      {body && <span className="block text-caption text-ink-muted">{body}</span>}
    </span>
    {value && <span className="text-caption text-ink-muted">{value}</span>}
    <Icon name="next" className="size-6 text-ink-muted" />
  </span>
);
