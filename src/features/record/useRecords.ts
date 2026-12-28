import { isRecord, outcomeOf } from '../../domain/plan';
import { winRate, type WinRate } from '../../domain/results';
import { t } from '../../locales';
import { usePlans } from '../../platform/store';

/** Newest first. */
export const useRecords = () => usePlans().filter((plan) => isRecord(plan)).sort((a, b) => b.visitDate.localeCompare(a.visitDate));

export const rateOf = (records: ReturnType<typeof useRecords>) => winRate(records.map(outcomeOf));

export const tally = ({ wins, draws, losses }: WinRate) =>
  [t('tally.wins', { n: wins }), draws > 0 && t('tally.draws', { n: draws }), t('tally.losses', { n: losses })].filter(Boolean).join(' ');
