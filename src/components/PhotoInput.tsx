import { useState, type ReactNode } from 'react';
import { t } from '../locales';
import { preparePhoto } from '../platform/photo';
import { addPhoto, type Photo } from '../platform/store';
import { toast } from './Toast';

/** Opens the photo library or camera and keeps a smaller copy on the device. */
export function PhotoInput({ planId, position, max, onAdded, className, children }: {
  planId: string;
  position: number | null;
  max: number;
  onAdded?: (photo: Photo) => void;
  className: string;
  children: ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const pick = async (files: File[]) => {
    setBusy(true);
    try {
      for (const file of files.slice(0, max)) {
        const photo = await addPhoto(planId, position, await preparePhoto(file));
        if (photo) onAdded?.(photo);
      }
    } catch (error) {
      console.error(error);
      toast(t('photo.failed'));
    }
    setBusy(false);
  };
  return (
    <label className={`${className} has-focus-visible:outline-2 has-focus-visible:outline-ink ${busy ? 'opacity-40' : ''}`}>
      <input
        type="file"
        accept="image/*"
        multiple={max > 1}
        disabled={busy}
        className="sr-only"
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = ''; // the same photo can be picked again
          void pick(files);
        }}
      />
      {children}
    </label>
  );
}
