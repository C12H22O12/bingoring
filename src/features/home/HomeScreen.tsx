import { Link } from 'react-router';
import { stadiums } from '../../app/content';
import { Icon } from '../../components/Icon';
import { TEAM_NAMES } from '../../domain/teams';
import { t } from '../../locales';

/* Placeholder list. The map from the design replaces it in stage 2. */
export function HomeScreen() {
  return (
    <main className="flex-1 px-5 pb-6">
      <div className="flex items-center justify-between gap-4 pt-4 pb-3">
        <h1 className="text-title-lg font-bold">{t('home.title')}</h1>
        <Link to="/my" className="grid min-h-11 min-w-11 place-items-center font-medium">{t('home.my')}</Link>
      </div>
      <ul>
        {stadiums.map((stadium) => (
          <li key={stadium.id} className="border-b border-line">
            <Link to={`/stadiums/${stadium.id}`} className="flex min-h-18 items-center gap-3 py-3">
              <span className="flex-1">
                <span className="block font-bold">{stadium.name}</span>
                <span className="block text-caption text-ink-muted">
                  {stadium.city} · {stadium.homeTeams.map((id) => TEAM_NAMES[id]).join(', ')}
                </span>
              </span>
              <Icon name="next" className="text-line-strong" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
