import assert from 'node:assert/strict';
import test from 'node:test';
import { table } from './diagram-fixtures.mjs';
import { createModuleLoader } from '../module-loader.mjs';

const load = await createModuleLoader();
const { DiagramEvents } = await load(
  '/src/features/diagram-render/infrastructure/scene/interactions/canvas/diagram-events.ts',
);

const { INPUT, ZOOM_STEP } = await load(
  '/src/features/diagram-render/config/parameters.ts',
);

const { prepareCanvasEvents } = await load(
  '/src/features/diagram-render/infrastructure/scene/interactions/canvas/prepare-canvas-events.ts',
);

const { createSceneInput } = await load(
  '/src/features/diagram-render/infrastructure/scene/interactions/scene-input.ts',
);

const { createSelection } = await load(
  '/src/features/diagram-render/infrastructure/scene/interactions/selection.ts',
);

class TestCanvas extends EventTarget {
  style = {};
  captured;
  focusCount = 0;

  setAttribute() {}

  setPointerCapture(id) {
    this.captured = id;
  }

  hasPointerCapture(id) {
    return this.captured === id;
  }

  releasePointerCapture() {
    this.captured = undefined;
  }

  getBoundingClientRect() {
    return { left: 10, top: 20 };
  }

  focus() {
    this.focusCount += 1;
  }

  pointer(type, fields = {}) {
    const defaults = {
      button: 0,
      buttons: 0,
      pointerId: 1,
      pointerType: 'mouse',
      clientX: 20,
      clientY: 40,
    };

    const event = Object.assign(
      new Event(type, { cancelable: true }),
      {
        ...defaults,
        ...fields,
      },
    );

    this.dispatchEvent(event);

    return event.defaultPrevented;
  }

  key(key) {
    const event = Object.assign(new Event('keydown', { cancelable: true }), {
      key,
    });

    this.dispatchEvent(event);

    return event.defaultPrevented;
  }
}

function connectedCanvas({ input = {}, handlers = {} } = {}) {
  const canvas = new TestCanvas();
  const events = new DiagramEvents(
    canvas,
    {
      getOrigin: () => ({ x: 100, y: 200 }),
      hoverAt: () => undefined,
      ...input,
    },
    {
      onAction() {},
      onHint() {},
      onHintDismiss() {},
      onMenuDismiss() {},
      ...handlers,
    },
  );

  events.connect();

  return { canvas, events };
}

test(
  'одиночный клик с коротким смещением открывает меню в координатах полотна',
  () => {
    const item = table('users');
    const actions = [];
    const { canvas, events } = connectedCanvas(
      {
        input: { selectAt: () => item },
        handlers: { onAction: (action) => actions.push(action) },
      },
    );

    canvas.pointer('pointerdown');
    canvas.pointer('pointermove', { clientX: 21 });
    assert.deepEqual(actions, []);
    canvas.pointer('pointerup', { clientX: 21 });
    events.destroy();

    assert.deepEqual(actions, [{ item, kind: 'menu', at: { x: 11, y: 20 } }]);
  },
);

test(
  'наведение, выбор элемента и закрытие меню приходят отдельными событиями',
  ({ mock }) => {
    mock.timers.enable({ apis: ['setTimeout'] });
    const first = table('users');
    const second = table('orders');
    const selected = [];
    const canvas = new TestCanvas();
    let hint;
    let menu;
    const createEvents = prepareCanvasEvents(
      {
        onAction(action, commands) {
          menu = { action, commands };
        },
        onHint(item, at) {
          hint = { item, at };
        },
        onHintDismiss() {
          hint = undefined;
        },
        onMenuDismiss() {
          menu = undefined;
        },
      },
    );

    const events = createEvents(
      canvas,
      {
        getOrigin: () => ({ x: 0, y: 0 }),
        hoverAt: (at) => at && (at.x < 15 ? first : second),
        selectAt: (at) => (at.x < 40 ? second : undefined),
      },
      (item) => selected.push(item),
    );

    events.connect();
    canvas.pointer('pointermove');
    mock.timers.tick(INPUT.hoverDelay - 1);
    assert.equal(hint, undefined);

    canvas.pointer('pointermove', { clientX: 21 });
    mock.timers.tick(1);
    const firstHint = hint;
    assert.deepEqual(firstHint, { item: first, at: { x: 11, y: 20 } });
    assert.equal(menu, undefined);
    assert.deepEqual(selected, []);

    canvas.pointer('pointerdown');
    canvas.pointer('pointerup');
    assert.equal(menu.action.item, second);
    assert.equal(menu.action.kind, 'menu');
    assert.equal(hint, firstHint);
    assert.deepEqual(selected, [second]);

    canvas.pointer('pointermove', { clientX: 30 });
    assert.equal(hint, undefined);
    mock.timers.tick(INPUT.hoverDelay - 1);
    assert.equal(hint, undefined);

    assert.ok(canvas.pointer('contextmenu', { button: 2, clientX: 30 }));
    const rightClickMenu = menu;
    mock.timers.tick(1);
    assert.equal(hint.item, second);
    canvas.pointer('pointerleave');
    assert.equal(hint, undefined);
    assert.equal(menu, rightClickMenu);

    menu.commands.focusCanvas();
    assert.equal(canvas.focusCount, 1);
    canvas.pointer('pointerdown', { clientX: 90 });
    canvas.pointer('pointerup', { clientX: 90 });
    assert.equal(menu, undefined);
    events.destroy();
  },
);

