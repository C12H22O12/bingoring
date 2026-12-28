import type { ReactNode } from 'react';

export function EmptyState({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="grid flex-1 place-content-center justify-items-center gap-6 px-5 py-12 text-center">
      <p className="text-ink-muted">{children}</p>
      {action}
    </div>
  );
}

export const primaryButton =
  'inline-flex min-h-14 items-center justify-center rounded-12 bg-btn px-6 font-bold text-btn-fg active:scale-[0.96] transition-transform duration-150 motion-reduce:transition-none';
