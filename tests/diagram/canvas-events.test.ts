import { afterEach, expect, jest, test } from '@jest/globals';
import { table } from './diagram-fixtures';
import { connectedCanvas } from './canvas-fixtures';
import { INPUT, ZOOM_STEP } from '../../src/features/diagram-render/config/parameters';
import type { ItemAction } from '../../src/features/diagram-render/application/scene/scene-model';
import type { DiagramItem, Point } from '../../src/features/diagram-render/domain/model';

afterEach(() => {
  jest.useRealTimers();
});

test(
  'одиночный клик с коротким смещением открывает меню в координатах полотна',
  () => {
    const item = table('users');
    const actions: ItemAction[] = [];
    const { canvas, events } = connectedCanvas(
      {
        input: { selectAt: () => item },
        handlers: { onAction: (action) => actions.push(action) },
      },
    );

    canvas.pointer('pointerdown');
    canvas.pointer('pointermove', { clientX: 21 });
    expect(actions).toStrictEqual([]);
    canvas.pointer('pointerup', { clientX: 21 });
    events.destroy();

    expect(actions).toStrictEqual([
      { item, kind: 'menu', at: { x: 11, y: 20 } },
    ]);
  },
);

test(
  'таймер подсказки сбрасывается при уходе, начале перетаскивания и закрытии сцены',
  () => {
    jest.useFakeTimers();
    const item = table('users');
    const hints: DiagramItem[] = [];
    const { canvas, events } = connectedCanvas(
      {
        input: {
          hoverAt: (at) => at && item,
          startManual: () => events.dismiss(),
          panTo() {},
        },
        handlers: { onHint: (item) => hints.push(item) },
      },
    );

    canvas.pointer('pointermove');
    canvas.pointer('pointerleave');
    jest.advanceTimersByTime(INPUT.hoverDelay);
    expect(hints).toStrictEqual([]);

    canvas.pointer('pointermove');
    canvas.pointer('pointerdown');
    canvas.pointer('pointermove', { buttons: 1, clientX: 30 });
    jest.advanceTimersByTime(INPUT.hoverDelay);
    expect(hints).toStrictEqual([]);
    canvas.pointer('pointercancel');

    canvas.pointer('pointermove');
    events.dismiss();
    jest.advanceTimersByTime(INPUT.hoverDelay);
    expect(hints).toStrictEqual([]);

    canvas.pointer('pointermove');
    events.destroy();
    jest.advanceTimersByTime(INPUT.hoverDelay);
    expect(hints).toStrictEqual([]);
  },
);

test(
  'перетаскивание игнорирует второй указатель и прекращается при отмене',
  () => {
    const moves: Point[] = [];
    let manual = 0;
    let hover = 0;
    const { canvas, events } = connectedCanvas(
      {
        input: {
          startManual: () => {
            manual += 1;
          },
          panTo: (point) => moves.push(point),
          hoverAt: () => {
            hover += 1;

            return undefined;
          },
        },
      },
    );

    canvas.pointer('pointerdown');
    canvas.pointer('pointermove', { pointerId: 2, clientX: 50 });
    canvas.pointer('pointermove', { clientX: 30, clientY: 50 });
    canvas.pointer('pointercancel');
    canvas.pointer('pointerup');
    events.destroy();

    expect(moves).toStrictEqual([{ x: 110, y: 210 }]);
    expect(manual).toBe(1);
    expect(hover).toBe(1);
  },
);

test(
  'клавиатура переключает масштаб, а уничтожение снимает подписки и захват',
  () => {
    const values: (Point | number)[] = [];
    const { canvas, events } = connectedCanvas(
      {
        input: {
          zoomBy: (factor) => values.push(factor),
          startManual: () => {},
          panTo: (point) => values.push(point),
        },
      },
    );

    expect(canvas.key('ArrowLeft')).toBeTruthy();
    expect(canvas.key('=')).toBeTruthy();
    expect(canvas.key('Tab')).toBe(false);
    canvas.pointer('pointerdown');
    expect(canvas.captured).toBe(1);
    events.destroy();

    expect(canvas.captured).toBeUndefined();
    expect(canvas.key('=')).toBe(false);
    expect(values).toStrictEqual([
      { x: 100 + INPUT.panStep, y: 200 },
      ZOOM_STEP,
    ]);
  },
);
