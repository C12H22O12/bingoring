import { useState } from 'react';
import { primaryButton } from '../../components/buttons';
import { Field, inputBox } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { Sheet } from '../../components/Sheet';
import { setMemo, type Plan } from '../../domain/plan';
import { t } from '../../locales';
import { deletePhoto, updatePlan, type Photo } from '../../platform/store';
import { PhotoInput } from '../../components/PhotoInput';

const MAX_PHOTOS = 3;

export function NoteSheet({ plan, position, photos, onClose }: { plan: Plan; position: number; photos: Photo[]; onClose: () => void }) {
  const cell = plan.cells[position];
  const [memo, setDraft] = useState(cell.memo);
  const mine = photos.filter((photo) => photo.position === position);
  const save = () => {
    if (memo !== cell.memo) updatePlan(plan.id, (p) => setMemo(p, position, memo));
    onClose();
  };
  return (
    // Closing any way keeps the memo; nobody should lose what they typed.
    <Sheet title={cell.title ?? ''} subtitle={t('note.subtitle')} onClose={save}>
      <form className="grid gap-5" onSubmit={(event) => { event.preventDefault(); save(); }}>
        <div>
          <p className="mb-2 text-caption font-medium">{t('note.photos')}</p>
          <div className="grid grid-cols-3 gap-2">
            {mine.map((photo, i) => (
              <div key={photo.id} className="relative aspect-square overflow-hidden rounded-12">
                <img src={photo.url} alt={t('record.photoAlt', { title: cell.title ?? '' })} className="size-full object-cover" />
                <button type="button" aria-label={t('note.removePhoto', { n: i + 1 })} onClick={() => void deletePhoto(photo)} className="absolute top-0 right-0 grid size-11 place-items-center">
                  <span className="grid size-7 place-items-center rounded-full bg-ink text-on-ink"><Icon name="close" className="size-4 stroke-2" /></span>
                </button>
              </div>
            ))}
            {mine.length < MAX_PHOTOS && (
              <PhotoInput planId={plan.id} position={position} max={MAX_PHOTOS - mine.length} className="grid aspect-square cursor-pointer place-content-center justify-items-center gap-1 rounded-12 border-2 border-line text-caption font-medium">
                <Icon name="plus" />{t('note.addPhoto')}
              </PhotoInput>
            )}
          </div>
        </div>
        <Field label={t('note.memo')}>
          <textarea rows={3} maxLength={1000} className={`${inputBox} h-auto py-3`} placeholder={t('note.placeholder')} value={memo} onChange={(event) => setDraft(event.target.value)} />
        </Field>
        <button type="submit" className={primaryButton}>{t('common.save')}</button>
      </form>
    </Sheet>
  );
}
