import { afterEach, expect, it, vi } from 'vitest';
import { createPlan, DEFAULT_SHARE } from '../../domain/plan';
import { renderCard } from './CardCanvas';
import { cardModel } from './cardModel';

afterEach(() => vi.unstubAllGlobals());

it('still makes the file when the fonts cannot be loaded', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const ctx = new Proxy({} as Record<string, unknown>, { get: (own, key: string) => own[key] ?? (() => ({ width: 0 })) });
  const element = () => ({ dataset: {}, remove() {}, getContext: () => ctx, toBlob: (done: (blob: Blob) => void) => done(new Blob(['png'])) });
  vi.stubGlobal('document', { createElement: element, body: { append() {} }, fonts: { load: () => Promise.reject(new Error('NetworkError')), ready: Promise.resolve() } });
  vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: () => '#000000' }));
  vi.stubGlobal('Path2D', class {});
  const plan = createPlan({ stadiumId: 'daegu', visitDate: '2027-04-01', startTime: null, homeTeam: 'samsung', awayTeam: 'lotte', team: 'lotte' });
  expect(await renderCard(cardModel(plan), DEFAULT_SHARE, null, 'card.png')).toMatchObject({ name: 'card.png', size: 3 });
});
