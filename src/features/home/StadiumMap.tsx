import { Link } from 'react-router';
import { stadiums } from '../../app/content';
import { COASTLINE } from '../../components/art/coastline';
import { StadiumArt } from '../../components/art/StadiumArt';
import type { StadiumId } from '../../domain/stadiums';

/* Positions on the 390 x 456 map. `at` is the ballpark, `pin` where its label hangs. */
const SPOTS: Record<StadiumId, { at: [number, number]; pin: [number, number]; left?: boolean }> = {
  jamsil: { at: [128.8, 94.2], pin: [128.8, 90] },
  gocheok: { at: [115.6, 95.3], pin: [98, 90], left: true },
  munhak: { at: [104.5, 100.2], pin: [88, 134], left: true },
  suwon: { at: [124.8, 111], pin: [124.8, 150] },
  daejeon: { at: [151.7, 189], pin: [151.7, 194] },
  daegu: { at: [232, 226.7], pin: [232, 238] },
  changwon: { at: [225.6, 275.8], pin: [222, 282], left: true },
  sajik: { at: [256.4, 278], pin: [256.4, 326], left: true },
  gwangju: { at: [117, 280.1], pin: [117, 286], left: true },
};

export function StadiumMap() {
  return (
    <div className="relative mx-auto aspect-[390/456] w-full max-w-[420px]">
      <svg viewBox="0 0 390 456" aria-hidden="true" className="absolute inset-0 size-full">
        <path d={COASTLINE} className="fill-bg stroke-line-strong" strokeWidth="1.2" strokeLinejoin="round" />
        <rect x="274" y="400" width="84" height="48" rx="8" className="fill-none stroke-line-strong" strokeDasharray="3 3" />
        <path d="M291 417.6L288 420.1L284.6 417.6L284.1 415.2L285.9 413.1L290.1 411.7L292.2 413.7Z" className="fill-bg stroke-line-strong" strokeWidth="1.2" />
        <circle cx="350.7" cy="436.6" r="1.6" className="fill-bg stroke-line-strong" />
        <circle cx="354" cy="437.2" r="1.6" className="fill-bg stroke-line-strong" />
        {stadiums.map(({ id }) => {
          const { at, pin } = SPOTS[id];
          return <path key={id} d={`M${at}L${pin}`} className="stroke-point-ui" strokeWidth="1.5" />;
        })}
        {stadiums.map(({ id }) => (
          <circle key={id} cx={SPOTS[id].at[0]} cy={SPOTS[id].at[1]} r="3.5" className="fill-point-ui stroke-bg" strokeWidth="1.5" />
        ))}
      </svg>
      {stadiums.map(({ id, name, shortName }) => {
        const { pin, left } = SPOTS[id];
        return (
          <Link
            key={id}
            to={`/stadiums/${id}`}
            aria-label={name}
            style={{ left: `${(pin[0] / 390) * 100}%`, top: `${(pin[1] / 456) * 100}%` }}
            className={`absolute flex h-9 -translate-y-1/2 items-center gap-2 rounded-full bg-bg text-caption font-bold whitespace-nowrap shadow-float after:absolute after:-inset-1 ${left ? 'translate-x-[calc(-100%+14px)] flex-row-reverse pr-1 pl-3' : '-translate-x-3.5 pr-3 pl-1'}`}
          >
            <span className="grid h-7 w-10 place-items-center rounded-full bg-point text-on-point"><StadiumArt id={id} className="h-[19px] w-[30px]" /></span>
            {shortName}
          </Link>
        );
      })}
    </div>
  );
}
