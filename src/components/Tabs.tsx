import type { ReactNode } from 'react';

/** Two or three views of the same screen. */
export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (value: T) => void; items: { value: T; label: ReactNode }[] }) {
  return (
    <div className="flex flex-none gap-6 border-b border-line bg-bg px-5">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-pressed={item.value === value}
          onClick={() => onChange(item.value)}
          className="relative min-h-12 font-medium text-ink-muted aria-pressed:font-bold aria-pressed:text-ink aria-pressed:after:absolute aria-pressed:after:inset-x-0 aria-pressed:after:-bottom-px aria-pressed:after:h-0.5 aria-pressed:after:bg-point-ui"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
