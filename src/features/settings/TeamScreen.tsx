import { Icon } from '../../components/Icon';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import { TEAM_IDS, TEAM_NAMES } from '../../domain/teams';
import { t } from '../../locales';
import { setTeam, useTeam } from '../../platform/settings';

export function TeamScreen() {
  const team = useTeam();
  return (
    <Screen
      title={t('team.title')}
      header={<><TopBar band title={t('team.title')} backTo="/my" /><p className="band flex-none px-5 pt-1 pb-5 text-caption font-medium">{t('team.help')}</p></>}
    >
      <fieldset aria-label={t('team.title')}>
        {[...TEAM_IDS, null].map((id) => (
          <label key={id ?? 'none'} className="flex min-h-15 cursor-pointer items-center gap-3 border-b border-line px-5 font-medium has-checked:bg-panel has-checked:font-bold has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ink">
            <input type="radio" name="team" className="sr-only" checked={team === id} onChange={() => setTeam(id)} />
            <span data-team={id ?? 'none'} className={`size-6 rounded-8 ${id ? 'bg-point' : 'bg-fill-subtle ring-1 ring-line'}`} />
            <span className="flex-1">{id ? TEAM_NAMES[id] : t('team.none')}</span>
            {team === id && <Icon name="check" className="size-6 stroke-2 text-point-ui" />}
          </label>
        ))}
      </fieldset>
    </Screen>
  );
}
