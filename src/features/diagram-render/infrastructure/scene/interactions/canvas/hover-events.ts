import { INPUT } from '../../../../config/parameters';
import type { SceneInput } from '../../../../application/scene/scene-model';
import type { DiagramItem, Point } from '../../../../domain/model';

export interface HoverHandlers {
  onHint(item: DiagramItem, at: Point): void;
  onHintDismiss(): void;
}

export function createHoverEvents(input: SceneInput, handlers: HoverHandlers) {
  let target: { item: DiagramItem; at: Point } | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function reset() {
    if (!target) return;

    clearTimeout(timer);
    timer = undefined;
    target = undefined;
    handlers.onHintDismiss();
  }

  function update(at?: Point) {
    const item = input.hoverAt(at);

    if (!item || !at) return reset();

    if (target?.item.type === item.type && target.item.id === item.id) {
      target.at = at;

      return;
    }

    reset();
    const hovered = { item, at };
    target = hovered;
    timer = setTimeout(
      () => {
        timer = undefined;
        handlers.onHint(hovered.item, hovered.at);
      },
      INPUT.hoverDelay,
    );
  }

  return { update, reset };
}
