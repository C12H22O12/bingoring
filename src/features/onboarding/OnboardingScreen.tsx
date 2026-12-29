import { useState } from 'react';
import { useNavigate } from 'react-router';
import { COASTLINE } from '../../components/art/coastline';
import { StadiumArt } from '../../components/art/StadiumArt';
import { primaryButton, textButton } from '../../components/buttons';
import { Icon } from '../../components/Icon';
import { BottomBar, Screen } from '../../components/Screen';
import { DEFAULT_SHARE, defaultCells } from '../../domain/plan';
import { teamShort } from '../../domain/teams';
import type { StadiumId } from '../../domain/stadiums';
import { t } from '../../locales';
import { finishOnboarding } from '../../platform/settings';
import { CardCanvas } from '../share/CardCanvas';
import type { CardModel } from '../share/drawCard';
import { Fit } from './Fit';

const PAGES = [
  { title: 'onboarding.1.title', body: 'onboarding.1.body', view: '160 225 136 156' },
  { title: 'onboarding.2.title', body: 'onboarding.2.body', view: '49 197 136 156' },
  { title: 'onboarding.3.title', body: 'onboarding.3.body', view: '32 44 136 156' },
] as const;

const SAMPLE: CardModel = {
  team: 'ink', stadiumId: 'jamsil', stadium: t('onboarding.3.stadium'), city: 'SEOUL', title: t('record.awayTitle', { place: t('onboarding.3.place') }), date: '09.10', longDate: '', time: null,
  myName: teamShort('samsung'), opponent: teamShort('lg'), score: { mine: 5, theirs: 2 }, cancelled: false, outcome: 'win', isHome: false,
  cells: ['done', 'done', 'done', 'done', 'done', 'done', 'done', 'missed', 'missed'],
};

/** The first screens are ink on white; red stays in the stitches. */
export function OnboardingScreen() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const finish = () => {
    finishOnboarding();
    void navigate('/', { replace: true });
  };
  const { title, body, view } = PAGES[page];
  return (
    <Screen
      title={t('app.name')}
      footer={
        <BottomBar>
          <button type="button" className={primaryButton} onClick={() => (page < 2 ? setPage(page + 1) : finish())}>
            {t(page < 2 ? 'onboarding.next' : 'onboarding.start')}
          </button>
        </BottomBar>
      }
    >
      <button type="button" className={`${textButton} absolute top-[calc(env(safe-area-inset-top)+8px)] right-4 z-10`} onClick={finish}>
        {t('onboarding.skip')}
      </button>
      <div className="relative min-h-60 flex-1 overflow-hidden border-b border-line">
        <Fit width={390} height={430}>
          <svg viewBox={view} aria-hidden="true" className="absolute top-0 left-1/2 h-[470px] w-[410px] -translate-x-1/2 overflow-visible">
            <path d={COASTLINE} className="fill-fill-subtle stroke-line-strong" strokeWidth="0.8" strokeLinejoin="round" />
          </svg>
          {page === 0 && <GuideCard />}
          {page === 1 && <BoardCard />}
          {page === 2 && (
            <div aria-hidden="true">
              <div className="absolute top-20 left-[63px] w-[264px] -rotate-3 overflow-hidden rounded-12 shadow-float ring-1 ring-line">
                <CardCanvas model={SAMPLE} settings={DEFAULT_SHARE} photo={null} />
              </div>
              <Pill className="bottom-1 left-4">
                {t('plan.board')} <span className="num text-title">7/9</span>
                <span className="grid h-10 w-14 place-items-center rounded-full bg-ink text-on-ink"><Icon name="check" className="size-6 stroke-2" /></span>
              </Pill>
            </div>
          )}
        </Fit>
      </div>
      <div className="grid flex-none gap-3 px-6 pt-6 pb-2" aria-live="polite">
        <h1 className="text-title-lg font-bold whitespace-pre-line">{t(title)}</h1>
        <p className="min-h-13 text-ink-muted">{t(body)}</p>
      </div>
      <div className="flex flex-none justify-center pb-2">
        {PAGES.map((_, i) => (
          <button key={i} type="button" aria-label={t('onboarding.page', { n: i + 1 })} aria-current={i === page ? 'step' : undefined} onClick={() => setPage(i)} className="grid size-11 place-items-center">
            <svg viewBox="0 0 20 20" aria-hidden="true" className={`size-5 fill-none stroke-current ${i === page ? 'text-ink' : 'text-line-strong'}`} strokeWidth="1.5" strokeLinecap="round">
              <circle cx="10" cy="10" r={i === page ? 7.5 : 3} />
              {i === page && <path d="M5.5 4a9.7 9.7 0 0 1 0 12m9-12a9.7 9.7 0 0 0 0 12M6 8l2-.5m-2 4.5 2 .5M14 8l-2-.5m2 4.5-2 .5" />}
            </svg>
          </button>
        ))}
      </div>
    </Screen>
  );
}

