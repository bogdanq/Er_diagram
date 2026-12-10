import type { Application } from 'pixi.js';
import { createConnectionGraph } from '../../application/scene/connection-graph';
import type { DiagramLayout } from '../../application/layout/layout-model';
import type {
  DiagramScene,
  SceneCallbacks,
  SceneEvents,
} from '../../application/scene/scene-model';
import { createHighlight } from './rendering/highlight';
import { createRenderQueue } from './rendering/render-queue';
import { createSceneCamera } from './scene-camera';
import { sceneErrorAfterCleanup } from './scene-error';
import { createSceneInput } from './interactions/scene-input';
import { createSceneView } from './rendering/scene-view';
import { createSelection, HighlightMode } from './interactions/selection';

function prepareScene(
  app: Application,
  diagram: DiagramLayout,
  callbacks: SceneCallbacks,
) {
  const view = createSceneView(app, diagram);
  const { edgeById, relatedTo, pathsThrough } = createConnectionGraph(diagram);
  const highlight = createHighlight(view, diagram.endpoints);
  const render = createRenderQueue(() => app.render(), callbacks.onError);
  const selection = createSelection(
    app.canvas,
    {
      paint(target) {
        const active = target && {
          item: target.item,
          lines:
            target.mode === HighlightMode.Paths
              ? pathsThrough(target.item)
              : relatedTo(target.item),
        };

        highlight.paint(active, view.isDetailed());
        render.request();
      },
      paintHover(item) {
        const active = item && { item, lines: relatedTo(item) };
        highlight.paintHover(active, view.isDetailed());
        render.request();
      },
    },
  );

  let events: SceneEvents | undefined;
  const camera = createSceneCamera(
    {
      getSize: () => ({ width: app.screen.width, height: app.screen.height }),
      resize: (width, height) => app.renderer.resize(width, height),
    },
    diagram,
    edgeById,
    {
      onNavigate: () => events?.dismiss(),
      onChange(viewport) {
        if (view.update(viewport)) {
          selection.repaint();
        }

        callbacks.onZoom(viewport.zoom);
        render.request();
      },
    },
  );

  const input = createSceneInput(
    {
      camera,
      selection,
      hit: (at) => view.hit(at, camera.getViewport()),
      screenHeight: () => app.screen.height,
    },
  );

  const controller: DiagramScene = {
    fit: camera.fit,
    focus: input.focus,
    resize: camera.resize,
    zoomBy: camera.zoomBy,
    destroy() {
      try {
        events?.destroy();
      }

      finally {
        render.cancel();
      }
    },
  };

  function start() {
    events = callbacks.createEvents(app.canvas, input);
    events.connect();
    camera.start();
  }

  return { controller, start };
}

export function createScene(
  app: Application,
  diagram: DiagramLayout,
  callbacks: SceneCallbacks,
): DiagramScene {
  let controller: DiagramScene | undefined;

  try {
    const prepared = prepareScene(
      app,
      diagram,
      callbacks,
    );

    controller = prepared.controller;
    prepared.start();

    return controller;
  }

  catch (cause) {
    throw sceneErrorAfterCleanup(cause, () => controller?.destroy());
  }
}
