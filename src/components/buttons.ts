const base =
  'inline-flex min-h-14 items-center justify-center gap-2 rounded-12 px-6 text-center font-bold transition-transform duration-150 active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none';

export const primaryButton = `${base} bg-btn text-btn-fg`;
export const secondaryButton = `${base} bg-fill-subtle text-ink`;
export const smallButton = 'inline-flex min-h-11 items-center justify-center gap-1 rounded-12 bg-fill-subtle px-4 text-caption font-bold text-ink';
export const textButton = 'inline-flex min-h-11 items-center px-1 text-caption underline underline-offset-3';
