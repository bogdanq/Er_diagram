import { VIEWPORT } from '../../config/parameters';
import { clamp, rectCenter } from '../../domain/geometry';
import { ItemType } from '../../domain/model';
import type { DiagramItem, Point, Rect } from '../../domain/model';
import type { DiagramLayout, PlacedEdge } from '../layout/layout-model';

export { ZOOM_STEP } from '../../config/parameters';

export type ViewportSize = Pick<Rect, 'width' | 'height'>;

export interface Viewport {
  zoom: number;
  origin: Point;
}

interface CameraTarget {
  zoom: number;
  anchor: Point;
}

export function screenCenter(size: ViewportSize): Point {
  return { x: size.width / 2, y: size.height / 2 };
}

export function zoomAt(target: CameraTarget, center: Point): Viewport {
  const zoom = clamp(
    target.zoom,
    VIEWPORT.minZoom,
    VIEWPORT.maxZoom,
  );

  const { x, y } = target.anchor;

  return { zoom, origin: { x: center.x - x * zoom, y: center.y - y * zoom } };
}

export function toWorld(point: Point, { zoom, origin }: Viewport): Point {
  return { x: (point.x - origin.x) / zoom, y: (point.y - origin.y) / zoom };
}

export function visibleArea(size: ViewportSize, viewport: Viewport): Rect {
  const { zoom, origin } = viewport;
  const margin = VIEWPORT.cullMargin / zoom;

  return {
    x: -origin.x / zoom - margin,
    y: -origin.y / zoom - margin,
    width: size.width / zoom + margin * 2,
    height: size.height / zoom + margin * 2,
  };
}

export function fitViewport(bounds: Rect, size: ViewportSize): Viewport {
  const center = screenCenter(size);
  const padding = Math.min(
    VIEWPORT.fitPadding,
    center.x * VIEWPORT.fitPaddingCenterRatio,
    center.y * VIEWPORT.fitPaddingCenterRatio,
  );

  const zoom = Math.min(
    (size.width - padding * 2) / bounds.width,
    (size.height - padding * 2) / bounds.height,
    VIEWPORT.maxFitZoom,
  );

  return zoomAt({ zoom, anchor: rectCenter(bounds) }, center);
}

export function focusTarget(
  item: DiagramItem,
  viewport: Viewport,
  {
    size,
    endpoints,
    edgeById,
  }: {
    size: ViewportSize;
    endpoints: DiagramLayout['endpoints'];
    edgeById: ReadonlyMap<string, PlacedEdge>;
  },
): CameraTarget | undefined {
  if (item.type === ItemType.Edge) {
    const bounds = edgeById.get(item.id)?.bounds;

    return (
      bounds && {
        zoom: Math.max(viewport.zoom, VIEWPORT.minEdgeZoom),
        anchor: rectCenter(bounds),
      }
    );
  }

  const endpoint = endpoints.get(item.id);

  if (!endpoint) return undefined;

  const { table, offset } = endpoint;
  const zoom = clamp(
    (size.height - VIEWPORT.focusPadding) / table.height,
    VIEWPORT.minTableZoom,
    VIEWPORT.maxTableZoom,
  );

  const y = item.type === ItemType.Table ? table.height / 2 : offset;

  return { zoom, anchor: { x: table.x + table.width / 2, y: table.y + y } };
}
