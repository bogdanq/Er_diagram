import type {
  SceneEvents,
  SceneInput,
} from '../../../../application/scene/scene-model';
import type { DiagramItem } from '../../../../domain/model';
import { DiagramEvents } from './diagram-events';

export type CreateCanvasEvents = (
  canvas: HTMLCanvasElement,
  input: SceneInput,
  onItemSelect: (item: DiagramItem) => void,
) => SceneEvents;

export function prepareCanvasEvents(
  handlers: ConstructorParameters<typeof DiagramEvents>[2],
): CreateCanvasEvents {
  return (canvas, input, onItemSelect) =>
    new DiagramEvents(
      canvas,
      input,
      {
        ...handlers,
        onAction(action, commands) {
          handlers.onAction(action, commands);
          onItemSelect(action.item);
        },
      },
    );
}
