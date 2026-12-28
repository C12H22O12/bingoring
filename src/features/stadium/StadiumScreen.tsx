import { Link, useParams, useSearchParams } from 'react-router';
import { allFacts, findStadium, schedule } from '../../app/content';
import { Icon } from '../../components/Icon';
import { NotFound } from '../../components/NotFound';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import { useSheet } from '../../components/useSheet';
import { CATEGORIES } from '../../domain/content';
import { TEAM_SHORT } from '../../domain/teams';
import { t } from '../../locales';
import { useTeam } from '../../platform/settings';
import { usePlan, usePlans } from '../../platform/store';
import { Calendar } from './Calendar';
import { GameSheet } from './GameSheet';

export function StadiumScreen() {
  const stadium = findStadium(useParams().stadiumId);
  const team = useTeam();
  const plans = usePlans();
  const copyFrom = usePlan(useSearchParams()[0].get('copy') ?? undefined);
  const { sheet, open, close } = useSheet();
  if (!stadium) return <NotFound />;

  const games = schedule.filter((game) => game.stadiumId === stadium.id);
  const facts = allFacts.filter((fact) => fact.stadiumId === stadium.id);
  const categories = CATEGORIES.filter((category) => facts.some((fact) => fact.category === category));
  const date = sheet?.startsWith('game:') ? sheet.slice(5) : null;

  return (
    <Screen title={stadium.name} header={<TopBar band title={stadium.name} subtitle={stadium.city} backTo={copyFrom ? '/plans' : '/'} />}>
      <div className="flex flex-none items-center gap-3 bg-panel px-5 text-caption">
        <span className="flex-1 py-3">{t('stadium.homeOf', { teams: stadium.homeTeams.map((id) => TEAM_SHORT[id]).join(' · ') })}</span>
        <a href={`https://map.kakao.com/link/search/${encodeURIComponent(stadium.mapQuery)}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 underline underline-offset-3">
          {t('stadium.map')}<Icon name="external" className="size-4" />
        </a>
      </div>
      <section className="px-5 pt-5 pb-6">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="text-title font-bold">{t('stadium.calendar')}</h2>
          <p className="text-caption text-ink-muted">{t(copyFrom ? 'stadium.copyBody' : 'stadium.calendarBody')}</p>
        </div>
        <Calendar
          games={games}
          team={team}
          plannedDates={new Set(plans.filter((plan) => plan.stadiumId === stadium.id).map((plan) => plan.visitDate))}
          onPick={(day) => open(`game:${day}`)}
        />
      </section>
      {categories.length > 0 && (
        <section className="border-t-8 border-fill-subtle pt-5 pb-6">
          <h2 className="px-5 pb-1 text-title font-bold">{t('stadium.info')}</h2>
          {categories.map((category) => (
            <Link key={category} to={`/stadiums/${stadium.id}/${category}`} className="flex items-center gap-3 border-b border-line px-5 py-4">
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{t(`category.${category}`)}</span>
                <span className="block text-caption text-ink-muted">{facts.filter((fact) => fact.category === category).map((fact) => fact.title).join(' · ')}</span>
              </span>
              <Icon name="next" className="size-6 text-ink-muted" />
            </Link>
          ))}
        </section>
      )}
      {date && <GameSheet stadium={stadium} date={date} game={games.find((game) => game.date === date)} copyFrom={copyFrom} onClose={close} />}
    </Screen>
  );
}
