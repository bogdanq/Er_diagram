import { HEADER_HEIGHT, LAYOUT } from '../../config/parameters';
import { boundsOf } from '../../domain/geometry';
import type { Point } from '../../domain/model';
import type { Endpoint, PlacedEdge, ResolvedEdge } from './layout-model';

function loopPoints(
  right: number,
  ends: { sourceY: number; targetY: number },
  route: readonly Point[],
) {
  const { sourceY, targetY } = ends;
  const { minWidth, rise, inset } = LAYOUT.selfLoop;
  const outside = route.reduce(
    (max, point) => Math.max(max, point.x),
    right + minWidth,
  );

  const top = Math.min(sourceY, targetY) - rise;

  return [
    { x: right, y: sourceY },
    { x: outside, y: sourceY },
    { x: outside, y: top },
    { x: right + inset, y: top },
    { x: right + inset, y: targetY },
    { x: right, y: targetY },
  ];
}

function edgePoints(
  { source, target }: { source: Endpoint; target: Endpoint },
  route: readonly Point[],
  detail: boolean,
): Point[] {
  const sourceY = source.table.y + (detail ? source.offset : HEADER_HEIGHT / 2);
  const targetY = target.table.y + (detail ? target.offset : HEADER_HEIGHT / 2);

  if (source.table === target.table) {
    return loopPoints(
      source.table.x + source.table.width,
      { sourceY, targetY },
      route,
    );
  }

  const toRight = target.table.x >= source.table.x;
  const start = {
    x: source.table.x + (toRight ? source.table.width : 0),
    y: sourceY,
  };

  const end = {
    x: target.table.x + (toRight ? 0 : target.table.width),
    y: targetY,
  };

  const interior = route.slice(1, -1);
  const centerX = (start.x + end.x) / 2;

  return [
    start,
    { x: interior[0]?.x ?? centerX, y: start.y },
    ...(interior.length > 1 ? interior : []),
    { x: interior.at(-1)?.x ?? centerX, y: end.y },
    end,
  ];
}

export function placeEdge(
  connection: ResolvedEdge,
  route: readonly Point[],
): PlacedEdge {
  const overview = edgePoints(
    connection,
    route,
    false,
  );

  const detail = edgePoints(
    connection,
    route,
    true,
  );

  return {
    edge: connection.edge,
    overview,
    detail,
    bounds: boundsOf([...overview, ...detail]),
  };
}
