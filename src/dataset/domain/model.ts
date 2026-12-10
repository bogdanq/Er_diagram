export const ItemType = {
  Table: 'table',
  Attribute: 'attribute',
  Edge: 'edge',
} as const;

export interface TableNode {
  id: string;
  type: typeof ItemType.Table;
  label: string;
}

export interface AttributeNode {
  id: string;
  type: typeof ItemType.Attribute;
  label: string;
  parent: string;
  isPrimaryKey?: boolean;
}

export type DiagramNode = TableNode | AttributeNode;

export interface DiagramEdge {
  id: string;
  source: string;
  target: string;
}

export interface DiagramData {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export type DiagramItem =
  DiagramNode | (DiagramEdge & { type: typeof ItemType.Edge });
