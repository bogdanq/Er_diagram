import dagre from '@dagrejs/dagre';
import { LAYOUT } from '../../config/parameters';
import type { LayoutComponent } from '../../application/layout/layout-model';
import { isPoint } from '../../domain/geometry';
import type { Point } from '../../domain/model';

export type Graph = dagre.graphlib.Graph<
  dagre.GraphLabel,
  dagre.NodeConfig,
  { points?: unknown }
>;

export function createGraph(): Graph {
  return new dagre.graphlib.Graph({ multigraph: true });
}

export function graphComponents(graph: Graph): string[][] {
  const visited = new Set<string>();
  const groups: string[][] = [];

  for (const start of graph.nodes()) {
    if (visited.has(start)) continue;

    const group: string[] = [];
    const pending = [start];

    while (pending.length) {
      const key = pending.pop();

      if (key === undefined || visited.has(key)) continue;

      visited.add(key);
      group.push(key);

      // Сохраняем порядок обхода Dagre, обходя сначала исходящие связи.
      const neighbors = [
        ...(graph.successors(key) ?? []),
        ...(graph.predecessors(key) ?? []),
      ];

      for (let index = neighbors.length - 1; index >= 0; index--) {
        const neighbor = neighbors[index];

        if (!visited.has(neighbor)) {
          pending.push(neighbor);
        }
      }
    }

    groups.push(group);
  }

  return groups;
}

export function readComponent(
  graph: Graph,
  group: readonly string[],
  {
    nodeIds,
    edgeIds,
  }: {
    nodeIds: ReadonlyMap<string, string>;
    edgeIds: ReadonlyMap<string, string>;
  },
): LayoutComponent {
  const component = createGraph();
  component.setGraph({ ...LAYOUT.dagre });

  for (const key of group) {
    component.setNode(key, graph.node(key));
  }

  for (const key of group) {
    for (const edge of graph.outEdges(key) ?? []) {
      component.setEdge(edge, {});
    }
  }

  dagre.layout(component);
  const { width, height } = component.graph();

  if (
    width === undefined ||
    height === undefined ||
    !Number.isFinite(width) ||
    !Number.isFinite(height)
  ) {
    throw new Error('Dagre вернул некорректный размер компонента.');
  }

  const centers = new Map<string, Point>();
  const routes = new Map<string, Point[]>();

  for (const key of group) {
    const id = nodeIds.get(key);
    const point: unknown = component.node(key);

    if (id === undefined || !isPoint(point)) {
      throw new Error('Dagre вернул некорректную позицию таблицы.');
    }

    centers.set(id, { x: point.x, y: point.y });
  }

  for (const key of component.edges()) {
    const id = key.name === undefined ? undefined : edgeIds.get(key.name);
    const points = component.edge(key).points;

    if (id === undefined || !Array.isArray(points) || !points.every(isPoint)) {
      throw new Error('Dagre вернул некорректный маршрут связи.');
    }

    routes.set(id, points);
  }

  return { size: { width, height }, centers, routes };
}
