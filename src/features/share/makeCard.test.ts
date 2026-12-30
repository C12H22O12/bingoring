import { expect, it, vi } from 'vitest';
import { DEFAULT_SHARE, type ShareSettings } from '../../domain/plan';
import { makeCard } from './makeCard';

const photo = {} as ImageBitmap;
const decorated: ShareSettings = { ...DEFAULT_SHARE, ratio: '9:16', photoId: 'p1', zoom: 2, dim: false, stamp: false, art: false };
const basic: ShareSettings = { ...DEFAULT_SHARE, ratio: '9:16' };
const broken = () => Promise.reject(new Error('Encoding failed'));

it('keeps the decorated card when only the first try fails', async () => {
  const render = vi.fn(async () => 'card').mockImplementationOnce(broken);
  expect(await makeCard(render, decorated, photo)).toEqual({ card: 'card', settings: decorated, photo, fellBack: false });
  expect(render.mock.calls).toEqual([[decorated, photo], [decorated, photo]]);
});

it('falls back to the basic card in the same ratio when the decorated one keeps failing', async () => {
  const render = vi.fn(async (settings: ShareSettings) => (settings.photoId ? broken() : 'basic'));
  expect(await makeCard(render, decorated, photo)).toEqual({ card: 'basic', settings: basic, photo: null, fellBack: true });
  expect(render).toHaveBeenCalledTimes(3);
});

it('counts a photo, a hidden or moved stamp and hidden art as decoration', async () => {
  const cases: [Partial<ShareSettings>, ImageBitmap | null][] = [[{}, photo], [{ stamp: false }, null], [{ stampAt: { x: 1, y: 1 } }, null], [{ art: false }, null]];
  for (const [edit, bitmap] of cases) {
    const render = vi.fn(async () => 'basic').mockImplementationOnce(broken).mockImplementationOnce(broken);
    expect((await makeCard(render, { ...DEFAULT_SHARE, ...edit }, bitmap)).fellBack).toBe(true);
  }
});

it('gives up after one retry when there is nothing to undo', async () => {
  const render = vi.fn(broken);
  await expect(makeCard(render, basic, null)).rejects.toThrow('Encoding failed');
  expect(render).toHaveBeenCalledTimes(2);
});

it('fails when the basic card fails too', async () => {
  const render = vi.fn(broken);
  await expect(makeCard(render, decorated, photo)).rejects.toThrow('Encoding failed');
  expect(render).toHaveBeenCalledTimes(3);
});
