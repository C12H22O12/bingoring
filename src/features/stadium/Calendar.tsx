import { useState } from 'react';
import { Icon } from '../../components/Icon';
import type { ScheduledGame } from '../../domain/content';
import { addMonths, monthDays, today } from '../../domain/dates';
import type { TeamId } from '../../domain/teams';
import { teamShort } from '../../domain/teams';
import { t } from '../../locales';

const arrow = 'grid size-11 place-items-center rounded-12 bg-fill-subtle';

export function Calendar({ games, plannedDates, team, onPick }: {
  games: ScheduledGame[];
  plannedDates: Set<string>;
  team: TeamId | null;
  onPick: (date: string) => void;
}) {
  const now = today();
  const [month, setMonth] = useState(() => {
    const nextGame = games.map((game) => game.date).filter((date) => date >= now).sort()[0];
    return (nextGame ?? now).slice(0, 7);
  });
  const shown = games.filter((game) => game.date.startsWith(month));
  const mine = new Set(shown.filter((game) => game.awayTeam === team).map((game) => game.date));
  const other = new Set(shown.map((game) => game.date));
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label={t('stadium.prevMonth')} className={arrow} onClick={() => setMonth(addMonths(month, -1))}><Icon name="back" /></button>
        <strong className="num text-title" aria-live="polite">{month.replace('-', '.')}</strong>
        <button type="button" aria-label={t('stadium.nextMonth')} className={arrow} onClick={() => setMonth(addMonths(month, 1))}><Icon name="next" /></button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {[...t('date.weekdays')].map((day) => <span key={day} className="text-center text-caption leading-8 font-medium text-ink-muted">{day}</span>)}
        {monthDays(month).map((date, i) =>
          date === null ? (
            <span key={`pad${i}`} />
          ) : (
            <button
              key={date}
              type="button"
              aria-label={t('date.monthDay', { month: Number(date.slice(5, 7)), day: Number(date.slice(8)) })}
              aria-current={date === now ? 'date' : undefined}
              onClick={() => onPick(date)}
              className={`num relative grid h-12 place-items-center rounded-8 text-num ${plannedDates.has(date) ? 'bg-mark font-bold text-on-mark' : other.has(date) ? 'bg-fill-subtle font-medium' : 'font-medium'} ${date === now ? 'ring-2 ring-line-strong ring-inset' : ''}`}
            >
              {Number(date.slice(8))}
              {other.has(date) && !plannedDates.has(date) && (
                <span className={`absolute bottom-1.5 h-[5px] rounded-full ${mine.has(date) ? 'w-3.5 bg-point-ui' : 'w-[5px] bg-line-strong'}`} />
              )}
            </button>
          ),
        )}
      </div>
      {(other.size > 0 || plannedDates.size > 0) && (
        <div className="mt-3 flex flex-wrap gap-4 text-caption text-ink-muted">
          {plannedDates.size > 0 && <span className="flex items-center gap-2"><i className="size-3 rounded-4 bg-mark" />{t('stadium.legendPlan')}</span>}
          {team && mine.size > 0 && <span className="flex items-center gap-2"><i className="h-[5px] w-3.5 rounded-full bg-point-ui" />{t('stadium.legendMine', { team: teamShort(team) })}</span>}
          {other.size > 0 && <span className="flex items-center gap-2"><i className="size-[5px] rounded-full bg-line-strong" />{t('stadium.legendGame')}</span>}
        </div>
      )}
    </div>
  );
}
