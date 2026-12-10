import { ActionKind } from '../../../../application/scene/scene-model';
import type {
  ItemAction,
  ItemCommands,
  SceneEvents,
  SceneInput,
} from '../../../../application/scene/scene-model';
import type { Point } from '../../../../domain/model';
import { createHoverEvents } from './hover-events';
import type { HoverHandlers } from './hover-events';
import { createPointerEvents } from './pointer-events';
import { createViewportEvents } from './viewport-events';

interface EventHandlers extends HoverHandlers {
  onAction(action: ItemAction, commands: ItemCommands): void;
  onMenuDismiss(): void;
}

export class DiagramEvents implements SceneEvents {
  private readonly listeners = new AbortController();
  private readonly hover: ReturnType<typeof createHoverEvents>;
  private readonly pointer: ReturnType<typeof createPointerEvents>;
  private readonly viewport: ReturnType<typeof createViewportEvents>;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly input: SceneInput,
    private readonly handlers: EventHandlers,
  ) {
    this.hover = createHoverEvents(input, handlers);
    this.pointer = createPointerEvents(
      canvas,
      input,
      {
        position: this.position,
        hover: this.hover.update,
        select: this.activate,
      },
    );

    this.viewport = createViewportEvents(input, this.position);
  }

  connect() {
    this.canvas.tabIndex = 0;
    this.canvas.setAttribute(
      'aria-label',
      'Диаграмма. Стрелки перемещают схему, плюс и минус меняют масштаб.',
    );

    this.canvas.style.cursor = 'grab';
    this.listen('pointerdown', this.pointer.down);
    this.listen('pointermove', this.pointer.move);
    this.listen('pointerup', this.pointer.up);
    this.listen('pointercancel', this.pointer.cancel);
    this.listen('lostpointercapture', this.pointer.cancel);
    this.listen('pointerleave', () => this.hover.update());
    this.listen('contextmenu', this.openContextMenu);
    this.listen(
      'wheel',
      this.viewport.wheel,
      { passive: false },
    );

    this.listen('keydown', this.viewport.keyDown);
  }

  dismiss() {
    this.hover.update();
    this.handlers.onMenuDismiss();
  }

  destroy() {
    this.listeners.abort();
    this.hover.reset();
    this.pointer.destroy();
    this.handlers.onMenuDismiss();
  }

  private listen<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (event: HTMLElementEventMap[K]) => void,
    options?: AddEventListenerOptions,
  ) {
    this.canvas.addEventListener(
      type,
      listener,
      {
        ...options,
        signal: this.listeners.signal,
      },
    );
  }

  private position = (event: MouseEvent): Point => {
    const rect = this.canvas.getBoundingClientRect();

    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  private openContextMenu = (event: MouseEvent) => {
    event.preventDefault();
    this.activate(this.position(event));
  };

  private activate = (at: Point) => {
    const item = this.input.selectAt(at);

    if (!item) {
      this.handlers.onMenuDismiss();

      return;
    }

    this.handlers.onAction(
      { item, at, kind: ActionKind.Menu },
      {
        focus: (target) => this.input.focus(target),
        highlightPaths: (target) => this.input.highlightPaths(target),
        focusCanvas: () => this.canvas.focus({ preventScroll: true }),
      },
    );
  };
}
