import { expect, test } from '@jest/globals';
import { SceneCamera } from '../../src/features/diagram-render/application/scene/scene-camera';
import { screenCenter, toWorld } from '../../src/features/diagram-render/application/scene/viewport';
import type { Viewport } from '../../src/features/diagram-render/application/scene/viewport';
import { layoutDiagram } from '../../src/features/diagram-render/layout';
import { DiagramErrorCode } from '../../src/features/diagram-render/domain/error';
import { sceneErrorAfterCleanup } from '../../src/features/diagram-render/infrastructure/scene/scene-error';

test(
  'при ручном масштабе камера сохраняет центр при ресайзе и игнорирует нулевой размер',
  () => {
    let size = { width: 800, height: 600 };
    const views: Viewport[] = [];
    const camera = new SceneCamera(
      {
        getSize: () => size,
        resize: (width, height) => {
          size = { width, height };
        },
      },
      {
        ...layoutDiagram([], []),
        primaryBounds: { x: 0, y: 0, width: 200, height: 300 },
      },
      new Map(),
      { onNavigate() {}, onChange: (view) => views.push(view) },
    );

    camera.start();
    camera.zoomBy(1.2);
    const oldCenter = toWorld(screenCenter(size), camera.getViewport());
    camera.resize(0, 100);
    expect(views).toHaveLength(2);
    camera.resize(1000, 800);

    const newCenter = toWorld(screenCenter(size), camera.getViewport());
    expect(newCenter).toStrictEqual(oldCenter);

    expect(views).toHaveLength(3);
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

    expect(result.code).toBe(DiagramErrorCode.SceneFailed);
    expect(result.message).toBe(failure.message);
    expect(result.cause).toBeInstanceOf(AggregateError);
    expect(result.cause).toHaveProperty('errors', [failure, cleanup]);
  },
);
