import { ResultCircle } from '../../components/ResultCircle';
import { Sheet } from '../../components/Sheet';
import { toast } from '../../components/Toast';
import { fullDate } from '../../domain/dates';
import { fillEmptyCells, opponent, outcomeOf, progress, type Plan } from '../../domain/plan';
import { TEAM_SHORT } from '../../domain/teams';
import { t } from '../../locales';
import { updatePlan } from '../../platform/store';

export function HistorySheet({ plan, history, place, onClose }: { plan: Plan; history: Plan[]; place: string; onClose: () => void }) {
  const pick = (from: Plan) => {
    const next = fillEmptyCells(plan, from);
    const added = progress(next).filled - progress(plan).filled;
    if (added) updatePlan(plan.id, (p) => fillEmptyCells(p, from));
    toast(added ? t('plan.historyFilled', { n: added }) : t('plan.historyNothing'));
    onClose();
  };
  return (
    <Sheet title={t('plan.historySheet', { place })} subtitle={t('plan.historyBody')} onClose={onClose}>
      {history.map((old) => (
        <button key={old.id} type="button" onClick={() => pick(old)} className="flex w-full items-center gap-3 border-b border-line py-3 text-left">
          <ResultCircle outcome={outcomeOf(old)} />
          <span className="min-w-0 flex-1">
            <span className="num block text-num font-medium">{fullDate(old.visitDate)} · vs {TEAM_SHORT[opponent(old)]}</span>
            <span className="line-clamp-2 text-caption text-ink-muted">{old.cells.map((cell) => cell.title).filter(Boolean).join(' · ')}</span>
          </span>
        </button>
      ))}
    </Sheet>
  );
}
