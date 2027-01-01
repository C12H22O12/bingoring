import { useState } from 'react';
import { primaryButton, textButton } from '../../components/buttons';
import { Field, inputBox } from '../../components/Field';
import { Sheet } from '../../components/Sheet';
import { Switch } from '../../components/Switch';
import type { Plan } from '../../domain/plan';
import { teamShort } from '../../domain/teams';
import { t } from '../../locales';
import { updatePlan } from '../../platform/store';

const parse = (value: string) => (/^\d{1,2}$/.test(value) ? Number(value) : null);

/** Visitors on the left, like a scoreboard. */
export function ScoreSheet({ plan, onClose }: { plan: Plan; onClose: () => void }) {
  const old = plan.result && plan.result !== 'cancelled' ? plan.result : null;
  const [away, setAway] = useState(old ? String(old.awayScore) : '');
  const [home, setHome] = useState(old ? String(old.homeScore) : '');
  const [cancelled, setCancelled] = useState(plan.result === 'cancelled');
  const awayScore = parse(away);
  const homeScore = parse(home);
  const result: Plan['result'] = cancelled ? 'cancelled' : awayScore !== null && homeScore !== null ? { awayScore, homeScore } : null;
  const save = (next: Plan['result']) => {
    updatePlan(plan.id, (p) => ({ ...p, result: next }));
    onClose();
  };
  const input = (value: string, set: (value: string) => void) => (
    <input inputMode="numeric" maxLength={2} disabled={cancelled} value={value} onChange={(event) => set(event.target.value.replace(/\D/g, ''))} className={`${inputBox} num h-18 text-center text-stat font-bold`} />
  );
  return (
    <Sheet title={t('score.title')} onClose={onClose}>
      <form data-team={plan.team ?? 'none'} className="grid gap-4" onSubmit={(event) => { event.preventDefault(); if (result) save(result); }}>
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3">
          <Field label={t('score.of', { team: teamShort(plan.awayTeam) })}>{input(away, setAway)}</Field>
          <span className="num pb-4 text-title-lg text-ink-muted">:</span>
          <Field label={t('score.of', { team: teamShort(plan.homeTeam) })}>{input(home, setHome)}</Field>
        </div>
        <div className="flex items-center justify-between"><span className="font-medium">{t('score.cancelled')}</span><Switch label={t('score.cancelled')} checked={cancelled} onChange={setCancelled} /></div>
        <button type="submit" className={primaryButton} disabled={!result}>{t('common.save')}</button>
        {plan.result && <button type="button" className={`${textButton} justify-self-center`} onClick={() => save(null)}>{t('score.clear')}</button>}
      </form>
    </Sheet>
  );
}
