import 'fake-indexeddb/auto';
import { expect, it, vi } from 'vitest';
import { createPlan, toggleCell } from '../domain/plan';

const input = { stadiumId: 'daegu', visitDate: '2027-04-01', startTime: null, homeTeam: 'samsung', awayTeam: 'lotte', team: null } as const;

/** A fresh module is what a page reload does. */
async function reload() {
  vi.resetModules();
  const store = await import('./store');
  await store.loadStore();
  return store;
}

it('keeps checks and photos after a reload, undoes a delete, and purges deleted plans', async () => {
  let store = await reload();
  const plan = createPlan(input);
  await store.addPlan(plan);
  store.updatePlan(plan.id, (p) => toggleCell(p, 0));
  expect(await store.addPhoto(plan.id, 0, new Blob(['x']))).not.toBeNull();

  store = await reload();
  expect(store.getPlans()[0].cells[0].checkedAt).not.toBeNull();
  expect(await store.countPhotos()).toBe(1);

  store.deletePlan(plan.id)();
  store = await reload();
  expect(store.getPlans()).toHaveLength(1);

  store.deletePlan(plan.id);
  expect(store.getPlans()).toHaveLength(0);
  await reload();
  store = await reload();
  expect([store.getPlans().length, await store.countPhotos()]).toEqual([0, 0]);
});

it('says so when saving fails', async () => {
  vi.resetModules();
  const store = await import('./store'); // storage never opened
  const failed = vi.fn();
  store.setSaveErrorHandler(failed);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(await store.addPlan(createPlan(input))).toBe(false);
  expect(failed).toHaveBeenCalled();
  expect(store.getPlans()).toHaveLength(1); // still usable until the page closes
});
