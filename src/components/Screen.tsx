import { useEffect, type ReactNode } from 'react';
import { t } from '../locales';

/** Header, one scrolling area, and an optional fixed bottom. */
export function Screen({ title, header, footer, className = '', children }: {
  title: string; // browser tab and screen readers
  header?: ReactNode;
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    document.title = `${title} · ${t('app.name')}`;
  }, [title]);
  return (
    <>
      {header}
      <main className={`relative flex min-h-0 flex-1 flex-col overflow-y-auto ${className}`}>{children}</main>
      {footer}
    </>
  );
}

export const BottomBar = ({ children }: { children: ReactNode }) => (
  <div className="grid flex-none gap-2 border-t border-line bg-bg px-5 pt-3 pb-[max(env(safe-area-inset-bottom),16px)]">{children}</div>
);
