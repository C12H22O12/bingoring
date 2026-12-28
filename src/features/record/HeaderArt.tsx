import { StadiumArt } from '../../components/art/StadiumArt';
import type { StadiumId } from '../../domain/stadiums';
import { JAMSIL_LETTERS, JAMSIL_WALL } from '../share/panelArt';

export function HeaderArt({ id }: { id: StadiumId }) {
  if (id !== 'jamsil') return <StadiumArt id={id} className="pointer-events-none absolute right-3 bottom-2 h-28 w-45 opacity-25" />;
  return (
    <svg viewBox="0 0 344 176" aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 h-44 w-86 fill-none stroke-current opacity-25" strokeLinecap="round" strokeLinejoin="round">
      {JAMSIL_WALL.map(({ d, w }) => <path key={d} d={d} strokeWidth={w} />)}
      {JAMSIL_LETTERS.map(({ text, x, y, size }) => (
        <text key={text} transform={`translate(${x} ${y + size * 0.36}) skewY(-8)`} fontSize={size} fontWeight="700" textAnchor="middle" className="fill-current stroke-none">{text}</text>
      ))}
    </svg>
  );
}
