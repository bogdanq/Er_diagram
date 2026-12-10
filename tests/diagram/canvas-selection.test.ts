import { afterEach, expect, jest, test } from '@jest/globals';
import { table } from './diagram-fixtures';
import { recordPanels, testInput, TestCanvas } from './canvas-fixtures';
import { INPUT } from '../../src/features/diagram-render/config/parameters';
import { DiagramEvents } from '../../src/features/diagram-render/infrastructure/scene/interactions/canvas/diagram-events';
import { prepareCanvasEvents } from '../../src/features/diagram-render/infrastructure/scene/interactions/canvas/prepare-canvas-events';
import { createSceneInput } from '../../src/features/diagram-render/infrastructure/scene/interactions/scene-input';
import { createSelection } from '../../src/features/diagram-render/infrastructure/scene/interactions/selection';
import type { DiagramItem } from '../../src/features/diagram-render/domain/model';

afterEach(() => {
  jest.useRealTimers();
});

test(
  'наведение, выбор элемента и закрытие меню приходят отдельными событиями',
  () => {
    jest.useFakeTimers();
    const first = table('users');
    const second = table('orders');
    const selected: DiagramItem[] = [];
    const canvas = new TestCanvas();
    const { panels, handlers } = recordPanels();
    const createEvents = prepareCanvasEvents(handlers);
    const events = createEvents(
      canvas.element,
      testInput({
        getOrigin: () => ({ x: 0, y: 0 }),
        hoverAt: (at) => at && (at.x < 15 ? first : second),
        selectAt: (at) => (at.x < 40 ? second : undefined),
      }),
      (item) => selected.push(item),
    );

    events.connect();
    canvas.pointer('pointermove');
    jest.advanceTimersByTime(INPUT.hoverDelay - 1);
    expect(panels.hint).toBeUndefined();

    canvas.pointer('pointermove', { clientX: 21 });
    jest.advanceTimersByTime(1);
    const firstHint = panels.hint;
    expect(firstHint).toStrictEqual({ item: first, at: { x: 11, y: 20 } });
    expect(panels.menu).toBeUndefined();
    expect(selected).toStrictEqual([]);

    canvas.pointer('pointerdown');
    canvas.pointer('pointerup');
    expect(panels.menu?.action.item).toBe(second);
    expect(panels.menu?.action.kind).toBe('menu');
    expect(panels.hint).toBe(firstHint);
    expect(selected).toStrictEqual([second]);

    canvas.pointer('pointermove', { clientX: 30 });
    expect(panels.hint).toBeUndefined();
    jest.advanceTimersByTime(INPUT.hoverDelay - 1);
    expect(panels.hint).toBeUndefined();

    const prevented = canvas.pointer('contextmenu', { button: 2, clientX: 30 });
    expect(prevented).toBe(true);
    const rightClickMenu = panels.menu;
    jest.advanceTimersByTime(1);
    expect(panels.hint?.item).toBe(second);
    canvas.pointer('pointerleave');
    expect(panels.hint).toBeUndefined();
    expect(panels.menu).toBe(rightClickMenu);

    panels.menu?.commands.focusCanvas();
    expect(canvas.focusCount).toBe(1);
    canvas.pointer('pointerdown', { clientX: 90 });
    canvas.pointer('pointerup', { clientX: 90 });
    expect(panels.menu).toBeUndefined();
    events.destroy();
  },
);

test(
  'наведение подсвечивает соседей поверх закреплённых путей',
  () => {
    const start = table('start');
    const other = table('other');
    const canvas = new TestCanvas();
    type Paint = Parameters<typeof createSelection>[1]['paint'];
    const paints: Parameters<Paint>[0][] = [];
    const hoverPaints: (DiagramItem | undefined)[] = [];
    const selection = createSelection(
      canvas.element,
      {
        paint: (target) => paints.push(target),
        paintHover: (item) => hoverPaints.push(item),
      },
    );

    const input = createSceneInput(
      {
        camera: {
          ...testInput(),
          getViewport: () => ({ zoom: 1, origin: { x: 0, y: 0 } }),
        },
        screenHeight: () => 600,
        selection,
        hit: (at) => (at.x < 15 ? start : at.x < 40 ? other : undefined),
      },
    );

    const { panels, handlers } = recordPanels();
    const events = new DiagramEvents(
      canvas.element,
      input,
      handlers,
    );

    events.connect();
    canvas.pointer('contextmenu', { button: 2 });
    panels.menu?.commands.highlightPaths(panels.menu.action.item);
    canvas.pointer('pointermove', { clientX: 30 });
    canvas.pointer('pointermove', { clientX: 31 });
    canvas.pointer('pointerleave');
    expect(paints).toStrictEqual([
      { item: start, mode: 'hover' },
      { item: start, mode: 'paths' },
    ]);

    expect(hoverPaints).toStrictEqual([undefined, start, other, undefined]);

    canvas.pointer('pointermove', { clientX: 30 });
    selection.repaint();
    expect(paints.at(-1)).toStrictEqual({ item: start, mode: 'paths' });
    expect(hoverPaints.at(-1)).toBe(other);

    canvas.pointer('contextmenu', { button: 2, clientX: 30 });
    expect(paints.at(-1)).toStrictEqual({ item: other, mode: 'hover' });
    expect(hoverPaints.at(-1)).toBeUndefined();
    canvas.pointer('pointerleave');
    expect(paints.at(-1)).toStrictEqual({ item: other, mode: 'direct' });
    canvas.pointer('contextmenu', { button: 2, clientX: 90 });
    expect(paints.at(-1)).toBeUndefined();
    expect(panels.menu).toBeUndefined();
    events.destroy();
  },
);
