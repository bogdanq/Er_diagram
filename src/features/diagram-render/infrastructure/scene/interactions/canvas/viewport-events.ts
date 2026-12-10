import { INPUT, ZOOM_STEP } from '../../../../config/parameters';
import type { SceneInput } from '../../../../application/scene/scene-model';
import { clamp } from '../../../../domain/geometry';
import type { Point } from '../../../../domain/model';

const PAN_KEYS = new Map<string, Point>(
  [
    ['ArrowUp', { x: 0, y: INPUT.panStep }],
    ['ArrowDown', { x: 0, y: -INPUT.panStep }],
    ['ArrowLeft', { x: INPUT.panStep, y: 0 }],
    ['ArrowRight', { x: -INPUT.panStep, y: 0 }],
  ],
);

const ZOOM_KEYS = new Map([
  ['+', ZOOM_STEP],
  ['=', ZOOM_STEP],
  ['-', 1 / ZOOM_STEP],
]);

const FIT_KEY = '0';

export function createViewportEvents(
  input: SceneInput,
  position: (event: MouseEvent) => Point,
) {
  function wheel(event: WheelEvent) {
    event.preventDefault();
    const unit =
      event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? INPUT.wheelLineHeight
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? input.screenHeight()
          : 1;

    const delta = clamp(
      event.deltaY * unit,
      -INPUT.maxWheelDelta,
      INPUT.maxWheelDelta,
    );

    input.zoomBy(Math.exp(-delta * INPUT.wheelZoomRate), position(event));
  }

  function keyDown(event: KeyboardEvent) {
    const movement = PAN_KEYS.get(event.key);
    const zoom = ZOOM_KEYS.get(event.key);

    if (movement) {
      input.startManual();
      const { x, y } = input.getOrigin();
      input.panTo({ x: x + movement.x, y: y + movement.y });
    }

    else if (zoom !== undefined) {
      input.zoomBy(zoom);
    }

    else if (event.key === FIT_KEY) {
      input.fit();
    }

    else {
      return;
    }

    event.preventDefault();
  }

  return { wheel, keyDown };
}
