import type { DiagramItem } from '../../../domain/model';

export const HighlightMode = {
  Direct: 'direct',
  Hover: 'hover',
  Paths: 'paths',
} as const;

interface HighlightTarget {
  item: DiagramItem;
  mode: (typeof HighlightMode)[keyof typeof HighlightMode];
}

export function createSelection(
  canvas: HTMLCanvasElement,
  {
    paint,
    paintHover,
  }: {
    paint(target: HighlightTarget | undefined): void;
    paintHover(item: DiagramItem | undefined): void;
  },
) {
  let selected: HighlightTarget | undefined;
  let hovered: DiagramItem | undefined;

  function repaint() {
    const showPaths = selected?.mode === HighlightMode.Paths;
    const target =
      hovered && !showPaths
        ? { item: hovered, mode: HighlightMode.Hover }
        : selected;

    paint(target);
    paintHover(showPaths ? hovered : undefined);
  }

  function updateCursor(item: DiagramItem | undefined) {
    canvas.style.cursor = item ? 'pointer' : 'grab';
  }

  function hover(item?: DiagramItem) {
    updateCursor(item);

    if (item?.type === hovered?.type && item?.id === hovered?.id) return;

    hovered = item;

    if (selected?.mode === HighlightMode.Paths) return paintHover(item);

    repaint();
  }

  function select(item: DiagramItem | undefined) {
    selected = item && { item, mode: HighlightMode.Direct };
  }

  function activate(item: DiagramItem | undefined) {
    select(item);
    hovered = item;
    updateCursor(item);
    repaint();
  }

  function highlightPaths(item: DiagramItem) {
    selected = { item, mode: HighlightMode.Paths };
    repaint();
  }

  return { hover, activate, select, highlightPaths, repaint };
}
