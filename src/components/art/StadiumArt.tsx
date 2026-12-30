import type { StadiumId } from '../../domain/stadiums';
import { STADIUM_ART } from './stadiumLines';

export function StadiumArt({ id, className, dashed }: { id: StadiumId; className: string; dashed?: boolean }) {
  return (
    <svg viewBox="0 0 64 40" aria-hidden="true" className={`fill-none stroke-current ${className}`} strokeLinecap="round" strokeLinejoin="round">
      {STADIUM_ART[id].map((d) => (
        <path key={d} d={d} vectorEffect="non-scaling-stroke" strokeWidth="1.5" strokeDasharray={dashed ? '3 3.5' : undefined} />
      ))}
    </svg>
  );
}
