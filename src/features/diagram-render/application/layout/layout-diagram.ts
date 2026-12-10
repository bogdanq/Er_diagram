import {
  CARD_WIDTH,
  HEADER_HEIGHT,
  LAYOUT,
  ROW_HEIGHT,
} from '../../config/parameters';
import { boundsOf, rectCorners } from '../../domain/geometry';
import { ItemType } from '../../domain/model';
import type { DiagramEdge, DiagramNode, Point } from '../../domain/model';
import { placeEdge } from './edge-routing';
import { attributeRowCenter } from './table-rows';
import type {
  DiagramLayout,
  Endpoint,
  LayoutComponent,
  LayoutEngine,
  PlacedTable,
} from './layout-model';

function buildDiagramTables(nodes: readonly DiagramNode[]) {
  const tables = new Map<string, PlacedTable>();
  const endpoints = new Map<string, Endpoint>();

  for (const node of nodes) {
    if (node.type !== ItemType.Table) {
      continue;
    }

    const table = {
      node,
      attributes: [],
      x: 0,
      y: 0,
      width: CARD_WIDTH,
      height: HEADER_HEIGHT,
    };

    tables.set(node.id, table);
    endpoints.set(node.id, { table, offset: HEADER_HEIGHT / 2 });
  }

  for (const node of nodes) {
    if (node.type !== ItemType.Attribute) {
      continue;
    }

    const table = tables.get(node.parent);

    if (!table) {
      continue;
    }

    const offset = attributeRowCenter(table.attributes.length);
    endpoints.set(node.id, { table, offset });
    table.attributes.push(node);
  }

  for (const table of tables.values()) {
    table.height =
      HEADER_HEIGHT +
      Math.max(1, table.attributes.length) * ROW_HEIGHT +
      LAYOUT.bottomPadding;
  }

  return { tables, endpoints };
}

function packComponents(
  components: readonly LayoutComponent[],
  tables: ReadonlyMap<string, PlacedTable>,
) {
  const routes = new Map<string, Point[]>();
  const primary = components[0]?.size;
  let x = 0;
  let y = 0;
  let columnWidth = 0;

  for (const { size, centers, routes: componentRoutes } of components) {
    if (y && primary && y + size.height > primary.height) {
      x += columnWidth + LAYOUT.componentGap;
      y = 0;
      columnWidth = 0;
    }

    for (const [id, center] of centers) {
      const table = tables.get(id);

      if (!table) {
        continue;
      }

      table.x = x + center.x - table.width / 2;
      table.y = y + center.y - table.height / 2;
    }

    for (const [id, points] of componentRoutes) {
      routes.set(
        id,
        points.map((point) => ({ x: point.x + x, y: point.y + y })),
      );
    }

    columnWidth = Math.max(columnWidth, size.width);
    y += size.height + LAYOUT.componentGap;
  }

  return { primaryBounds: primary && { x: 0, y: 0, ...primary }, routes };
}

export function layoutDiagramWith(
  nodes: readonly DiagramNode[],
  edges: readonly DiagramEdge[],
  arrange: LayoutEngine,
): DiagramLayout {
  const { tables: byTable, endpoints } = buildDiagramTables(nodes);
  const tables = [...byTable.values()];

  const resolved = edges.flatMap(
    (edge) => {
      const source = endpoints.get(edge.source);
      const target = endpoints.get(edge.target);

      return source && target ? [{ edge, source, target }] : [];
    },
  );

  const { primaryBounds, routes } = packComponents(
    arrange(tables, resolved),
    byTable,
  );

  const placedEdges = resolved.map(
    (connection) => placeEdge(connection, routes.get(connection.edge.id) ?? []),
  );

  const bounds = boundsOf(
    [
      ...tables.flatMap(rectCorners),
      ...placedEdges.flatMap((edge) => rectCorners(edge.bounds)),
    ],
  );

  return {
    tables,
    edges: placedEdges,
    bounds,
    primaryBounds: primaryBounds ?? bounds,
    endpoints,
  };
}
