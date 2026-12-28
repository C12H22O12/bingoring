import { useState } from 'react';
import { useNavigate } from 'react-router';
import { primaryButton } from '../../components/buttons';
import { Field, inputBox } from '../../components/Field';
import { Sheet } from '../../components/Sheet';
import type { ScheduledGame } from '../../domain/content';
import { daysUntil, fullDate, weekday } from '../../domain/dates';
import { createPlan, liveSupplies, type Plan } from '../../domain/plan';
import type { Stadium } from '../../domain/stadiums';
import { TEAM_IDS, TEAM_SHORT, type TeamId } from '../../domain/teams';
import { t } from '../../locales';
import { useTeam } from '../../platform/settings';
import { addPlan, getPlans } from '../../platform/store';

/** Shows the scheduled game, or lets people fill one in while the schedule is not out. */
export function GameSheet({ stadium, date, game, copyFrom, onClose }: {
  stadium: Stadium;
  date: string;
  game?: ScheduledGame;
  copyFrom?: Plan;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const team = useTeam();
  const [homeTeam, setHomeTeam] = useState<TeamId>(game?.homeTeam ?? stadium.homeTeams.find((id) => id === team) ?? stadium.homeTeams[0]);
  const [picked, setAwayTeam] = useState<TeamId>(game?.awayTeam ?? team ?? copyFrom?.awayTeam ?? 'lg');
  const [time, setTime] = useState(game?.time ?? '');
  const visitors = TEAM_IDS.filter((id) => id !== homeTeam);
  const awayTeam = visitors.includes(picked) ? picked : visitors[0];

  const create = async () => {
    const latest = [...getPlans()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
    const mine = team === homeTeam || team === awayTeam ? team : null;
    const plan = createPlan(
      { stadiumId: stadium.id, visitDate: date, startTime: time || null, homeTeam, awayTeam, team: mine },
      copyFrom,
      latest && liveSupplies(latest),
    );
    await addPlan(plan);
    void navigate(daysUntil(date) < 0 ? `/plans/${plan.id}/check` : `/plans/${plan.id}`, { replace: true });
  };

  return (
    <Sheet title={t('game.title', { place: stadium.name })} subtitle={`${fullDate(date)} (${weekday(date)})${game ? ` ${game.time}` : ''}`} onClose={onClose}>
      <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); void create(); }}>
        <p className="flex items-center justify-center gap-4 rounded-12 bg-panel py-4 text-title-lg font-bold">
          <span className={awayTeam === team ? 'text-point-text' : ''}>{TEAM_SHORT[awayTeam]}</span>
          <span className="num text-num font-medium text-ink-muted">VS</span>
          <span className={homeTeam === team ? 'text-point-text' : ''}>{TEAM_SHORT[homeTeam]}</span>
        </p>
        {!game && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('game.awayTeam')}>
                <select className={inputBox} value={awayTeam} onChange={(event) => setAwayTeam(event.target.value as TeamId)}>
                  {visitors.map((id) => <option key={id} value={id}>{TEAM_SHORT[id]}</option>)}
                </select>
              </Field>
              <Field label={t('game.homeTeam')}>
                <select className={inputBox} value={homeTeam} disabled={stadium.homeTeams.length === 1} onChange={(event) => setHomeTeam(event.target.value as TeamId)}>
                  {stadium.homeTeams.map((id) => <option key={id} value={id}>{TEAM_SHORT[id]}</option>)}
                </select>
              </Field>
            </div>
            <Field label={t('game.time')}>
              <input type="time" className={`${inputBox} num text-num`} value={time} onChange={(event) => setTime(event.target.value)} />
            </Field>
          </>
        )}
        <button type="submit" className={primaryButton}>{t(daysUntil(date) < 0 ? 'game.createPast' : 'game.create')}</button>
      </form>
    </Sheet>
  );
}
