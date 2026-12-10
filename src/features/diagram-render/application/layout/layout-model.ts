import type {
  AttributeNode,
  DiagramEdge,
  Point,
  Rect,
  TableNode,
} from '../../domain/model';

export {
  CARD_WIDTH,
  DETAIL_ZOOM,
  HEADER_HEIGHT,
  ROW_HEIGHT,
} from '../../config/parameters';

export interface PlacedTable extends Rect {
  node: TableNode;
  attributes: AttributeNode[];
}

export interface PlacedEdge {
  edge: DiagramEdge;
  overview: Point[];
  detail: Point[];
  bounds: Rect;
}

export interface Endpoint {
  table: PlacedTable;
  offset: number;
}

export interface ResolvedEdge {
  edge: DiagramEdge;
  source: Endpoint;
  target: Endpoint;
}

export interface DiagramLayout {
  tables: PlacedTable[];
  edges: PlacedEdge[];
  bounds: Rect;
  primaryBounds: Rect;
  endpoints: Map<string, Endpoint>;
}

export interface LayoutComponent {
  size: Pick<Rect, 'width' | 'height'>;
  centers: ReadonlyMap<string, Point>;
  routes: ReadonlyMap<string, Point[]>;
}

export type LayoutEngine = (
  tables: readonly PlacedTable[],
  edges: readonly ResolvedEdge[],
) => readonly LayoutComponent[];
