import { DEFAULT_SHARE, type ShareSettings } from '../../domain/plan';

type Render<T> = (settings: ShareSettings, photo: ImageBitmap | null) => Promise<T>;

/** Tries twice, then once more without decoration. Says what was drawn so the preview can match the file. */
export async function makeCard<T>(render: Render<T>, settings: ShareSettings, photo: ImageBitmap | null) {
  const attempt = async (use: ShareSettings, bitmap: ImageBitmap | null, fellBack: boolean) => ({
    card: await render(use, bitmap), settings: use, photo: bitmap, fellBack,
  });
  try {
    return await attempt(settings, photo, false).catch(() => attempt(settings, photo, false));
  } catch (error) {
    const decorated = photo || !settings.stamp || settings.stampAt || !settings.art;
    if (!decorated) throw error;
    console.error(error);
    return attempt({ ...DEFAULT_SHARE, ratio: settings.ratio }, null, true);
  }
}
