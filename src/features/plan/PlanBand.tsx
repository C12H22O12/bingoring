import { findStadium } from '../../app/content';
import { ddayLabel, monthDay, weekday } from '../../domain/dates';
import { opponent, type Plan } from '../../domain/plan';
import { TEAM_SHORT } from '../../domain/teams';
import { t } from '../../locales';

export const matchName = (plan: Plan) => t('plan.match', { stadium: findStadium(plan.stadiumId)!.name, opponent: TEAM_SHORT[opponent(plan)] });

export const PlanBand = ({ plan }: { plan: Plan }) => (
  <section className="band flex flex-none items-center justify-between gap-3 px-5 pt-1 pb-5">
    <div>
      <p className="text-title font-bold">{matchName(plan)}</p>
      <p className="num text-body font-medium">{monthDay(plan.visitDate)} ({weekday(plan.visitDate)}) {plan.startTime && `${plan.startTime} ${t('plan.game')}`}</p>
    </div>
    <span className="num grid h-11 flex-none place-items-center rounded-full bg-bg px-3.5 text-title font-bold text-point-text">{ddayLabel(plan.visitDate)}</span>
  </section>
);
