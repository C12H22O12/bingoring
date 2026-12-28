import { useState } from 'react';
import { allMissions } from '../../app/content';
import { primaryButton, secondaryButton } from '../../components/buttons';
import { Field, inputBox } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { Sheet } from '../../components/Sheet';
import { Tabs } from '../../components/Tabs';
import { setCellTitle, type Plan } from '../../domain/plan';
import { t } from '../../locales';
import { updatePlan, usePlans } from '../../platform/store';

export function CellSheet({ plan, position, onClose }: { plan: Plan; position: number; onClose: () => void }) {
  const [tab, setTab] = useState<'suggested' | 'mine' | 'write'>('suggested');
  const [draft, setDraft] = useState('');
  const current = plan.cells[position]?.title ?? null;
  const onBoard = new Set(plan.cells.map((cell) => cell.title));
  const known = new Set(allMissions.map((mission) => mission.title));
  const mine = [...new Set(usePlans().flatMap((other) => other.cells.map((cell) => cell.title)))].filter(
    (title): title is string => title !== null && !known.has(title) && !onBoard.has(title),
  );
  const put = (title: string | null) => {
    updatePlan(plan.id, (p) => setCellTitle(p, position, title));
    onClose();
  };
  return (
    <Sheet title={t(current ? 'cell.title' : 'cell.titleEmpty')} subtitle={current ? t('cell.current', { title: current }) : undefined} onClose={onClose}>
      <div className="-mx-5">
        <Tabs value={tab} onChange={setTab} items={(['suggested', 'mine', 'write'] as const).map((value) => ({ value, label: t(`cell.${value}`) }))} />
      </div>
      <div className="min-h-64 pt-4">
        {tab === 'suggested' &&
          (['before', 'inside', 'after'] as const).map((when) => {
            const list = allMissions.filter((mission) => mission.when === when && !onBoard.has(mission.title));
            return list.length > 0 && (
              <section key={when} className="pb-3">
                <h3 className="text-caption text-ink-muted">{t(`cell.${when}`)}</h3>
                {list.map((mission) => <PickRow key={mission.title} title={mission.title} onPick={put} />)}
              </section>
            );
          })}
        {tab === 'mine' && (mine.length ? mine.map((title) => <PickRow key={title} title={title} onPick={put} />) : <p className="py-4 text-ink-muted">{t('cell.mineEmpty')}</p>)}
        {tab === 'write' && (
          <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); if (draft.trim()) put(draft); }}>
            <Field label={t('cell.writeLabel')}>
              <input autoFocus className={inputBox} maxLength={60} enterKeyHint="done" placeholder={t('cell.writePlaceholder')} value={draft} onChange={(event) => setDraft(event.target.value)} />
            </Field>
            <button type="submit" className={primaryButton} disabled={!draft.trim()}>{t('cell.writeAction')}</button>
          </form>
        )}
        {current && <button type="button" className={`${secondaryButton} mt-3 w-full`} onClick={() => put(null)}>{t('cell.clear')}</button>}
      </div>
    </Sheet>
  );
}

const PickRow = ({ title, onPick }: { title: string; onPick: (title: string) => void }) => (
  <button type="button" onClick={() => onPick(title)} className="flex min-h-14 w-full items-center gap-3 border-b border-line text-left font-medium">
    <span className="flex-1">{title}</span>
    <span className="grid size-11 place-items-center rounded-12 bg-fill-subtle text-point-ui"><Icon name="plus" /></span>
  </button>
);
