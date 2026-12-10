import { ItemType } from '../../dataset/domain/model';
import type {
  DiagramNode,
  TableNode,
} from '../../dataset/domain/model';

export function summarizeDataset(nodes: readonly DiagramNode[]) {
  const tables: TableNode[] = [];
  const fieldCounts = new Map<string, number>();
  let attributeCount = 0;
  let hasPrimaryKey = false;

  for (const node of nodes) {
    if (node.type === ItemType.Table) {
      tables.push(node);

      continue;
    }

    attributeCount += 1;
    hasPrimaryKey ||= node.isPrimaryKey === true;
    fieldCounts.set(node.parent, (fieldCounts.get(node.parent) ?? 0) + 1);
  }

  const namespace = tables[0]?.id.split('.').slice(0, -1).join('.');

  return { tables, fieldCounts, attributeCount, hasPrimaryKey, namespace };
}
