import type { DiagramItem, Point } from '../../domain/model';

export const ActionKind = { Menu: 'menu' } as const;

export interface ItemAction {
  item: DiagramItem;
  at: Point;
  kind: typeof ActionKind.Menu;
}

export interface ItemCommands {
  focus(item: DiagramItem): void;
  highlightPaths(item: DiagramItem): void;
  focusCanvas(): void;
}

export interface SceneInput {
  hoverAt(point?: Point): DiagramItem | undefined;
  selectAt(point: Point): DiagramItem | undefined;
  getOrigin(): Point;
  startManual(): void;
  panTo(origin: Point): void;
  zoomBy(factor: number, at?: Point): void;
  fit(): void;
  focus(item: DiagramItem): void;
  highlightPaths(item: DiagramItem): void;
  screenHeight(): number;
}

export interface SceneEvents {
  connect(): void;
  dismiss(): void;
  destroy(): void;
}

export interface SceneCallbacks {
  createEvents(canvas: HTMLCanvasElement, input: SceneInput): SceneEvents;
  onZoom: (zoom: number) => void;
  onError?: (reason: unknown) => void;
}

export interface DiagramScene {
  fit(): void;
  focus(item: DiagramItem): void;
  resize(width: number, height: number): void;
  zoomBy(factor: number, at?: Point): void;
  destroy(): void;
}
