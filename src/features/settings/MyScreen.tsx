import { Link } from 'react-router';
import { Icon } from '../../components/Icon';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import { teamName } from '../../domain/teams';
import { t } from '../../locales';
import { useTeam } from '../../platform/settings';
import { REPORT_FORM_URL } from './report';

export function MyScreen() {
  const team = useTeam();
  return (
    <Screen title={t('my.title')} header={<TopBar band title={t('my.title')} backTo="/" />}>
      <Row to="/my/team" label={t('my.team')} value={team ? teamName(team) : t('team.none')} swatch={team !== null} />
      {REPORT_FORM_URL && <Row to="/my/suggest" label={t('my.suggest')} />}
      <Row to="/my/version" label={t('my.version')} value={__APP_VERSION__} />
      <Row to="/my/clear" label={t('my.clear')} />
    </Screen>
  );
}

const Row = ({ to, label, value, swatch }: { to: string; label: string; value?: string; swatch?: boolean }) => (
  <Link to={to} className="flex min-h-16 items-center gap-2 border-b border-line px-5">
    <span className="flex-1 font-medium">{label}</span>
    {swatch && <span className="size-3.5 rounded-4 bg-fill" />}
    {value && <span className="text-caption text-ink-muted">{value}</span>}
    <Icon name="next" className="size-6 text-ink-muted" />
  </Link>
);
