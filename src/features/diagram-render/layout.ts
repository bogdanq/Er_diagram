import type { LayoutEngine } from './application/layout/layout-model';
import { layoutDiagramWith } from './application/layout/layout-diagram';
import type { DiagramLayout } from './application/layout/layout-model';
import type { DiagramEdge, DiagramNode } from './domain/model';
import { arrangeWithDagre } from './infrastructure/dagre/dagre-layout';

export {
  CARD_WIDTH,
  DETAIL_ZOOM,
  HEADER_HEIGHT,
  ROW_HEIGHT,
} from './application/layout/layout-model';

export type {
  LayoutEngine,
  PlacedEdge,
  PlacedTable,
} from './application/layout/layout-model';

export { boundsOf } from './domain/geometry';
export { arrangeWithDagre };

export function layoutDiagram(
  nodes: readonly DiagramNode[],
  edges: readonly DiagramEdge[],
  arrange: LayoutEngine = arrangeWithDagre,
): DiagramLayout {
  return layoutDiagramWith(
    nodes,
    edges,
    arrange,
  );
}
