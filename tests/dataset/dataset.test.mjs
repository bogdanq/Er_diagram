import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createModuleLoader } from '../module-loader.mjs';

const load = await createModuleLoader();
const { App } = await load('/src/App.tsx');
const { default: mockNodes } = await load('/mock-nodes.json');
const { default: mockEdges } = await load('/mock-edges.json');

const { layoutDiagramWith } = await load(
  '/src/features/diagram-render/application/layout/layout-diagram.ts',
);

const { createConnectionGraph } = await load(
  '/src/features/diagram-render/application/scene/connection-graph.ts',
);

test(
  'приложение рассчитывает раскладку полного набора и сохраняет связи между схемами',
  () => {
    const nodes = mockNodes;
    const edges = mockEdges;

    assert.equal(nodes.length, 20_000);
    assert.equal(edges.length, 30_099);

    const markup = renderToStaticMarkup(createElement(App));
    assert.match(markup, /<dt>Связи<\/dt><dd>30099<\/dd>/);
    assert.match(markup, /Загрузка диаграммы/);

    const schemaOf = (id) => id.split('.')[0];
    const schemas = [...new Set(nodes.map(({ id }) => schemaOf(id)))].sort();
    const bridges = edges.filter(
      ({ source, target }) => schemaOf(source) !== schemaOf(target),
    );

    assert.deepEqual(
      bridges.map(({ source, target }) => [schemaOf(source), schemaOf(target)]),
      schemas.slice(1).map((schema, index) => [schemas[index], schema]),
    );

    const layout = layoutDiagramWith(
      nodes,
      edges,
      () => [],
    );

    const start = nodes.find(({ id }) => id === 'mock_schema_001.table_00001');
    assert.ok(start);

    const { pathsThrough } = createConnectionGraph(layout);
    const highlightedIds = new Set(
      [...pathsThrough(start)].map(({ edge }) => edge.id),
    );

    assert.ok(bridges.every(({ id }) => highlightedIds.has(id)));
  },
);
