import type { ReactNode } from 'react';

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="grid justify-items-start gap-4 px-5 py-10">
      <div className="grid gap-2">
        <p className="text-title font-bold">{title}</p>
        {body && <p className="text-ink-muted">{body}</p>}
      </div>
      {action}
    </div>
  );
}