test(
  'наведение подсвечивает соседей поверх закреплённых путей',
  () => {
    const start = table('start');
    const other = table('other');
    const canvas = new TestCanvas();
    const paints = [];
    const hoverPaints = [];
    const selection = createSelection(
      canvas,
      {
        paint: (target) => paints.push(target),
        paintHover: (item) => hoverPaints.push(item),
      },
    );

    const input = createSceneInput(
      {
        camera: {},
        selection,
        hit: (at) => (at.x < 15 ? start : at.x < 40 ? other : undefined),
      },
    );

    let menu;
    const events = new DiagramEvents(
      canvas,
      input,
      {
        onAction(action, commands) {
          menu = { action, commands };
        },
        onHint() {},
        onHintDismiss() {},
        onMenuDismiss() {
          menu = undefined;
        },
      },
    );

    events.connect();
    canvas.pointer('contextmenu', { button: 2 });
    menu.commands.highlightPaths(menu.action.item);
    canvas.pointer('pointermove', { clientX: 30 });
    canvas.pointer('pointermove', { clientX: 31 });
    canvas.pointer('pointerleave');
    assert.deepEqual(
      paints,
      [
        { item: start, mode: 'hover' },
        { item: start, mode: 'paths' },
      ],
    );

    assert.deepEqual(hoverPaints, [undefined, start, other, undefined]);

    canvas.pointer('pointermove', { clientX: 30 });
    selection.repaint();
    assert.deepEqual(paints.at(-1), { item: start, mode: 'paths' });
    assert.equal(hoverPaints.at(-1), other);

    canvas.pointer('contextmenu', { button: 2, clientX: 30 });
    assert.deepEqual(paints.at(-1), { item: other, mode: 'hover' });
    assert.equal(hoverPaints.at(-1), undefined);
    canvas.pointer('pointerleave');
    assert.deepEqual(paints.at(-1), { item: other, mode: 'direct' });
    canvas.pointer('contextmenu', { button: 2, clientX: 90 });
    assert.equal(paints.at(-1), undefined);
    assert.equal(menu, undefined);
    events.destroy();
  },
);

test(
  'таймер подсказки сбрасывается при уходе, начале перетаскивания и закрытии сцены',
  ({ mock }) => {
    mock.timers.enable({ apis: ['setTimeout'] });
    const item = table('users');
    const hints = [];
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
    mock.timers.tick(INPUT.hoverDelay);
    assert.deepEqual(hints, []);

    canvas.pointer('pointermove');
    canvas.pointer('pointerdown');
    canvas.pointer('pointermove', { buttons: 1, clientX: 30 });
    mock.timers.tick(INPUT.hoverDelay);
    assert.deepEqual(hints, []);
    canvas.pointer('pointercancel');

    canvas.pointer('pointermove');
    events.dismiss();
    mock.timers.tick(INPUT.hoverDelay);
    assert.deepEqual(hints, []);

    canvas.pointer('pointermove');
    events.destroy();
    mock.timers.tick(INPUT.hoverDelay);
    assert.deepEqual(hints, []);
  },
);

test(
  'перетаскивание игнорирует второй указатель и прекращается при отмене',
  () => {
    const moves = [];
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

    assert.deepEqual(moves, [{ x: 110, y: 210 }]);
    assert.equal(manual, 1);
    assert.equal(hover, 1);
  },
);

test(
  'клавиатура переключает масштаб, а уничтожение снимает подписки и захват',
  () => {
    const values = [];
    const { canvas, events } = connectedCanvas(
      {
        input: {
          zoomBy: (factor) => values.push(factor),
          startManual: () => {},
          panTo: (point) => values.push(point),
        },
      },
    );

    assert.ok(canvas.key('ArrowLeft'));
    assert.ok(canvas.key('='));
    assert.equal(canvas.key('Tab'), false);
    canvas.pointer('pointerdown');
    assert.equal(canvas.captured, 1);
    events.destroy();

    assert.equal(canvas.captured, undefined);
    assert.equal(canvas.key('='), false);
    assert.deepEqual(values, [{ x: 100 + INPUT.panStep, y: 200 }, ZOOM_STEP]);
  },
);
