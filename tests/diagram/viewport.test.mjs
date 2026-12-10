import assert from 'node:assert/strict';
import test from 'node:test';
import { connection, field, table } from './diagram-fixtures.mjs';
import { createModuleLoader } from '../module-loader.mjs';

const load = await createModuleLoader();
const { layoutDiagram, HEADER_HEIGHT } = await load(
  '/src/features/diagram-render/layout.ts',
);

const { hitDiagram } = await load(
  '/src/features/diagram-render/application/scene/hit-test.ts',
);

const { distanceSquared } = await load(
  '/src/features/diagram-render/domain/geometry.ts',
);

const { fitViewport, focusTarget, toWorld, visibleArea, zoomAt } = await load(
  '/src/features/diagram-render/application/scene/viewport.ts',
);

test(
  'в режиме обзора выбирает заголовок, а при детализации — атрибут',
  () => {
    const owner = table('a');
    const attribute = field('a.one', 'a');
    const layout = layoutDiagram([owner, attribute], []);

    const overview = { detail: false, zoom: 1 };
    const detail = { detail: true, zoom: 1 };

    assert.equal(
      hitDiagram(
        { x: 5, y: 20 },
        layout,
        overview,
      ),
      owner,
    );

    assert.equal(
      hitDiagram(
        { x: 5, y: HEADER_HEIGHT + 5 },
        layout,
        overview,
      ),
      undefined,
    );

    assert.equal(
      hitDiagram(
        { x: 5, y: HEADER_HEIGHT + 5 },
        layout,
        detail,
      ),
      attribute,
    );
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

    const hit = (zoom) =>
      hitDiagram(
        point,
        layout,
        { detail: false, zoom },
      );

    assert.deepEqual(hit(1), { ...edge, type: 'edge' });
    assert.equal(hit(2), undefined);

    assert.equal(
      distanceSquared(
        { x: 3, y: 4 },
        { x: 0, y: 0 },
        { x: 0, y: 0 },
      ),
      25,
    );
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

      assert.equal(viewport.zoom, expected);

      const actual = toWorld(screen, viewport);

      assert.ok(Math.abs(actual.x - anchor.x) < 1e-8);
      assert.ok(Math.abs(actual.y - anchor.y) < 1e-8);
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

    assert.ok(Number.isFinite(viewport.origin.x));
    assert.ok(visibleArea(size, viewport).height > 0);
    assert.equal(
      focusTarget(
        table('missing'),
        viewport,
        entries,
      ),
      undefined,
    );

    assert.equal(
      focusTarget(
        table('a'),
        viewport,
        entries,
      ).zoom,
      0.65,
    );
  },
);
