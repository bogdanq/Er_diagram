import type { LayoutEngine } from '../../application/layout/layout-model';
import { DiagramError, DiagramErrorCode } from '../../domain/error';
import { createGraph, graphComponents, readComponent } from './dagre-component';
import type { Graph } from './dagre-component';

const MAX_ARRAY_INDEX = 2 ** 32 - 2;
const SCHEMA_LAYOUT_THRESHOLD = 1_000;

function tableKey(id: string, index: number): string {
  const numericId = Number(id);

  // Сохраняем порядок числовых ID при выборе основной компоненты.
  if (
    Number.isInteger(numericId) &&
    numericId >= 0 &&
    numericId <= MAX_ARRAY_INDEX &&
    String(numericId) === id
  ) {
    return id;
  }

  return `table-${index}`;
}

function schemaOf(tableId: string): string {
  return tableId.slice(0, Math.max(0, tableId.lastIndexOf('.')));
}

function splitLargeComponents(
  graph: Graph,
  nodeIds: ReadonlyMap<string, string>,
): string[][] {
  const groups = graphComponents(graph);
  let split = false;

  for (const group of groups) {
    if (group.length <= SCHEMA_LAYOUT_THRESHOLD) continue;

    const schemas = new Map(
      group.map((key) => [key, schemaOf(nodeIds.get(key) ?? '')]),
    );

    for (const key of group) {
      for (const edge of graph.outEdges(key) ?? []) {
        if (schemas.get(edge.v) === schemas.get(edge.w)) continue;

        // Межсхемные связи получат маршруты после размещения блоков.
        graph.removeEdge(edge);
        split = true;
      }
    }
  }

  return split ? graphComponents(graph) : groups;
}

const arrangeGraph: LayoutEngine = (tables, edges) => {
  const graph = createGraph();
  const nodeKeys = new Map<string, string>();
  const nodeIds = new Map<string, string>();
  const edgeIds = new Map<string, string>();
  const edgeKeys = new Map<string, string>();

  // Dagre хранит ID как ключи объектов и использует служебные разделители.
  for (const { node, width, height } of tables) {
    const key = tableKey(node.id, nodeIds.size);
    nodeIds.set(key, node.id);
    nodeKeys.set(node.id, key);
    graph.setNode(key, { width, height });
  }

  for (const { edge, source, target } of edges) {
    const v = nodeKeys.get(source.table.node.id);
    const w = nodeKeys.get(target.table.node.id);

    if (v === undefined || w === undefined) {
      throw new Error('Не найдена таблица для связи.');
    }

    const name = edgeKeys.get(edge.id) ?? `edge-${edgeIds.size}`;
    edgeKeys.set(edge.id, name);
    edgeIds.set(name, edge.id);
    graph.setEdge({ v, w, name }, {});
  }

  const groups = splitLargeComponents(graph, nodeIds).sort(
    (a, b) => b.length - a.length,
  );

  return groups.map(
    (group) =>
      readComponent(
        graph,
        group,
        { nodeIds, edgeIds },
      ),
  );
};

export const arrangeWithDagre: LayoutEngine = (tables, edges) => {
  try {
    return arrangeGraph(tables, edges);
  }

  catch (cause) {
    throw new DiagramError(
      DiagramErrorCode.LayoutFailed,
      'Не удалось рассчитать расположение схемы.',
      { cause },
    );
  }
};
