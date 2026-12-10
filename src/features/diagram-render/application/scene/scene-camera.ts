import { VIEWPORT } from '../../config/parameters';
import type { DiagramItem, Point, Rect } from '../../domain/model';
import type { DiagramLayout, PlacedEdge } from '../layout/layout-model';
import {
  fitViewport,
  focusTarget,
  screenCenter,
  toWorld,
  zoomAt,
} from './viewport';
import type { Viewport, ViewportSize } from './viewport';

const Framing = { Primary: 'primary', All: 'all', Manual: 'manual' } as const;

interface CameraSurface {
  getSize(): ViewportSize;
  resize(width: number, height: number): void;
}

interface CameraCallbacks {
  onNavigate(): void;
  onChange(viewport: Viewport): void;
}

function isValidDimension(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

export class SceneCamera {
  private viewport: Viewport = {
    zoom: VIEWPORT.initialZoom,
    origin: { x: 0, y: 0 },
  };

  private framing: (typeof Framing)[keyof typeof Framing] = Framing.Primary;

  constructor(
    private readonly surface: CameraSurface,
    private readonly layout: DiagramLayout,
    private readonly edgeById: ReadonlyMap<string, PlacedEdge>,
    private readonly callbacks: CameraCallbacks,
  ) {}

  getViewport = () => this.viewport;

  start = () => this.frame(this.layout.primaryBounds);

  startManual = () => {
    this.framing = Framing.Manual;
    this.callbacks.onNavigate();
  };

  panTo = (origin: Point) => {
    this.update({ ...this.viewport, origin });
  };

  fit = () => {
    this.framing = Framing.All;
    this.frame(this.layout.bounds);
  };

  zoomBy = (factor: number, at = screenCenter(this.surface.getSize())) => {
    if (Number.isNaN(factor)) return;

    this.startManual();
    this.update(
      zoomAt(
        {
          zoom: this.viewport.zoom * factor,
          anchor: toWorld(at, this.viewport),
        },
        at,
      ),
    );
  };

  focus = (item: DiagramItem) => {
    this.startManual();
    const size = this.surface.getSize();
    const target = focusTarget(
      item,
      this.viewport,
      {
        size,
        edgeById: this.edgeById,
        endpoints: this.layout.endpoints,
      },
    );

    if (target) {
      this.update(zoomAt(target, screenCenter(size)));
    }
  };

  resize = (width: number, height: number) => {
    if (!isValidDimension(width) || !isValidDimension(height)) return;

    const oldSize = this.surface.getSize();

    if (width === oldSize.width && height === oldSize.height) return;

    this.surface.resize(width, height);

    if (this.framing === Framing.Manual) {
      const before = screenCenter(oldSize);
      const after = screenCenter(this.surface.getSize());
      this.panTo(
        {
          x: this.viewport.origin.x + after.x - before.x,
          y: this.viewport.origin.y + after.y - before.y,
        },
      );

      return;
    }

    this.frame(
      this.framing === Framing.Primary
        ? this.layout.primaryBounds
        : this.layout.bounds,
    );
  };

  private frame(bounds: Rect) {
    this.callbacks.onNavigate();
    this.update(fitViewport(bounds, this.surface.getSize()));
  }

  private update(next: Viewport) {
    this.viewport = next;
    this.callbacks.onChange(next);
  }
}
