import { errorMessage } from '../../../shared/error-message';
import type { ItemCommands } from '../application/scene/scene-model';
import { ItemType } from '../domain/model';
import type { DiagramItem } from '../domain/model';
import {
  CLIPBOARD_UNAVAILABLE,
  writeClipboard,
} from '../infrastructure/clipboard';

export function bindItemCommands(
  item: DiagramItem,
  commands: ItemCommands,
  write: (value: string) => Promise<void> = writeClipboard,
) {
  return {
    center() {
      try {
        commands.focus(item);
        commands.focusCanvas();
      }

      catch (reason) {
        return errorMessage(reason);
      }
    },

    highlightPaths() {
      try {
        commands.highlightPaths(item);
      }

      catch (reason) {
        return errorMessage(reason);
      }
    },

    async copy() {
      const value =
        item.type === ItemType.Edge
          ? `${item.source} → ${item.target}`
          : item.id;

      try {
        await write(value);

        return 'Скопировано';
      }

      catch {
        return CLIPBOARD_UNAVAILABLE;
      }
    },
  };
}
