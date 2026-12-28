import { Link, Navigate } from 'react-router';
import { findStadium } from '../../app/content';
import { Icon } from '../../components/Icon';
import { Screen } from '../../components/Screen';
import { TabBar } from '../../components/TabBar';
import { iconButton } from '../../components/TopBar';
import { daysUntil, ddayLabel, monthDay, weekday } from '../../domain/dates';
import { isRecord, opponent, progress } from '../../domain/plan';
import { TEAM_SHORT } from '../../domain/teams';
import { t } from '../../locales';
import { hasOnboarded, useTeam } from '../../platform/settings';
import { usePlans } from '../../platform/store';
import { StadiumMap } from './StadiumMap';

const bandButton = 'inline-flex min-h-11 flex-none items-center gap-1 rounded-12 bg-bg px-4 text-caption font-bold text-ink';

export function HomeScreen() {
  if (!hasOnboarded()) return <Navigate to="/welcome" replace />;
  return (
    <Screen
      title={t('tab.home')}
      className="bg-panel"
      header={
        <>
          <header className="band flex flex-none items-center justify-between pr-2 pl-5 pt-[env(safe-area-inset-top)]">
            <h1 className="flex min-h-14 items-center text-title font-bold">{t('app.name')}</h1>
            <Link to="/my" aria-label={t('home.my')} className={iconButton}><Icon name="my" /></Link>
          </header>
          <NextTrip />
        </>
      }
      footer={<TabBar />}
    >
      <h2 className="px-5 pt-4 text-title font-bold">{t('home.map')}</h2>
      <StadiumMap />
    </Screen>
  );
}

function NextTrip() {
  const team = useTeam();
  const next = usePlans()
    .filter((plan) => !isRecord(plan))
    .sort((a, b) => a.visitDate.localeCompare(b.visitDate))[0];
  if (!next) {
    return (
      <section className="band flex flex-none items-center gap-3 px-5 pb-4">
        <div className="flex-1">
          <p className="text-title font-bold">{t(team ? 'home.noPlan' : 'home.pickTeam')}</p>
          <p className="text-caption font-medium">{t(team ? 'home.noPlanBody' : 'home.pickTeamBody')}</p>
        </div>
        {!team && <Link to="/my/team" className={`${bandButton} -mr-2 pr-2`}>{t('home.pickTeamAction')}<Icon name="next" className="size-5" /></Link>}
      </section>
    );
  }
  const isToday = daysUntil(next.visitDate) === 0;
  const { done, filled } = progress(next);
  return (
    <section className="band flex flex-none items-center gap-3 px-5 pb-4">
      <span className="num grid h-14 min-w-14 place-items-center rounded-12 bg-bg px-2 text-title-lg font-bold text-point-text">{ddayLabel(next.visitDate)}</span>
      <div className="min-w-0 flex-1">
        <p className="text-section font-bold">{t('plan.match', { stadium: findStadium(next.stadiumId)!.shortName, opponent: TEAM_SHORT[opponent(next)] })}</p>
        <p className="num text-body font-medium">
          {monthDay(next.visitDate)} ({weekday(next.visitDate)}) {next.startTime}
        </p>
        <p className="text-caption font-medium">{t('home.board')} <span className="num text-body">{isToday ? `${done}/${filled}` : `${filled}/9`}</span></p>
      </div>
      <Link to={isToday ? `/plans/${next.id}/check` : `/plans/${next.id}`} className={`${bandButton} pr-2`}>
        {t(isToday ? 'home.check' : 'home.plan')}<Icon name="next" className="size-5" />
      </Link>
    </section>
  );
}
