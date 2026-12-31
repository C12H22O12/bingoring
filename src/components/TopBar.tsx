import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { t } from '../locales';
import { Icon } from './Icon';

type Props = {
  title: string;
  subtitle?: string;
  backTo?: string;
  right?: ReactNode;
  band?: boolean; // team-coloured
  cardTeam?: string; // data-team value: share card colours, and the page continues them
  className?: string;
};

export const iconButton = 'grid size-11 flex-none place-items-center rounded-full';

export function TopBar({ title, subtitle, backTo, right, band, cardTeam, className = 'bg-bg' }: Props) {
  return (
    <header
      data-team={cardTeam}
      className={`grid flex-none grid-cols-[minmax(44px,1fr)_auto_minmax(44px,1fr)] items-center gap-1 px-2 pt-[env(safe-area-inset-top)] ${cardTeam ? 'card-band' : band ? 'band' : className}`}
    >
      {backTo ? (
        <Link to={backTo} aria-label={t('common.back')} className={iconButton}>
          <Icon name="back" />
        </Link>
      ) : (
        <span />
      )}
      <div className="grid min-h-14 content-center text-center">
        <h1 className="text-body leading-snug font-bold">{title}</h1>
        {subtitle && <p className={`text-caption leading-snug ${band ? '' : 'text-ink-muted'}`}>{subtitle}</p>}
      </div>
      <div className="justify-self-end">{right}</div>
    </header>
  );
}

/** Large left-aligned title for the three tabs. */
export const TabHeader = ({ title }: { title: string }) => (
  <header className="band flex flex-none items-center justify-between pr-2 pl-5 pt-[env(safe-area-inset-top)]">
    <h1 className="flex min-h-14 items-center text-title-lg font-bold">{title}</h1>
    <Link to="/my" aria-label={t('home.my')} className={iconButton}>
      <Icon name="my" />
    </Link>
  </header>
);
