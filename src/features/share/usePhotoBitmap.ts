import { useEffect, useState } from 'react';

/** Null while there is no photo or it is still decoding. */
export function usePhotoBitmap(url: string | undefined) {
  const [loaded, setLoaded] = useState<{ url: string; bitmap: ImageBitmap } | null>(null);
  useEffect(() => {
    if (!url) return;
    let live = true;
    fetch(url)
      .then((response) => response.blob())
      .then(createImageBitmap)
      .then((bitmap) => live && setLoaded({ url, bitmap }))
      .catch(console.error); // the card falls back to the team colour
    return () => {
      live = false;
    };
  }, [url]);
  return loaded && loaded.url === url ? loaded.bitmap : null;
}
