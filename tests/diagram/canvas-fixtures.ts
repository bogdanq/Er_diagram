import { DiagramEvents } from '../../src/features/diagram-render/infrastructure/scene/interactions/canvas/diagram-events';
import type { DiagramItem, Point } from '../../src/features/diagram-render/domain/model';
import type {
  ItemAction,
  ItemCommands,
  SceneInput,
} from '../../src/features/diagram-render/application/scene/scene-model';

type EventHandlers = ConstructorParameters<typeof DiagramEvents>[2];

export class TestCanvas extends EventTarget {
  style = {};
  captured?: number;
  focusCount = 0;

  get element(): HTMLCanvasElement {
    // В этих тестах используются только события, координаты и фокус canvas.
    return this as unknown as HTMLCanvasElement;
  }

  setAttribute() {}

  setPointerCapture(id: number) {
    this.captured = id;
  }

  hasPointerCapture(id: number) {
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

  pointer(type: keyof HTMLElementEventMap, fields: PointerEventInit = {}) {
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

  key(key: string) {
    const event = Object.assign(new Event('keydown', { cancelable: true }), {
      key,
    });

    this.dispatchEvent(event);

    return event.defaultPrevented;
  }
}

export function testInput(overrides: Partial<SceneInput> = {}): SceneInput {
  return {
    getOrigin: () => ({ x: 100, y: 200 }),
    hoverAt: () => undefined,
    selectAt: () => undefined,
    startManual() {},
    panTo() {},
    zoomBy() {},
    fit() {},
    focus() {},
    highlightPaths() {},
    screenHeight: () => 600,
    ...overrides,
  };
}

export function connectedCanvas(options: {
  input?: Partial<SceneInput>;
  handlers?: Partial<EventHandlers>;
}) {
  const canvas = new TestCanvas();
  const events = new DiagramEvents(
    canvas.element,
    testInput(options.input),
    {
      onAction() {},
      onHint() {},
      onHintDismiss() {},
      onMenuDismiss() {},
      ...options.handlers,
    },
  );

  events.connect();

  return { canvas, events };
}

export function recordPanels() {
  const panels: {
    hint?: { item: DiagramItem; at: Point };
    menu?: { action: ItemAction; commands: ItemCommands };
  } = {};

  const handlers: EventHandlers = {
    onAction(action, commands) {
      panels.menu = { action, commands };
    },

    onHint(item, at) {
      panels.hint = { item, at };
    },

    onHintDismiss() {
      panels.hint = undefined;
    },

    onMenuDismiss() {
      panels.menu = undefined;
    },
  };

  return { panels, handlers };
}
