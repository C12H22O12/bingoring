import file from '../../content/stadiums.json';
import { stadiumFileSchema } from '../domain/stadiums';

/* Bundled for now. Stage 2 fetches the same file so content can change without an app release. */
export const stadiums = stadiumFileSchema.parse(file).stadiums;
export const findStadium = (id: string | undefined) => stadiums.find((s) => s.id === id);
