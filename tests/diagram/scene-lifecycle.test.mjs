import assert from 'node:assert/strict';
import test from 'node:test';
import { createModuleLoader } from '../module-loader.mjs';

const load = await createModuleLoader();
const { SceneCamera } = await load(
  '/src/features/diagram-render/application/scene/scene-camera.ts',
);

const { screenCenter, toWorld } = await load(
  '/src/features/diagram-render/application/scene/viewport.ts',
);

const { DiagramErrorCode } = await load(
  '/src/features/diagram-render/domain/error.ts',
);

const { sceneErrorAfterCleanup } = await load(
  '/src/features/diagram-render/infrastructure/scene/scene-error.ts',
);

test(
  'при ручном масштабе камера сохраняет центр при ресайзе и игнорирует нулевой размер',
  () => {
    let size = { width: 800, height: 600 };
    const views = [];
    const camera = new SceneCamera(
      {
        getSize: () => size,
        resize: (width, height) => {
          size = { width, height };
        },
      },
      { primaryBounds: { x: 0, y: 0, width: 200, height: 300 } },
      new Map(),
      { onNavigate() {}, onChange: (view) => views.push(view) },
    );

    camera.start();
    camera.zoomBy(1.2);
    const oldCenter = toWorld(screenCenter(size), camera.getViewport());
    camera.resize(0, 100);
    assert.equal(views.length, 2);
    camera.resize(1000, 800);

    assert.deepEqual(
      toWorld(screenCenter(size), camera.getViewport()),
      oldCenter,
    );

    assert.equal(views.length, 3);
  },
);

test(
  'ошибка сцены сохраняет исходный сбой и ошибку очистки',
  () => {
    const failure = new Error('Сцена не запустилась');
    const cleanup = new Error('Сбой освобождения');

    const result = sceneErrorAfterCleanup(failure, () => {
      throw cleanup;
    });

    assert.equal(result.code, DiagramErrorCode.SceneFailed);
    assert.equal(result.message, failure.message);
    assert.ok(result.cause instanceof AggregateError);
    assert.deepEqual(result.cause.errors, [failure, cleanup]);
  },
);
