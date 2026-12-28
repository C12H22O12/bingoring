import { useParams } from 'react-router';
import { findStadium } from '../../app/content';
import { NotFound } from '../../components/NotFound';
import { TopBar } from '../../components/TopBar';
import { TEAM_NAMES } from '../../domain/teams';
import { t } from '../../locales';

export function StadiumScreen() {
  const stadium = findStadium(useParams().stadiumId);
  if (!stadium) return <NotFound />;
  return (
    <>
      <TopBar title={stadium.name} backTo="/" />
      <main className="flex-1 px-5 py-4">
        <dl className="flex justify-between gap-4 border-b border-line py-3">
          <dt className="text-ink-muted">{t('stadium.homeTeams')}</dt>
          <dd className="font-medium">{stadium.homeTeams.map((id) => TEAM_NAMES[id]).join(', ')}</dd>
        </dl>
      </main>
    </>
  );
}
