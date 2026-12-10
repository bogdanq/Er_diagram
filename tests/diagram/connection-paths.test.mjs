import assert from 'node:assert/strict';
import test from 'node:test';
import { connection, field, table } from './diagram-fixtures.mjs';
import { createModuleLoader } from '../module-loader.mjs';

const load = await createModuleLoader();
const { layoutDiagramWith } = await load(
  '/src/features/diagram-render/application/layout/layout-diagram.ts',
);

const { createConnectionGraph } = await load(
  '/src/features/diagram-render/application/scene/connection-graph.ts',
);

function indexPaths(nodes, edges) {
  const { pathsThrough } = createConnectionGraph(
    layoutDiagramWith(
      nodes,
      edges,
      () => [],
    ),
  );

  return (item) => [...pathsThrough(item)].map(({ edge }) => edge.id).sort();
}

test(
  'различает пути через таблицу и пути через конкретный атрибут или связь',
  () => {
    const start = table('start');
    const key = field('start.key', 'start');
    const isolated = table('isolated');
    const selected = connection(
      'out',
      'start.key',
      'right.in',
    );

    const paths = indexPaths(
      [
        start,
        key,
        field('start.other', 'start'),
        table('left'),
        field('left.other', 'left'),
        table('root'),
        table('right'),
        field('right.in', 'right'),
        field('right.out', 'right'),
        table('end'),
        table('branch'),
        isolated,
      ],
      [
        { id: 'upstream', source: 'root', target: 'left' },
        { id: 'upstream-other', source: 'root', target: 'left.other' },
        { id: 'in', source: 'left', target: 'start.key' },
        selected,
        { id: 'same-endpoint', source: 'right.in', target: 'end' },
        { id: 'downstream', source: 'right.out', target: 'end' },
        { id: 'other-field', source: 'start.other', target: 'branch' },
        { id: 'reverse-branch', source: 'root', target: 'branch' },
        { id: 'foreign-input', source: 'isolated', target: 'right.in' },
      ],
    );

    const chain = ['in', 'out', 'same-endpoint', 'upstream'];
    assert.deepEqual(
      paths(start),
      [...chain, 'downstream', 'other-field', 'upstream-other'].sort(),
    );

    assert.deepEqual(paths(key), chain);
    assert.deepEqual(paths({ ...selected, type: 'edge' }), chain);
    assert.deepEqual(paths(table('missing')), []);
    assert.deepEqual(paths({ ...selected, id: 'missing', type: 'edge' }), []);
  },
);

test(
  'переходит между полями одной таблицы по заданной связи',
  () => {
    const key = field('start.id', 'start');
    const paths = indexPaths(
      [table('start'), key, field('start.reference_id', 'start'), table('end')],
      [
        { id: 'local', source: key.id, target: 'start.reference_id' },
        { id: 'out', source: 'start.reference_id', target: 'end' },
      ],
    );

    assert.deepEqual(paths(key), ['local', 'out']);
  },
);

test(
  'подсвечивает циклы, петли и параллельные связи по одному разу',
  () => {
    const start = table('start');
    const isolated = table('isolated');
    const paths = indexPaths(
      [start, table('next'), isolated],
      [
        { id: 'first', source: 'start', target: 'next' },
        { id: 'parallel', source: 'start', target: 'next' },
        { id: 'return', source: 'next', target: 'start' },
        { id: 'loop', source: 'next', target: 'next' },
      ],
    );

    assert.deepEqual(paths(start), ['first', 'loop', 'parallel', 'return']);
    assert.deepEqual(paths(isolated), []);
  },
);

test(
  'проходит цикл до выхода и исключает связи в обход выбранного элемента',
  () => {
    const pivot = table('pivot');
    const key = field('pivot.key', pivot.id);
    const selected = { id: 'forward', source: key.id, target: 'next.key' };

    const paths = indexPaths(
      [
        table('root'),
        pivot,
        key,
        field('pivot.other', pivot.id),
        table('next'),
        field('next.key', 'next'),
        table('end'),
        table('foreign'),
      ],
      [
        { id: 'entry', source: 'root', target: key.id },
        selected,
        { id: 'return', source: 'next.key', target: key.id },
        { id: 'exit', source: 'next.key', target: 'end' },
        { id: 'bypass', source: 'root', target: 'end' },
        { id: 'foreign-input', source: 'foreign', target: 'end' },
        { id: 'other-field', source: 'pivot.other', target: 'end' },
      ],
    );

    const expected = ['entry', 'exit', 'forward', 'return'];
    assert.deepEqual(paths(key), expected);
    assert.deepEqual(paths({ ...selected, type: 'edge' }), expected);
    assert.deepEqual(paths(pivot), [...expected, 'other-field'].sort());
  },
);
