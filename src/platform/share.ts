export const canShareFile = (file: File) => Boolean(navigator.canShare?.({ files: [file] }));

/** True when shared, false when the person closed the share sheet. */
export async function shareFile(file: File) {
  try {
    await navigator.share({ files: [file] });
    return true;
  } catch (error) {
    if ((error as DOMException).name === 'AbortError') return false;
    throw error;
  }
}

export function downloadFile(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
