/* Dates are 'YYYY-MM-DD' and times 'HH:MM', both in Korea. */

import { t } from '../locales';

export const today = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(now);

const utc = (date: string) => Date.parse(`${date}T00:00:00Z`);
const DAY = 86_400_000;

export const daysUntil = (date: string, from = today()) => Math.round((utc(date) - utc(from)) / DAY);
export const weekday = (date: string) => t('date.weekdays')[new Date(utc(date)).getUTCDay()];
export const monthDay = (date: string) => date.slice(5).replace('-', '.');
export const fullDate = (date: string) => date.replaceAll('-', '.');

export function ddayLabel(date: string, from = today()) {
  const days = daysUntil(date, from);
  if (days === 0) return 'D-DAY';
  return days > 0 ? `D-${days}` : `D+${-days}`;
}

export const addMonths = (month: string, count: number) => {
  const [year, m] = month.split('-').map(Number);
  return new Date(Date.UTC(year, m - 1 + count, 1)).toISOString().slice(0, 7);
};

/** Cells for a Sunday-first calendar; null pads the first week. */
export function monthDays(month: string): (string | null)[] {
  const first = new Date(utc(`${month}-01`));
  const count = (utc(`${addMonths(month, 1)}-01`) - utc(`${month}-01`)) / DAY;
  return [
    ...Array<null>(first.getUTCDay()).fill(null),
    ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
  ];
}

export const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
export const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
