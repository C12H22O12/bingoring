/** Ballparks have weak signal, so the app must open without one. See public/sw.js. */
export async function registerOffline() {
  try {
    await navigator.serviceWorker?.register('/sw.js');
    const { active } = await navigator.serviceWorker.ready;
    await document.fonts.ready;
    // Files loaded before the worker took over. The page itself names its code, because the
    // browser's resource list can be incomplete; the list adds the font pieces this page used.
    const code = [...document.querySelectorAll<HTMLScriptElement>('script[src]')].map((el) => el.src);
    const styles = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map((el) => el.href);
    const loaded = performance.getEntriesByType('resource').map((entry) => entry.name);
    const urls = [...code, ...styles, ...loaded].filter((url) => url.startsWith(`${location.origin}/assets/`));
    active?.postMessage({ cache: urls });
  } catch (error) {
    console.error(error); // still works online
  }
}
