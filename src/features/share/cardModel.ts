import { findStadium } from '../../app/content';
import { fullDate, monthDay, weekday } from '../../domain/dates';
import { isHomeGame, opponent, outcomeOf, scores, type Plan } from '../../domain/plan';
import { CITY_LATIN } from '../../domain/stadiums';
import { teamShort } from '../../domain/teams';
import { t } from '../../locales';
import type { CardModel } from './drawCard';

export function cardModel(plan: Plan): CardModel {
  const stadium = findStadium(plan.stadiumId)!;
  const isHome = isHomeGame(plan);
  return {
    team: plan.team ?? 'none',
    stadiumId: plan.stadiumId,
    stadium: stadium.name,
    city: CITY_LATIN[plan.stadiumId],
    title: t(isHome ? 'record.homeTitle' : 'record.awayTitle', { place: stadium.shortName }),
    date: monthDay(plan.visitDate),
    longDate: `${fullDate(plan.visitDate)} (${weekday(plan.visitDate)})`,
    time: plan.startTime,
    myName: teamShort(plan.team ?? plan.awayTeam),
    opponent: teamShort(opponent(plan)),
    score: scores(plan),
    cancelled: plan.result === 'cancelled',
    outcome: outcomeOf(plan),
    isHome,
    cells: plan.cells.map((cell) => (cell.title && cell.checkedAt ? 'done' : 'missed')),
  };
}
