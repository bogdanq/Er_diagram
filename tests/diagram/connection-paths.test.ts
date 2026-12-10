import { expect, test } from '@jest/globals';
import { connection, field, table } from './diagram-fixtures';
import type {
  DiagramEdge,
  DiagramItem,
  DiagramNode,
} from '../../src/dataset/domain/model';
import { layoutDiagramWith } from '../../src/features/diagram-render/application/layout/layout-diagram';
import { createConnectionGraph } from '../../src/features/diagram-render/application/scene/connection-graph';

function indexPaths(nodes: DiagramNode[], edges: DiagramEdge[]) {
  const { pathsThrough } = createConnectionGraph(
    layoutDiagramWith(
      nodes,
      edges,
      () => [],
    ),
  );

  return (item: DiagramItem) =>
    [...pathsThrough(item)].map(({ edge }) => edge.id).sort();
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
    const tablePaths = [...chain, 'downstream', 'other-field', 'upstream-other'];
    expect(paths(start)).toStrictEqual(tablePaths.sort());

    expect(paths(key)).toStrictEqual(chain);
    expect(paths({ ...selected, type: 'edge' })).toStrictEqual(chain);
    expect(paths(table('missing'))).toStrictEqual([]);
    const missing = { ...selected, id: 'missing', type: 'edge' } as const;
    expect(paths(missing)).toStrictEqual([]);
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

    expect(paths(key)).toStrictEqual(['local', 'out']);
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

    expect(paths(start)).toStrictEqual(['first', 'loop', 'parallel', 'return']);
    expect(paths(isolated)).toStrictEqual([]);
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
    expect(paths(key)).toStrictEqual(expected);
    expect(paths({ ...selected, type: 'edge' })).toStrictEqual(expected);
    expect(paths(pivot)).toStrictEqual([...expected, 'other-field'].sort());
  },
);
