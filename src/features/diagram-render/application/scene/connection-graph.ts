import { ItemType } from '../../domain/model';
import type { DiagramItem } from '../../domain/model';
import type { DiagramLayout, PlacedEdge } from '../layout/layout-model';

type EndpointSide = 'source' | 'target';

export function createConnectionGraph(diagram: DiagramLayout) {
  const edgeById = new Map(diagram.edges.map((line) => [line.edge.id, line]));
  const incident = new Map<string, Set<PlacedEdge>>();

  function ownerOf(id: string): string {
    return diagram.endpoints.get(id)?.table.node.id ?? id;
  }

  function addConnection(id: string, line: PlacedEdge) {
    const connections = incident.get(id);

    if (connections) {
      connections.add(line);
    }

    else {
      incident.set(id, new Set([line]));
    }
  }

  for (const line of diagram.edges) {
    for (const id of [line.edge.source, line.edge.target]) {
      addConnection(id, line);
      const owner = ownerOf(id);

      if (owner !== id) {
        addConnection(owner, line);
      }
    }
  }

  function relatedTo(item: DiagramItem): Iterable<PlacedEdge> {
    if (item.type !== ItemType.Edge) return incident.get(item.id) ?? [];

    const edge = edgeById.get(item.id);

    return edge ? [edge] : [];
  }

  function followPaths(
    start: string,
    from: EndpointSide,
    vertexFor: (endpointId: string) => string,
    paths: Set<PlacedEdge>,
  ) {
    const to = from === 'source' ? 'target' : 'source';
    const visited = new Set([start]);
    const pending = [start];

    while (pending.length > 0) {
      const id = pending.pop();
      const connections = id === undefined ? undefined : incident.get(id);

      if (!connections) continue;

      for (const line of connections) {
        if (vertexFor(line.edge[from]) !== id) continue;

        paths.add(line);
        const next = vertexFor(line.edge[to]);

        if (visited.has(next)) continue;

        visited.add(next);
        pending.push(next);
      }
    }
  }

  function pathsThrough(item: DiagramItem): ReadonlySet<PlacedEdge> {
    const paths = new Set<PlacedEdge>();
    const vertexFor =
      item.type === ItemType.Table ? ownerOf : (id: string) => id;

    let upstream = item.id;
    let downstream = item.id;

    if (item.type === ItemType.Edge) {
      const line = edgeById.get(item.id);

      if (!line) return paths;

      paths.add(line);
      upstream = line.edge.source;
      downstream = line.edge.target;
    }

    followPaths(
      upstream,
      'target',
      vertexFor,
      paths,
    );

    followPaths(
      downstream,
      'source',
      vertexFor,
      paths,
    );

    return paths;
  }

  return { edgeById, relatedTo, pathsThrough };
}
