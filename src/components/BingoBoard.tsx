import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { completedLines } from '../domain/board';
import type { Cell } from '../domain/plan';
import { t } from '../locales';
import { Icon } from './Icon';

type Props = {
  cells: Cell[];
  photos?: Partial<Record<number, string>>;
  mode: 'plan' | 'check' | 'record';
  onPress?: (position: number) => void;
  onHold?: (position: number) => void;
};

const HOLD_MS = 550;
const box = 'relative flex aspect-square min-w-0 items-center justify-center overflow-hidden rounded-12 p-2 text-center text-caption leading-snug font-medium transition-colors duration-150 motion-reduce:transition-none';

export function BingoBoard({ cells, photos = {}, mode, onPress, onHold }: Props) {
  const lines = mode === 'plan' ? [] : completedLines(cells);
  return (
    <div className="relative grid grid-cols-3 gap-2">
      {cells.map((cell, position) => {
        if (mode === 'plan') {
          return (
            <button
              key={position}
              type="button"
              onClick={() => onPress?.(position)}
              className={`${box} ${cell.title ? 'bg-fill-subtle' : 'flex-col gap-1 border-2 border-line text-ink-muted'}`}
            >
              {cell.title ?? (
                <>
                  <Icon name="plus" className="size-6 text-point-ui" />
                  {t('plan.pick')}
                </>
              )}
            </button>
          );
        }
        if (!cell.title) return <span key={position} aria-hidden="true" className={`${box} border-2 border-fill-subtle`} />;
        const checked = Boolean(cell.checkedAt);
        const photo = photos[position];
        const look = photo ? 'text-on-ink font-bold' : checked ? 'bg-check text-check-fg font-bold ring-2 ring-check-line ring-inset' : mode === 'record' ? 'border-2 border-fill-subtle text-ink-muted' : 'bg-fill-subtle';
        const content = (
          <>
            {photo && (
              <>
                <img src={photo} alt="" className="absolute inset-0 size-full object-cover" />
                <span className="absolute inset-0 bg-ink/45" />
              </>
            )}
            <span className="relative">{cell.title}</span>
            {photo && checked && <Icon name="check" className="absolute top-2 right-2 size-5 stroke-2" />}
          </>
        );
        if (mode === 'record') return <span key={position} className={`${box} ${look}`}>{content}</span>;
        return (
          <HoldButton key={position} pressed={checked} className={`${box} ${look}`} onPress={() => onPress?.(position)} onHold={() => onHold?.(position)}>
            {content}
          </HoldButton>
        );
      })}
      {lines.map(([a, b, c]) => [[a, b], [b, c]].map(([from, to]) => <Seam key={`${from}-${to}-${a}${c}`} from={from} to={to} />))}
    </div>
  );
}

/** Tap = check, hold (or right click, or Shift+Enter) = photo and memo. */
function HoldButton({ pressed, className, onPress, onHold, children }: {
  pressed: boolean;
  className: string;
  onPress: () => void;
  onHold: () => void;
  children: React.ReactNode;
}) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const held = useRef(false);
  const start = useRef({ x: 0, y: 0 });
  const cancel = () => clearTimeout(timer.current);
  const hold = () => {
    cancel();
    if (held.current) return;
    held.current = true;
    onHold();
  };
  useEffect(() => cancel, []);
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-description={t('check.holdHint')}
      className={`${className} touch-pan-y select-none [-webkit-touch-callout:none]`}
      onPointerDown={(event: PointerEvent) => {
        held.current = false;
        start.current = { x: event.clientX, y: event.clientY };
        cancel();
        if (event.button === 0) timer.current = setTimeout(hold, HOLD_MS);
      }}
      onPointerMove={(event: PointerEvent) => {
        if (Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y) > 10) cancel();
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onPointerLeave={cancel}
      onContextMenu={(event) => {
        event.preventDefault();
        hold();
      }}
      onClick={(event) => {
        if (held.current) held.current = false;
        else if (event.shiftKey) onHold();
        else onPress();
      }}
    >
      {children}
    </button>
  );
}

function Seam({ from, to }: { from: number; to: number }) {
  const [x1, y1, x2, y2] = [from % 3, Math.floor(from / 3), to % 3, Math.floor(to / 3)];
  const diagonal = x1 !== x2 && y1 !== y2;
  const turn = diagonal ? (x1 < x2 ? '-45deg' : '45deg') : x1 === x2 ? '0deg' : '90deg';
  return (
    <svg
      viewBox="0 0 48 16"
      aria-hidden="true"
      className="seam fill-none stroke-current"
      strokeWidth="3"
      strokeLinecap="round"
      style={{ '--cx': (x1 + x2 + 1) / 2, '--cy': (y1 + y2 + 1) / 2, '--turn': turn } as CSSProperties}
    >
      <path d={diagonal ? 'M20 1v14M28 1v14' : 'M6 1l-4 14M17 1l-4 14M28 1l-4 14M39 1l-4 14'} />
    </svg>
  );
}
