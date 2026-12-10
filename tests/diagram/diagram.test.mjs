import assert from 'node:assert/strict';
import test from 'node:test';
import { connection, field, table } from './diagram-fixtures.mjs';
import { createModuleLoader } from '../module-loader.mjs';

const load = await createModuleLoader();
const { layoutDiagram, HEADER_HEIGHT, ROW_HEIGHT } = await load(
  '/src/features/diagram-render/layout.ts',
);

const { layoutDiagramWith } = await load(
  '/src/features/diagram-render/application/layout/layout-diagram.ts',
);

const { createConnectionGraph } = await load(
  '/src/features/diagram-render/application/scene/connection-graph.ts',
);

test(
  'оставляет пустую схему с нулевыми границами',
  () => {
    const layout = layoutDiagram([], []);

    assert.deepEqual(layout.tables, []);
    assert.deepEqual(layout.edges, []);
    assert.deepEqual(layout.bounds, { x: 0, y: 0, width: 0, height: 0 });
    assert.deepEqual(layout.primaryBounds, layout.bounds);
  },
);

test(
  'оставляет порядок полей, принимает используемый порт компоновки и пропускает висячие связи',
  () => {
    const nodes = [
      field('a.one', 'a'),
      table('a'),
      field('a.two', 'a'),
      field('orphan', 'unknown'),
    ];

    const edges = [
      connection(
        'loop',
        'a.one',
        'a.two',
      ),
      connection(
        'broken',
        'a',
        'unknown',
      ),
    ];

    const layout = layoutDiagramWith(
      Object.freeze(nodes),
      Object.freeze(edges),
      (tables, resolved) => {
        assert.equal(tables.length, 1);
        assert.deepEqual(
          resolved.map(({ edge }) => edge.id),
          ['loop'],
        );

        return [];
      },
    );

    assert.deepEqual(layout.tables[0].attributes, [nodes[0], nodes[2]]);
    assert.equal(
      layout.endpoints.get('a.two').offset,
      HEADER_HEIGHT + 1.5 * ROW_HEIGHT,
    );

    assert.equal(layout.endpoints.has('orphan'), false);
    assert.equal(layout.edges.length, 1);
    assert.equal(layout.edges[0].detail[0].y, HEADER_HEIGHT + ROW_HEIGHT / 2);
    assert.equal(layout.edges[0].overview[0].y, HEADER_HEIGHT / 2);
    assert.equal(layout.edges[0].detail.length, 6);
  },
);

test(
  'размещает служебные ID отдельно от внешних ID и сохраняет параллельные связи',
  () => {
    const nodes = [table('__proto__'), table('constructor'), table('toString')];
    const edges = [
      connection(
        'first',
        '__proto__',
        'constructor',
      ),
      connection(
        'second',
        '__proto__',
        'constructor',
      ),
    ];

    const layout = layoutDiagram(nodes, edges);

    assert.deepEqual(
      layout.tables.map(({ node }) => node.id),
      nodes.map(({ id }) => id),
    );

    assert.deepEqual(
      layout.edges.map(({ edge }) => edge.id),
      edges.map(({ id }) => id),
    );

    assert.ok(
      layout.tables.every(
        ({ x, y }) => Number.isFinite(x) && Number.isFinite(y),
      ),
    );

    assert.ok(layout.bounds.width > layout.primaryBounds.width);
  },
);

test(
  'сохраняет выбор основной компоненты для числовых ID',
  () => {
    const layout = layoutDiagram([table('2'), table('1')], []);

    assert.ok(layout.tables[0].x > layout.primaryBounds.x);
    assert.equal(layout.tables[1].x, layout.primaryBounds.x);
  },
);

test(
  'индексирует связь по ID атрибута, таблицы и самой связи без дубликатов',
  () => {
    const owner = table('a');
    const attribute = field('a.one', 'a');
    const edge = connection(
      'loop',
      'a.one',
      'a',
    );

    const layout = layoutDiagram([owner, attribute], [edge]);
    const { relatedTo } = createConnectionGraph(layout);

    assert.deepEqual([...relatedTo(owner)], layout.edges);
    assert.deepEqual([...relatedTo(attribute)], layout.edges);
    assert.deepEqual([...relatedTo({ ...edge, type: 'edge' })], layout.edges);
  },
);
