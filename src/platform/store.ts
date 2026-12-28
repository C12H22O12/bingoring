import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { useEffect, useSyncExternalStore } from 'react';
import type { Plan } from '../domain/plan';

/* Everything lives on the device. Memory answers reads; IndexedDB keeps it. */

export type StoredPhoto = { id: string; planId: string; position: number | null; blob: Blob; createdAt: string };
export type Photo = Omit<StoredPhoto, 'blob'> & { url: string };

interface Schema extends DBSchema {
  plans: { key: string; value: Plan };
  photos: { key: string; value: StoredPhoto; indexes: { planId: string } };
}

let db: IDBPDatabase<Schema> | null = null;
let plans: Plan[] = [];
const photos = new Map<string, Photo[]>();
const NO_PHOTOS: Photo[] = [];
const listeners = new Set<() => void>();
let onSaveError: () => void = () => {};

const emit = () => listeners.forEach((notify) => notify());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

async function save(write: (db: IDBPDatabase<Schema>) => Promise<unknown>) {
  try {
    if (!db) throw new Error('No storage');
    await write(db);
    return true;
  } catch (error) {
    console.error(error);
    onSaveError();
    return false;
  }
}

export const setSaveErrorHandler = (handler: () => void) => {
  onSaveError = handler;
};

export async function loadStore() {
  try {
    db = await openDB<Schema>('bingoring', 1, {
      upgrade(database) {
        database.createObjectStore('plans', { keyPath: 'id' });
        database.createObjectStore('photos', { keyPath: 'id' }).createIndex('planId', 'planId');
      },
    });
    const all = await db.getAll('plans');
    plans = all.filter((plan) => !plan.deletedAt);
    // Nothing has been synced yet, so a deleted plan can go for good on the next start.
    for (const plan of all) if (plan.deletedAt) await removeForGood(plan.id);
  } catch (error) {
    console.error(error); // the app still works; the first save tells the user
  }
  emit();
}

async function removeForGood(planId: string) {
  const tx = db!.transaction(['plans', 'photos'], 'readwrite');
  await tx.objectStore('plans').delete(planId);
  for (const key of await tx.objectStore('photos').index('planId').getAllKeys(planId)) await tx.objectStore('photos').delete(key);
  await tx.done;
}

// Plans -------------------------------------------------------------------------

export const usePlans = () => useSyncExternalStore(subscribe, () => plans);
export const usePlan = (id: string | undefined) => usePlans().find((plan) => plan.id === id);
export const getPlans = () => plans;

export function addPlan(plan: Plan) {
  plans = [...plans, plan];
  emit();
  void navigator.storage?.persist?.(); // asks the browser not to clear it
  return save((d) => d.put('plans', plan));
}

export function updatePlan(id: string, edit: (plan: Plan) => Plan) {
  const before = plans.find((plan) => plan.id === id);
  const next = before && edit(before);
  if (!next || next === before) return;
  const stamped = { ...next, updatedAt: new Date().toISOString() };
  plans = plans.map((plan) => (plan.id === id ? stamped : plan));
  emit();
  void save((d) => d.put('plans', stamped));
}

/** Returns an undo. */
export function deletePlan(id: string) {
  const plan = plans.find((item) => item.id === id);
  if (!plan) return () => {};
  plans = plans.filter((item) => item.id !== id);
  emit();
  void save((d) => d.put('plans', { ...plan, deletedAt: new Date().toISOString() }));
  return () => void addPlan(plan);
}

// Photos ------------------------------------------------------------------------

const toPhoto = ({ blob, ...rest }: StoredPhoto): Photo => ({ ...rest, url: URL.createObjectURL(blob) });

async function loadPhotos(planId: string) {
  if (photos.has(planId) || !db) return;
  photos.set(planId, NO_PHOTOS);
  const rows = await db.getAllFromIndex('photos', 'planId', planId);
  if (!rows.length) return;
  photos.set(planId, rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map(toPhoto));
  emit();
}

export function usePhotos(planId: string | undefined) {
  useEffect(() => {
    if (planId) loadPhotos(planId).catch(console.error);
  }, [planId]);
  return useSyncExternalStore(subscribe, () => (planId && photos.get(planId)) || NO_PHOTOS);
}

export async function addPhoto(planId: string, position: number | null, blob: Blob): Promise<Photo | null> {
  const row: StoredPhoto = { id: crypto.randomUUID(), planId, position, blob, createdAt: new Date().toISOString() };
  if (!(await save((d) => d.put('photos', row)))) return null;
  const photo = toPhoto(row);
  photos.set(planId, [...(photos.get(planId) ?? []), photo]);
  emit();
  return photo;
}

export async function deletePhoto(photo: Photo) {
  if (!(await save((d) => d.delete('photos', photo.id)))) return;
  photos.set(photo.planId, (photos.get(photo.planId) ?? []).filter((item) => item.id !== photo.id));
  URL.revokeObjectURL(photo.url);
  emit();
}

export const countPhotos = async () => (db ? db.count('photos') : 0);

export async function clearAll() {
  const ok = await save(async (d) => {
    const tx = d.transaction(['plans', 'photos'], 'readwrite');
    await Promise.all([tx.objectStore('plans').clear(), tx.objectStore('photos').clear(), tx.done]);
  });
  if (!ok) return false;
  for (const list of photos.values()) for (const photo of list) URL.revokeObjectURL(photo.url);
  photos.clear();
  plans = [];
  emit();
  return true;
}
