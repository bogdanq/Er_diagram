import { DatasetHeader } from '../../components/dataset-header/DatasetHeader';
import { DatasetStatus } from '../../components/dataset-status/DatasetStatus';
import { TableNavigation } from '../../components/table-navigation/TableNavigation';
import type { DiagramData } from '../../dataset/domain/model';
import { ErDiagram } from '../../features/diagram-render';
import type { LayoutEngine } from '../../features/diagram-render';
import { useDatasetViewer } from './use-dataset-viewer';
import './workspace.css';

interface DatasetPageProps extends DiagramData {
  arrange?: LayoutEngine;
}

export function DatasetPage({ nodes, edges, arrange }: DatasetPageProps) {
  const {
    summary,
    selectedTable,
    focusRequest,
    focusTable,
    selectItem,
  } = useDatasetViewer(nodes);

  const {
    tables,
    fieldCounts,
    attributeCount,
    hasPrimaryKey,
    namespace,
  } = summary;

  return (
    <main className="workspace">
      <DatasetHeader
        namespace={namespace}
        tableCount={tables.length}
        attributeCount={attributeCount}
        edgeCount={edges.length}
      />

      <div className="work-area">
        <TableNavigation
          tables={tables}
          fieldCounts={fieldCounts}
          selectedTable={selectedTable}
          onFocus={focusTable}
        />
        <ErDiagram
          nodes={nodes}
          edges={edges}
          arrange={arrange}
          focusRequest={focusRequest}
          onItemSelect={selectItem}
        />
      </div>

      <DatasetStatus
        missingPrimaryKeys={attributeCount > 0 && !hasPrimaryKey}
      />
    </main>
  );
}
