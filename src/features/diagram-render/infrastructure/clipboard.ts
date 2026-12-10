import { DiagramError, DiagramErrorCode } from '../domain/error';

export const CLIPBOARD_UNAVAILABLE = 'Буфер обмена недоступен';

export async function writeClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  }

  catch (cause) {
    throw new DiagramError(
      DiagramErrorCode.ClipboardFailed,
      CLIPBOARD_UNAVAILABLE,
      { cause },
    );
  }
}
