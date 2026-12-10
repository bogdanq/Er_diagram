import { useMemo, useState } from 'react';
import { ItemType } from '../../dataset/domain/model';
import type {
  DiagramItem,
  DiagramNode,
  TableNode,
} from '../../dataset/domain/model';
import type { TableFocusRequest } from '../../features/diagram-render';
import { summarizeDataset } from './dataset-summary';

export function tableIdFor(item: DiagramItem): string | undefined {
  switch (item.type) {
    case ItemType.Table:
      return item.id;
    case ItemType.Attribute:
      return item.parent;
    case ItemType.Edge:
      return undefined;
  }
}

export function useDatasetViewer(nodes: readonly DiagramNode[]) {
  const summary = useMemo(() => summarizeDataset(nodes), [nodes]);
  const [selectedTable, setSelectedTable] = useState<string>();
  const [focusRequest, setFocusRequest] = useState<TableFocusRequest>();

  function focusTable(table: TableNode) {
    setSelectedTable(table.id);
    setFocusRequest({ table });
  }

  function selectItem(item: DiagramItem) {
    setSelectedTable(tableIdFor(item));
  }

  return { summary, selectedTable, focusRequest, focusTable, selectItem };
}
