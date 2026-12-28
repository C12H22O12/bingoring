import { useState } from 'react';
import { secondaryButton } from '../../components/buttons';
import { inputBox } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { SortableList } from '../../components/SortableList';
import { toast } from '../../components/Toast';
import { iconButton } from '../../components/TopBar';
import { editSupply, liveSupplies, newSupply, type Plan, type Supply } from '../../domain/plan';
import { t } from '../../locales';
import { updatePlan } from '../../platform/store';

export function SupplyList({ plan, editable = true }: { plan: Plan; editable?: boolean }) {
  const [draft, setDraft] = useState('');
  const items = liveSupplies(plan);
  const done = items.filter((item) => item.checked).length;
  const change = (id: string, edit: Partial<Supply>) => updatePlan(plan.id, (p) => editSupply(p, id, edit));

  const checkbox = (item: Supply) => (
    <label className="flex min-h-15 min-w-0 flex-1 cursor-pointer items-center gap-3 has-focus-visible:outline-2 has-focus-visible:outline-ink">
      <input type="checkbox" className="peer sr-only" checked={item.checked} onChange={() => change(item.id, { checked: !item.checked })} />
      <span className="grid size-6.5 flex-none place-items-center rounded-8 border-2 border-line-strong text-transparent peer-checked:border-fill peer-checked:bg-fill peer-checked:text-on-fill">
        <Icon name="check" className="size-5 stroke-2" />
      </span>
      <span className="font-medium peer-checked:text-ink-muted">{item.name}</span>
    </label>
  );

  return (
    <div className="px-5 pt-5 pb-6">
      <h2 className="text-title font-bold">{t('supply.title')} <span className="num text-point-text">{done}</span><span className="num text-ink-muted">/{items.length}</span></h2>
      <div className="my-3 h-2 overflow-hidden rounded-full bg-fill-subtle">
        <div className="h-full rounded-full bg-fill transition-[width] duration-150 motion-reduce:transition-none" style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }} />
      </div>
      {items.length === 0 && <p className="py-4 text-ink-muted">{t('supply.empty')}</p>}
      {editable ? (
        <>
          <SortableList
            items={items}
            onReorder={(next) => updatePlan(plan.id, (p) => ({ ...p, supplies: [...next, ...p.supplies.filter((s) => s.deletedAt)] }))}
          >
            {(item) => (
              <>
                {checkbox(item)}
                <button
                  type="button"
                  aria-label={t('supply.remove', { name: item.name })}
                  className={`${iconButton} text-line-strong`}
                  onClick={() => {
                    change(item.id, { deletedAt: new Date().toISOString() });
                    toast(t('supply.removed', { name: item.name }), { label: t('common.undo'), run: () => change(item.id, { deletedAt: null }) });
                  }}
                >
                  <Icon name="close" className="size-5" />
                </button>
              </>
            )}
          </SortableList>
          <form
            className="mt-4 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const name = draft.trim().slice(0, 60);
              if (!name) return;
              updatePlan(plan.id, (p) => ({ ...p, supplies: [...p.supplies, newSupply(name)] }));
              setDraft('');
            }}
          >
            <input className={inputBox} aria-label={t('supply.add')} placeholder={t('supply.placeholder')} maxLength={60} enterKeyHint="done" value={draft} onChange={(event) => setDraft(event.target.value)} />
            <button type="submit" className={`${secondaryButton} min-h-13 flex-none px-5`} disabled={!draft.trim()}>{t('common.add')}</button>
          </form>
        </>
      ) : (
        items.map((item) => <div key={item.id} className="flex border-b border-line">{checkbox(item)}</div>)
      )}
    </div>
  );
}
