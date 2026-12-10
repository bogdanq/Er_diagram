import edges from '../mock-edges.json';
import mockNodes from '../mock-nodes.json';
import type { DiagramNode } from './dataset/domain/model';
import { DatasetPage } from './pages/dataset/DatasetPage';

const nodes = mockNodes as DiagramNode[];

export function App() {
  return <DatasetPage nodes={nodes} edges={edges} />;
}
