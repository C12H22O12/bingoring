import { useSyncExternalStore } from 'react';

type Toast = { id: number; text: string; action?: { label: string; run: () => void } };
let current: Toast | null = null;
let timer: ReturnType<typeof setTimeout>;
const listeners = new Set<() => void>();

function set(next: Toast | null) {
  current = next;
  listeners.forEach((notify) => notify());
}

export function toast(text: string, action?: Toast['action']) {
  clearTimeout(timer);
  set({ id: Date.now(), text, action });
  timer = setTimeout(() => set(null), action ? 6000 : 3500);
}

export const dismissToast = () => set(null);

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function Toaster() {
  const item = useSyncExternalStore(subscribe, () => current);
  return (
    <div role="status" className="pointer-events-none absolute inset-x-5 bottom-[calc(env(safe-area-inset-bottom)+96px)] z-30">
      {item && (
        <div key={item.id} className="fade-in pointer-events-auto flex min-h-13 items-center gap-3 rounded-12 bg-ink px-4 text-caption text-on-ink shadow-float">
          <span className="flex-1 py-3">{item.text}</span>
          {item.action && (
            <button
              type="button"
              className="min-h-11 flex-none font-bold underline underline-offset-3"
              onClick={() => {
                item.action!.run();
                set(null);
              }}
            >
              {item.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
