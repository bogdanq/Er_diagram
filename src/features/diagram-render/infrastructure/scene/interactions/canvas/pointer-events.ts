import { INPUT } from '../../../../config/parameters';
import type { SceneInput } from '../../../../application/scene/scene-model';
import type { Point } from '../../../../domain/model';

const PRIMARY_BUTTON = 0;

interface Drag {
  pointerId: number;
  start: Point;
  origin: Point;
  moved: boolean;
}

export function createPointerEvents(
  canvas: HTMLCanvasElement,
  input: SceneInput,
  {
    position,
    hover,
    select,
  }: {
    position(event: MouseEvent): Point;
    hover(at: Point): void;
    select(at: Point): void;
  },
) {
  let drag: Drag | undefined;

  function down(event: PointerEvent) {
    if (event.button !== PRIMARY_BUTTON || drag) return;

    canvas.setPointerCapture(event.pointerId);
    drag = {
      pointerId: event.pointerId,
      start: position(event),
      origin: input.getOrigin(),
      moved: false,
    };
  }

  function move(event: PointerEvent) {
    if (drag && drag.pointerId !== event.pointerId) return;

    const at = position(event);

    if (!drag) {
      if (event.pointerType !== 'touch' && event.buttons === 0) {
        hover(at);
      }

      return;
    }

    const dx = at.x - drag.start.x;
    const dy = at.y - drag.start.y;

    if (!drag.moved && Math.hypot(dx, dy) < INPUT.dragThreshold) return;

    if (!drag.moved) {
      drag.moved = true;
      input.startManual();
      canvas.style.cursor = 'grabbing';
    }

    input.panTo({ x: drag.origin.x + dx, y: drag.origin.y + dy });
  }

  function up(event: PointerEvent) {
    if (drag?.pointerId !== event.pointerId) return;

    const { moved } = drag;
    drag = undefined;
    const at = position(event);

    if (!moved) return select(at);

    input.hoverAt(at);
  }

  function cancel(event: PointerEvent) {
    if (drag?.pointerId !== event.pointerId) return;

    drag = undefined;
    input.hoverAt();
  }

  function destroy() {
    const pointerId = drag?.pointerId;
    drag = undefined;

    if (pointerId !== undefined && canvas.hasPointerCapture(pointerId)) {
      canvas.releasePointerCapture(pointerId);
    }
  }

  return { down, move, up, cancel, destroy };
}
