import { Link } from 'react-router';
import { Icon } from '../../components/Icon';
import { TopBar } from '../../components/TopBar';
import { TEAM_NAMES } from '../../domain/teams';
import { t } from '../../locales';
import { useTeam } from '../../platform/settings';

export function MyScreen() {
  const team = useTeam();
  return (
    <>
      <TopBar title={t('my.title')} backTo="/" />
      <main className="flex-1 px-5">
        <Link to="/my/team" className="flex min-h-14 items-center gap-2 border-b border-line">
          <span className="flex-1 font-medium">{t('my.team')}</span>
          <span className="text-ink-muted">{team ? TEAM_NAMES[team] : t('team.none')}</span>
          <Icon name="next" className="text-line-strong" />
        </Link>
      </main>
    </>
  );
}
