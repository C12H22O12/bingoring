import { Dialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { t } from '../locales';
import { Icon } from './Icon';
import { iconButton } from './TopBar';

/** Bottom sheet. Render it only while open; focus, Esc and outside taps are handled. */
export function Sheet({ title, subtitle, onClose, children }: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal container={document.getElementById('shell')}>
        <Dialog.Overlay className="fade-in absolute inset-0 z-10 bg-scrim" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            // Focus the sheet, not its first field, so the keyboard stays down.
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus();
          }}
          className="sheet-in absolute inset-x-0 bottom-0 z-20 flex max-h-[88%] flex-col rounded-t-16 bg-bg shadow-sheet outline-none"
        >
          <div className="mx-auto mt-3 h-[5px] w-10 flex-none rounded-full bg-line" />
          <div className="flex flex-none items-start justify-between gap-3 px-5 pt-4 pb-3">
            <div>
              <Dialog.Title className="text-title font-bold">{title}</Dialog.Title>
              {subtitle && <p className="mt-1 text-caption text-ink-muted">{subtitle}</p>}
            </div>
            <Dialog.Close aria-label={t('common.close')} className={`${iconButton} -mt-2 -mr-2.5`}>
              <Icon name="close" />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-1 pb-[max(env(safe-area-inset-bottom),20px)]">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
