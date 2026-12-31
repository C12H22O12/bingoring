import type { Outcome } from '../domain/results';
import { t } from '../locales';

const STYLE: Record<Outcome, string> = {
  win: 'bg-fill text-on-fill',
  loss: 'border-2 border-ink',
  draw: 'bg-line',
  cancelled: 'border-2 border-dashed border-line-strong text-ink-muted',
  pending: 'border-2 border-dashed border-line-strong text-ink-muted',
};

/** onCard: on the share card colours, where the usual win colour can be the background. */
export const ResultCircle = ({ outcome, large, onCard }: { outcome: Outcome; large?: boolean; onCard?: boolean }) => (
  <span
    role="img"
    aria-label={t(`outcome.${outcome}.long`)}
    className={`grid flex-none place-items-center rounded-full leading-none font-bold ${large ? 'size-9 text-caption' : 'size-7 text-[0.875rem]'} ${onCard && outcome === 'win' ? 'bg-result text-result-fg' : STYLE[outcome]}`}
  >
    {t(`outcome.${outcome}`)}
  </span>
);