const Pill = ({ className, children }: { className: string; children: React.ReactNode }) => (
  <span className={`absolute flex h-13 items-center gap-2 rounded-full bg-bg pr-1.5 pl-4 font-bold whitespace-nowrap shadow-float ${className}`}>{children}</span>
);

const StadiumPill = ({ id, name, className }: { id: StadiumId; name: string; className: string }) => (
  <Pill className={className}>
    {name}
    <span className="grid h-10 w-14 place-items-center rounded-full bg-ink text-on-ink"><StadiumArt id={id} className="h-6.5 w-10.5" /></span>
  </Pill>
);

const Stitches = () => (
  <svg viewBox="0 0 32 88" aria-hidden="true" className="absolute top-1/2 right-1.5 h-22 w-8 -translate-y-1/2 fill-none stroke-point-ui" strokeLinecap="round">
    <path d="M24 -6Q2 44 24 94" strokeWidth="1.2" strokeOpacity=".35" />
    <path d="M15.2 2.6L17.6 7.5M24.7 5.7L19.9 8.3M11.4 15.5L14.3 20.2M21.2 17.6L16.6 20.7M9 28.5L12.3 32.9M18.9 29.6L14.7 33.1M8 41.5L11.8 45.5M18 41.5L14.2 45.5M8.4 54.6L12.7 58.1M18.4 53.5L15 57.9M10.3 67.6L14.9 70.7M20.1 65.5L17.2 70.2M13.7 80.7L18.5 83.3M23.2 77.6L20.8 82.5" strokeWidth="1.8" strokeOpacity=".75" />
  </svg>
);

const CARD = 'absolute overflow-hidden rounded-16 border-[1.5px] border-ink bg-bg pr-13 pb-5 pl-5 shadow-float';

function GuideCard() {
  return (
    <div aria-hidden="true">
      <div className={`${CARD} top-22 right-4 grid w-[270px] gap-3 pt-10`}>
        <Stitches />
        <p className="text-title font-bold">{t('onboarding.1.card')}</p>
        <ul className="grid gap-2 font-medium">
          {(['seats', 'food', 'delivery', 'goods', 'facilities'] as const).map((key) => (
            <li key={key} className="flex items-center gap-2"><Icon name="check" className="size-5 stroke-2" />{t(`category.${key}`)}</li>
          ))}
        </ul>
      </div>
      <StadiumPill id="sajik" name={t('onboarding.1.stadium')} className="top-15 right-7" />
    </div>
  );
}

function BoardCard() {
  return (
    <div aria-hidden="true">
      <div className={`${CARD} top-22 left-[50px] w-[290px] pt-10`}>
        <Stitches />
        <div className="grid grid-cols-3 gap-2">
          {[...defaultCells(), '', ''].map((title, i) => (
            <span key={i} className={`grid aspect-square place-items-center rounded-8 p-1 text-center text-[0.875rem] leading-tight ${i < 2 ? 'border-2 border-ink font-bold' : title ? 'border border-line bg-panel font-medium' : 'border-[1.5px] border-ink'}`}>
              {title || <Icon name="plus" />}
            </span>
          ))}
        </div>
      </div>
      <StadiumPill id="gwangju" name={t('onboarding.2.stadium')} className="top-15 right-7" />
      <span className="absolute right-5 bottom-2 flex min-h-10 items-center gap-2 rounded-full bg-bg px-3 text-caption font-medium shadow-float">
        <Icon name="check" className="size-5" />{t('onboarding.2.note')}
      </span>
    </div>
  );
}
