import { expect, test } from '@jest/globals';
import { connection, field, table } from './diagram-fixtures';
import { layoutDiagram, HEADER_HEIGHT, ROW_HEIGHT } from '../../src/features/diagram-render/layout';
import { layoutDiagramWith } from '../../src/features/diagram-render/application/layout/layout-diagram';
import { createConnectionGraph } from '../../src/features/diagram-render/application/scene/connection-graph';

test(
  'оставляет пустую схему с нулевыми границами',
  () => {
    const layout = layoutDiagram([], []);

    expect(layout.tables).toStrictEqual([]);
    expect(layout.edges).toStrictEqual([]);
    expect(layout.bounds).toStrictEqual({ x: 0, y: 0, width: 0, height: 0 });
    expect(layout.primaryBounds).toStrictEqual(layout.bounds);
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
        expect(tables).toHaveLength(1);
        expect(resolved.map(({ edge }) => edge.id)).toStrictEqual(['loop']);

        return [];
      },
    );

    expect(layout.tables[0].attributes).toStrictEqual([nodes[0], nodes[2]]);
    const secondRow = layout.endpoints.get('a.two');
    expect(secondRow?.offset).toBe(HEADER_HEIGHT + 1.5 * ROW_HEIGHT);

    expect(layout.endpoints.has('orphan')).toBe(false);
    expect(layout.edges).toHaveLength(1);
    expect(layout.edges[0].detail[0].y).toBe(HEADER_HEIGHT + ROW_HEIGHT / 2);
    expect(layout.edges[0].overview[0].y).toBe(HEADER_HEIGHT / 2);
    expect(layout.edges[0].detail).toHaveLength(6);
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

    const tableIds = layout.tables.map(({ node }) => node.id);
    const edgeIds = layout.edges.map(({ edge }) => edge.id);

    expect(tableIds).toStrictEqual(nodes.map(({ id }) => id));
    expect(edgeIds).toStrictEqual(edges.map(({ id }) => id));

    for (const { x, y } of layout.tables) {
      expect(Number.isFinite(x)).toBe(true);
      expect(Number.isFinite(y)).toBe(true);
    }

    expect(layout.bounds.width).toBeGreaterThan(layout.primaryBounds.width);
  },
);

test(
  'сохраняет выбор основной компоненты для числовых ID',
  () => {
    const layout = layoutDiagram([table('2'), table('1')], []);

    expect(layout.tables[0].x).toBeGreaterThan(layout.primaryBounds.x);
    expect(layout.tables[1].x).toBe(layout.primaryBounds.x);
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

    expect([...relatedTo(owner)]).toStrictEqual(layout.edges);
    expect([...relatedTo(attribute)]).toStrictEqual(layout.edges);
    const edgeItem = { ...edge, type: 'edge' } as const;
    expect([...relatedTo(edgeItem)]).toStrictEqual(layout.edges);
  },
);
