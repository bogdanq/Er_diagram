import { EDGE, HEADER_HEIGHT } from '../../config/parameters';
import { distanceSquared, overlaps } from '../../domain/geometry';
import { ItemType } from '../../domain/model';
import type { DiagramItem, Point } from '../../domain/model';
import type { PlacedEdge, PlacedTable } from '../layout/layout-model';
import { attributeIndexAt } from '../layout/table-rows';

export function tableHeight(table: PlacedTable, detail: boolean): number {
  return detail ? table.height : HEADER_HEIGHT;
}

export function edgePath(edge: PlacedEdge, detail: boolean): Point[] {
  return detail ? edge.detail : edge.overview;
}

function hitTable(
  point: Point,
  tables: readonly PlacedTable[],
  detail: boolean,
) {
  for (const table of tables) {
    const x = point.x - table.x;
    const y = point.y - table.y;

    if (x < 0 || x > table.width || y < 0 || y > tableHeight(table, detail)) {
      continue;
    }

    const row = attributeIndexAt(y);

    return (detail ? table.attributes[row] : undefined) ?? table.node;
  }
}

function hitEdge(
  point: Point,
  edges: readonly PlacedEdge[],
  options: { detail: boolean; tolerance: number },
): DiagramItem | undefined {
  const { detail, tolerance } = options;
  const area = {
    x: point.x - tolerance,
    y: point.y - tolerance,
    width: tolerance * 2,
    height: tolerance * 2,
  };

  let bestDistance = tolerance ** 2;
  let closest: PlacedEdge | undefined;

  for (const line of edges) {
    if (!overlaps(line.bounds, area)) {
      continue;
    }

    const points = edgePath(line, detail);

    for (let index = 1; index < points.length; index += 1) {
      const distance = distanceSquared(
        point,
        points[index - 1],
        points[index],
      );

      if (distance < bestDistance) {
        bestDistance = distance;
        closest = line;
      }
    }
  }

  return closest && { ...closest.edge, type: ItemType.Edge };
}

export function hitDiagram(
  point: Point,
  {
    tables,
    edges,
  }: { tables: readonly PlacedTable[]; edges: readonly PlacedEdge[] },
  { detail, zoom }: { detail: boolean; zoom: number },
): DiagramItem | undefined {
  return (
    hitTable(
      point,
      tables,
      detail,
    ) ??
    hitEdge(
      point,
      edges,
      { detail, tolerance: EDGE.hitRadius / zoom },
    )
  );
}
