import { expect, test } from '@jest/globals';
import { connection, field, table } from './diagram-fixtures';
import { layoutDiagram, HEADER_HEIGHT } from '../../src/features/diagram-render/layout';
import type { Point } from '../../src/shared/geometry';
import { hitDiagram } from '../../src/features/diagram-render/application/scene/hit-test';
import { distanceSquared } from '../../src/features/diagram-render/domain/geometry';
import { fitViewport, focusTarget, toWorld, visibleArea, zoomAt } from '../../src/features/diagram-render/application/scene/viewport';

test(
  'в режиме обзора выбирает заголовок, а при детализации — атрибут',
  () => {
    const owner = table('a');
    const attribute = field('a.one', 'a');
    const layout = layoutDiagram([owner, attribute], []);

    const header = { x: 5, y: 20 };
    const row = { x: 5, y: HEADER_HEIGHT + 5 };
    const hit = (at: Point, detail: boolean) =>
      hitDiagram(
        at,
        layout,
        { detail, zoom: 1 },
      );

    expect(hit(header, false)).toBe(owner);
    expect(hit(row, false)).toBeUndefined();
    expect(hit(row, true)).toBe(attribute);
  },
);

test(
  'выбирает ближайшую связь и учитывает масштаб при проверке расстояния',
  () => {
    const nodes = [table('a'), table('b')];
    const edge = connection(
      'ab',
      'a',
      'b',
    );

    const layout = layoutDiagram(nodes, [edge]);
    const [start, bend] = layout.edges[0].overview;
    const point = { x: (start.x + bend.x) / 2, y: start.y + 5 };

    const hit = (zoom: number) =>
      hitDiagram(
        point,
        layout,
        { detail: false, zoom },
      );

    expect(hit(1)).toStrictEqual({ ...edge, type: 'edge' });
    expect(hit(2)).toBeUndefined();

    const distance = distanceSquared(
      { x: 3, y: 4 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    );

    expect(distance).toBe(25);
  },
);

test(
  'масштабирование сохраняет мировую точку и ограничивает масштаб',
  () => {
    const anchor = { x: 10, y: 10 };
    const screen = { x: 30, y: 50 };

    const cases = [
      [10, 2.5],
      [0.001, 0.06],
    ];

    for (const [requested, expected] of cases) {
      const viewport = zoomAt({ anchor, zoom: requested }, screen);

      expect(viewport.zoom).toBe(expected);

      const actual = toWorld(screen, viewport);

      expect(Math.abs(actual.x - anchor.x)).toBeLessThan(1e-8);
      expect(Math.abs(actual.y - anchor.y)).toBeLessThan(1e-8);
    }
  },
);

test(
  'вписывает схему в маленькое полотно и обрабатывает запрос на неизвестный элемент',
  () => {
    const size = { width: 1, height: 1 };
    const layout = layoutDiagram([table('a')], []);
    const viewport = fitViewport(layout.bounds, size);
    const entries = { size, endpoints: layout.endpoints, edgeById: new Map() };

    const focus = (id: string) =>
      focusTarget(
        table(id),
        viewport,
        entries,
      );

    expect(Number.isFinite(viewport.origin.x)).toBe(true);
    expect(visibleArea(size, viewport).height).toBeGreaterThan(0);
    expect(focus('missing')).toBeUndefined();
    expect(focus('a')?.zoom).toBe(0.65);
  },
);
