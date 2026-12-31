import { describe, expect, it } from 'vitest';
import { addMonths, daysUntil, ddayLabel, monthDays, today, weekday } from './dates';
import * as p from './plan';

const base = { stadiumId: 'daegu', visitDate: '2027-04-01', startTime: '18:30', homeTeam: 'samsung', awayTeam: 'lotte', team: 'lotte' } as const;

describe('dates', () => {
  it('uses the Korean day', () => {
    expect(today(new Date('2027-03-31T15:30:00Z'))).toBe('2027-04-01');
    expect(daysUntil('2027-04-01', '2027-03-29')).toBe(3);
    expect([ddayLabel('2027-04-01', '2027-03-29'), ddayLabel('2027-04-01', '2027-04-01')]).toEqual(['D-3', 'D-DAY']);
    expect(weekday('2027-04-01')).toBe('목');
  });
  it('lays out a month', () => {
    const days = monthDays('2027-02');
    expect(days.filter(Boolean)).toHaveLength(28);
    expect(days.indexOf('2027-02-01')).toBe(1); // Monday
    expect([addMonths('2027-01', -1), addMonths('2027-12', 1)]).toEqual(['2026-12', '2028-01']);
  });
});

describe('plan', () => {
  it('starts with 7 missions and 2 empty cells', () => {
    expect(p.progress(p.createPlan(base))).toEqual({ filled: 7, done: 0, complete: false });
  });
  it('copies missions but not checks or memos', () => {
    const old = p.setMemo(p.toggleCell(p.setCellTitle(p.createPlan(base), 7, '야식'), 7), 7, '맛있었다');
    const copy = p.createPlan({ ...base, visitDate: '2027-05-01' }, old);
    expect(copy.cells[7]).toMatchObject({ title: '야식', checkedAt: null, memo: '' });
    expect(copy.id).not.toBe(old.id);
  });
  it('drops the check when a cell gets another mission, and ignores empty cells', () => {
    const plan = p.toggleCell(p.createPlan(base), 0);
    expect(p.setCellTitle(plan, 0, '야식').cells[0].checkedAt).toBeNull();
    expect(p.setCellTitle(plan, 0, plan.cells[0].title)).toBe(plan);
    expect(p.toggleCell(plan, 8)).toBe(plan);
  });
  it('is complete when every filled cell is checked', () => {
    let plan = p.createPlan(base);
    for (let i = 0; i < 7; i++) plan = p.toggleCell(plan, i);
    expect(p.progress(plan).complete).toBe(true);
  });
  it('fills only empty cells and never repeats a mission', () => {
    const from = p.setCellTitle(p.setCellTitle(p.createPlan(base), 7, '야식'), 0, '경기 후 산책');
    const plan = p.fillEmptyCells(p.createPlan(base), from);
    expect(plan.cells.map((c) => c.title).slice(7)).toEqual(['경기 후 산책', '야식']);
    expect(plan.cells[0].title).toBe('구장 앞 식사');
  });
  it('reorders stops without losing empty cells', () => {
    const plan = p.reorderStops(p.createPlan(base), [6, 5, 4, 3, 2, 1, 0]);
    expect(p.visitStops(plan).map((s) => s.position)).toEqual([6, 5, 4, 3, 2, 1, 0]);
    expect([...plan.order].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  });
  it('counts free time before the ballpark', () => {
    expect(p.freeMinutes({ startTime: '18:30', arriveTime: '15:30' })).toBe(120);
    expect(p.freeMinutes({ startTime: '14:00', arriveTime: '13:30' })).toBe(-30);
    expect(p.freeMinutes({ startTime: null, arriveTime: '13:30' })).toBeNull();
  });
  it('turns into a record the day after, or when closed', () => {
    const plan = p.createPlan(base);
    expect(p.isRecord(plan, '2027-04-01')).toBe(false);
    expect(p.isRecord(plan, '2027-04-02')).toBe(true);
    expect(p.isRecord({ ...plan, finishedAt: 'x' }, '2027-04-01')).toBe(true);
  });
  it('finds the nearest visit date in any order', () => {
    const on = (visitDate: string) => ({ ...p.createPlan(base), visitDate });
    expect(p.nearestVisitDate([on('2027-04-09'), on('2027-04-01'), on('2027-05-01'), on('2027-04-01')])).toBe('2027-04-01');
    expect(p.nearestVisitDate([])).toBeNull();
  });
  it('reads the score from my side', () => {
    const plan = { ...p.createPlan(base), result: { homeScore: 2, awayScore: 5 } };
    expect([p.scores(plan), p.outcomeOf(plan)]).toEqual([{ mine: 5, theirs: 2 }, 'win']);
    const home = { ...plan, team: 'samsung' as const };
    expect([p.scores(home), p.outcomeOf(home), p.opponent(home)]).toEqual([{ mine: 2, theirs: 5 }, 'loss', 'lotte']);
    expect(p.outcomeOf({ ...plan, team: null })).toBe('pending');
    expect(p.outcomeOf({ ...plan, result: 'cancelled' })).toBe('cancelled');
  });
});
