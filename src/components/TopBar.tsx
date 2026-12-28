import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { t } from '../locales';
import { Icon } from './Icon';

export function TopBar({ title, backTo, right }: { title: string; backTo?: string; right?: ReactNode }) {
  return (
    <header className="grid min-h-13 flex-none grid-cols-[44px_1fr_44px] items-center gap-1 bg-bg px-2">
      {backTo ? (
        <Link to={backTo} aria-label={t('common.back')} className="grid size-11 place-items-center">
          <Icon name="back" />
        </Link>
      ) : (
        <span />
      )}
      <h1 className="text-center text-body font-bold">{title}</h1>
      {right ?? <span />}
    </header>
  );
}
