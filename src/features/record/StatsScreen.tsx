import { Link } from 'react-router';
import { stadiums } from '../../app/content';
import { StadiumArt } from '../../components/art/StadiumArt';
import { Icon } from '../../components/Icon';
import { ResultCircle } from '../../components/ResultCircle';
import { Screen } from '../../components/Screen';
import { TabBar } from '../../components/TabBar';
import { TopBar } from '../../components/TopBar';
import { outcomeOf } from '../../domain/plan';
import { formatRate } from '../../domain/results';
import { t } from '../../locales';
import { rateOf, tally, useRecords } from './useRecords';

export function StatsScreen() {
  const records = useRecords();
  const rate = rateOf(records);
  const visits = (id: string) => records.filter((plan) => plan.stadiumId === id && plan.result !== 'cancelled').length;
  const recent = records.map((plan) => ({ id: plan.id, outcome: outcomeOf(plan) })).filter(({ outcome }) => outcome !== 'pending').slice(0, 7).reverse();
  return (
    <Screen title={t('stats.title')} header={<TopBar title={t('stats.title')} backTo="/records" />} footer={<TabBar />} className="px-5 pt-3 pb-6">
      <p className="flex items-baseline gap-2 text-title-lg font-bold">{t('records.rate')} <span className="num text-[2.75rem] leading-none">{formatRate(rate.rate)}</span></p>
      <p className="mt-1 text-ink-muted">{[rate.decided > 0 && tally(rate), t('stats.trips', { n: records.length })].filter(Boolean).join(' · ')}</p>
      {rate.decided > 0 && <p className="text-caption text-ink-muted">{t('stats.decided', { n: rate.decided })}</p>}
      {recent.length > 0 && (
        <section className="pt-6">
          <div className="mb-3 flex items-baseline justify-between"><h2 className="text-title font-bold">{t('stats.recent')}</h2><span className="text-caption text-ink-muted">{t('stats.recentBody')}</span></div>
          <div className="flex gap-2">{recent.map(({ id, outcome }) => <ResultCircle key={id} large outcome={outcome} />)}</div>
        </section>
      )}
      <section className="pt-6">
        <div className="mb-3 flex items-baseline justify-between"><h2 className="text-title font-bold">{t('stats.visited')}</h2><span className="num text-ink-muted">{stadiums.filter(({ id }) => visits(id)).length}/9</span></div>
        <div className="grid grid-cols-3 gap-2">
          {stadiums.map(({ id, name, shortName }) => {
            const count = visits(id);
            return (
              <Link key={id} to={`/stadiums/${id}`} aria-label={`${name}, ${count ? t('stats.times', { n: count }) : t('stats.never')}`} className={`relative grid min-h-32 content-center justify-items-center gap-1 rounded-12 px-1 py-3 text-center ${count ? 'ring-2 ring-point-ui ring-inset' : 'bg-fill-subtle'}`}>
                {count > 0 && <span className="absolute top-1.5 right-1.5 grid size-5.5 place-items-center rounded-full bg-fill text-on-fill"><Icon name="check" className="size-3.5 stroke-3" /></span>}
                <StadiumArt id={id} dashed={!count} className={`h-[45px] w-18 ${count ? 'text-point-ui' : 'text-line-strong'}`} />
                <span className="font-bold">{shortName}</span>
                <span className="num text-caption leading-tight text-ink-muted">{count ? t('stats.times', { n: count }) : name}</span>
              </Link>
            );
          })}
        </div>
      </section>
    </Screen>
  );
}
