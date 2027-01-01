import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { findStadium } from '../../app/content';
import { BingoBoard } from '../../components/BingoBoard';
import { primaryButton, smallButton, textButton } from '../../components/buttons';
import { NotFound } from '../../components/NotFound';
import { ResultCircle } from '../../components/ResultCircle';
import { BottomBar, Screen } from '../../components/Screen';
import { toast } from '../../components/Toast';
import { TopBar } from '../../components/TopBar';
import { useSheet } from '../../components/useSheet';
import { fullDate, weekday } from '../../domain/dates';
import { isHomeGame, opponent, outcomeOf, progress, scores } from '../../domain/plan';
import { teamShort } from '../../domain/teams';
import { t } from '../../locales';
import { deletePlan, usePhotos } from '../../platform/store';
import { usePlanParam } from '../plan/usePlanParam';
import { HeaderArt } from './HeaderArt';
import { ScoreSheet } from './ScoreSheet';

export function RecordScreen() {
  const plan = usePlanParam();
  const photos = usePhotos(plan?.id);
  const navigate = useNavigate();
  const { sheet, open, close } = useSheet();
  if (!plan) return <NotFound />;
  const stadium = findStadium(plan.stadiumId)!;
  const score = scores(plan);
  const outcome = outcomeOf(plan);
  const { done, filled } = progress(plan);
  const firstPhotos = Object.fromEntries([...photos].reverse().filter((photo) => photo.position !== null).map((photo) => [photo.position, photo.url]));
  const checked = plan.cells.filter((cell) => cell.title && cell.checkedAt).sort((a, b) => a.checkedAt!.localeCompare(b.checkedAt!));
  const memos = plan.cells.filter((cell) => cell.title && cell.memo.trim());

  // The team of that day, as on the share card, not the team picked now.
  return (
    <div data-team={plan.team ?? 'none'} className="contents">
      <Screen
        title={t('record.title')}
        header={<TopBar band="card" title={t('record.title')} backTo="/records" />}
        footer={<BottomBar><Link to={`/records/${plan.id}/image`} className={primaryButton}>{t('record.makeImage')}</Link></BottomBar>}
      >
        <section className="card-band relative flex-none overflow-hidden px-5 pt-1 pb-5">
          <HeaderArt id={plan.stadiumId} />
          <p className="relative flex justify-between gap-3 font-medium text-card-fg-small">
            {t(isHomeGame(plan) ? 'record.homeTitle' : 'record.awayTitle', { place: stadium.shortName })}
            <span className="num">{fullDate(plan.visitDate)} ({weekday(plan.visitDate)}) {plan.startTime}</span>
          </p>
          <div className="relative flex min-h-24 items-center">
            {score ? (
              <p className="num text-[5rem] leading-none font-medium"><span className="text-my-score">{score.mine}</span><span className="px-2 opacity-35">:</span><span className="text-opp-score">{score.theirs}</span></p>
            ) : (
              <p className="text-title-lg font-bold">{plan.result === 'cancelled' ? t('record.cancelled') : stadium.name}</p>
            )}
          </div>
          <div className="relative flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-section font-bold text-card-fg-small">
              {teamShort(plan.team ?? plan.awayTeam)}
              {score && plan.team && <span className="rounded-full bg-bg text-ink"><ResultCircle onCard outcome={outcome} /></span>}
              <span className="font-medium">vs {teamShort(opponent(plan))}</span>
            </p>
            <button type="button" className={`${smallButton} bg-bg`} onClick={() => open('score')}>{t(plan.result ? 'record.editScore' : 'record.addScore')}</button>
          </div>
        </section>

        <Section title={<>{t('record.board')} <span className="num text-point-text">{done}</span><span className="num text-ink-muted">/{filled}</span></>} right={<Link to={`/plans/${plan.id}/check`} className={textButton}>{t('record.editBoard')}</Link>}>
          <BingoBoard mode="record" cells={plan.cells} photos={firstPhotos} />
        </Section>
        {checked.length > 0 && (
          <Section title={t('record.order')}>
            <ol className="flex flex-wrap gap-2">
              {checked.map((cell, i) => (
                <li key={i} className="flex min-h-10 items-center gap-2 rounded-full bg-fill-subtle pr-3 pl-1.5 text-caption font-medium">
                  <span className="num grid size-7 place-items-center rounded-full bg-fill font-bold text-on-fill">{i + 1}</span>{cell.title}
                </li>
              ))}
            </ol>
          </Section>
        )}
        {photos.length > 0 && (
          <Section title={t('record.photos')} right={<span className="text-caption text-ink-muted">{t('record.photoCount', { n: photos.length })}</span>}>
            <div className="grid grid-cols-3 gap-2">
              {photos.map((photo) => (
                <img key={photo.id} src={photo.url} alt={t('record.photoAlt', { title: (photo.position !== null && plan.cells[photo.position].title) || stadium.name })} className="aspect-square w-full rounded-12 object-cover first:col-span-2 first:row-span-2 first:h-full" />
              ))}
            </div>
          </Section>
        )}
        {memos.length > 0 && (
          <Section title={t('record.memo')}>
            <ul className="grid gap-2">{memos.map((cell) => <li key={cell.title} className="rounded-12 bg-panel p-4"><p className="text-caption font-bold">{cell.title}</p><p className="whitespace-pre-line">{cell.memo}</p></li>)}</ul>
          </Section>
        )}
        <button
          type="button"
          className={`${textButton} mx-auto my-6 text-ink-muted`}
          onClick={() => {
            const undo = deletePlan(plan.id);
            void navigate('/records', { replace: true });
            toast(t('record.deleted'), { label: t('common.undo'), run: undo });
          }}
        >
          {t('record.delete')}
        </button>
        {sheet === 'score' && <ScoreSheet plan={plan} onClose={close} />}
      </Screen>
    </div>
  );
}

const Section = ({ title, right, children }: { title: ReactNode; right?: ReactNode; children: ReactNode }) => (
  <section className="px-5 pt-6">
    <div className="mb-3 flex min-h-8 items-center justify-between"><h2 className="text-title font-bold">{title}</h2>{right}</div>
    {children}
  </section>
);
