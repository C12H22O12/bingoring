import type { ReactNode } from 'react';

export const inputBox =
  'h-13 w-full min-w-0 appearance-none rounded-12 border border-line-strong bg-bg px-4 text-body placeholder:text-ink-muted disabled:border-line disabled:bg-panel disabled:opacity-100';

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="grid min-w-0 gap-2 text-caption font-medium">
    {label}
    {children}
  </label>
);
