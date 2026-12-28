import { Icon } from '../../components/Icon';
import { TopBar } from '../../components/TopBar';
import { TEAM_IDS, TEAM_NAMES } from '../../domain/teams';
import { t } from '../../locales';
import { setTeam, useTeam } from '../../platform/settings';

export function TeamScreen() {
  const team = useTeam();
  return (
    <>
      <TopBar title={t('team.title')} backTo="/my" />
      <main className="flex-1 px-5 pb-6">
        <fieldset>
          <legend className="py-3 text-caption text-ink-muted">{t('team.help')}</legend>
          {[...TEAM_IDS, null].map((id) => (
            <label
              key={id ?? 'none'}
              className="flex min-h-14 cursor-pointer items-center gap-3 border-b border-line has-checked:font-bold has-focus-visible:outline-2 has-focus-visible:outline-ink"
            >
              <input type="radio" name="team" className="sr-only" checked={team === id} onChange={() => setTeam(id)} />
              <span data-team={id ?? 'none'} className="size-7 rounded-8 bg-point" />
              <span className="flex-1">{id ? TEAM_NAMES[id] : t('team.none')}</span>
              {team === id && <Icon name="check" className="stroke-2 text-point-ui" />}
            </label>
          ))}
        </fieldset>
      </main>
    </>
  );
}
