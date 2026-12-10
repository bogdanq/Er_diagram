import { expect, test } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';
import { App } from '../../src/App';
import type { DiagramNode } from '../../src/dataset/domain/model';
import mockNodes from '../../mock-nodes.json';
import mockEdges from '../../mock-edges.json';
import { layoutDiagramWith } from '../../src/features/diagram-render/application/layout/layout-diagram';
import { createConnectionGraph } from '../../src/features/diagram-render/application/scene/connection-graph';

test(
  'приложение рассчитывает раскладку полного набора и сохраняет связи между схемами',
  () => {
    const nodes = mockNodes as DiagramNode[];
    const edges = mockEdges;

    expect(nodes).toHaveLength(20_000);
    expect(edges).toHaveLength(30_099);

    const markup = renderToStaticMarkup(<App />);
    expect(markup).toMatch(/<dt>Связи<\/dt><dd>30099<\/dd>/);
    expect(markup).toMatch(/Загрузка диаграммы/);

    const schemaOf = (id: string) => id.split('.')[0];
    const schemas = [...new Set(nodes.map(({ id }) => schemaOf(id)))].sort();
    const bridges = edges.filter(
      ({ source, target }) => schemaOf(source) !== schemaOf(target),
    );

    const schemaPairs = bridges.map(
      ({ source, target }) => [schemaOf(source), schemaOf(target)],
    );

    const adjacentSchemas = schemas.slice(1).map(
      (schema, index) => [schemas[index], schema],
    );

    expect(schemaPairs).toStrictEqual(adjacentSchemas);

    const layout = layoutDiagramWith(
      nodes,
      edges,
      () => [],
    );

    const start = nodes.find(({ id }) => id === 'mock_schema_001.table_00001');

    if (!start) throw new Error('В наборе отсутствует начальная таблица');

    const { pathsThrough } = createConnectionGraph(layout);
    const highlightedIds = new Set(
      [...pathsThrough(start)].map(({ edge }) => edge.id),
    );

    expect(bridges.every(({ id }) => highlightedIds.has(id))).toBe(true);
  },
);
