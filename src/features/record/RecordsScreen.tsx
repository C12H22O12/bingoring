import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { findStadium } from '../../app/content';
import { primaryButton } from '../../components/buttons';
import { EmptyState } from '../../components/EmptyState';
import { Icon } from '../../components/Icon';
import { ResultCircle } from '../../components/ResultCircle';
import { Screen } from '../../components/Screen';
import { TabBar } from '../../components/TabBar';
import { TabHeader } from '../../components/TopBar';
import { fullDate } from '../../domain/dates';
import { isHomeGame, opponent, outcomeOf, progress, scores, type Plan } from '../../domain/plan';
import { formatRate } from '../../domain/results';
import { TEAM_SHORT } from '../../domain/teams';
import { t } from '../../locales';
import { useTeam } from '../../platform/settings';
import { rateOf, tally, useRecords } from './useRecords';

export function RecordsScreen() {
  const records = useRecords();
  const team = useTeam();
  const year = records[0]?.visitDate.slice(0, 4);
  const season = records.filter((plan) => plan.visitDate.startsWith(year));
  const rate = rateOf(season);
  const cancelled = season.filter((plan) => plan.result === 'cancelled').length;
  // A rained-out trip still counts as a trip, but not as a ballpark visited.
  const visited = new Set(season.filter((plan) => plan.result !== 'cancelled').map((plan) => plan.stadiumId)).size;
  return (
    <Screen
      title={t('tab.records')}
      footer={<TabBar />}
      header={
        <>
          <TabHeader title={t('tab.records')} />
          <section className="band flex flex-none items-center justify-between gap-3 px-5 pb-4">
            {records.length === 0 ? (
              <div><p className="text-section font-bold">{t('records.none')}</p><p className="text-caption">{t('records.noneBody')}</p></div>
            ) : (
              <>
                <p className="text-section font-bold">{t('records.season', { year })} <span className="num text-title">{visited}/9</span> {t('records.stadiums')}</p>
                <Link to="/records/stats" className="inline-flex min-h-11 items-center text-caption font-medium">{t('records.all')}<Icon name="next" className="size-5" /></Link>
              </>
            )}
          </section>
        </>
      }
    >
      {records.length === 0 ? (
        <EmptyState title={t('records.empty')} body={t('records.emptyBody')} action={<Link to="/" className={primaryButton}>{t('records.emptyAction')}</Link>} />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2 px-5 pt-4">
            <Stat label={t('records.rate')} value={formatRate(rate.rate)} sub={rate.decided ? tally(rate) : t(team ? 'tally.none' : 'tally.noTeam')} />
            <Stat label={t('records.trips')} value={season.length} sub={cancelled ? t('records.cancelledSub', { n: cancelled }) : t('records.season', { year })} />
            <Stat label={t('records.missions')} value={season.reduce((sum, plan) => sum + progress(plan).done, 0)} sub={t('records.missionsSub', { n: season.length })} />
          </div>
          <h2 className="px-5 pt-6 pb-1 text-title font-bold">{t('records.recent')}</h2>
          <ul className="px-5">{records.map((plan) => <RecordRow key={plan.id} plan={plan} />)}</ul>
          <p className="px-5 py-5 text-caption text-ink-muted">{t('records.onDevice')}</p>
        </>
      )}
    </Screen>
  );
}

export const Stat = ({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) => (
  <div className="grid content-start gap-1 rounded-12 bg-fill-subtle px-3 py-4">
    <span className="text-caption leading-tight font-medium text-ink-muted">{label}</span>
    <strong className="num text-stat">{value}</strong>
    {sub && <span className="text-caption leading-tight text-ink-muted">{sub}</span>}
  </div>
);

function RecordRow({ plan }: { plan: Plan }) {
  const score = scores(plan);
  const outcome = outcomeOf(plan);
  return (
    <li className="border-b border-line">
      <Link to={`/records/${plan.id}`} className="flex min-h-18 items-center gap-3 py-3">
        <ResultCircle outcome={outcome} />
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{t(isHomeGame(plan) ? 'record.homeTitle' : 'record.awayTitle', { place: findStadium(plan.stadiumId)!.shortName })}</span>
          <span className="num block text-ink-muted">{fullDate(plan.visitDate)} · vs {TEAM_SHORT[opponent(plan)]}</span>
        </span>
        {score && <span className={`num text-title-lg font-bold ${outcome === 'win' ? 'text-point-text' : ''}`}>{score.mine}:{score.theirs}</span>}
      </Link>
    </li>
  );
}
