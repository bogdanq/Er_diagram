import type { DiagramLayout } from '../../application/layout/layout-model';
import type {
  DiagramScene,
  SceneCallbacks,
} from '../../application/scene/scene-model';

import { createApplication } from './application';
import { createScene } from './create-scene';
import { sceneErrorAfterCleanup } from './scene-error';

export interface MountedScene {
  controller: DiagramScene;
  destroy: () => void;
}

export async function mountScene(
  element: HTMLDivElement,
  diagram: DiagramLayout,
  { signal, callbacks }: { signal: AbortSignal; callbacks: SceneCallbacks },
): Promise<MountedScene | undefined> {
  if (signal.aborted) return undefined;

  const app = await createApplication(
    element.clientWidth,
    element.clientHeight,
  );

  let controller: DiagramScene | undefined;
  let observer: ResizeObserver | undefined;
  let destroyed = false;

  function destroy() {
    if (destroyed) return;

    destroyed = true;
    observer?.disconnect();

    try {
      controller?.destroy();
    }

    finally {
      app.destroy(true, { children: true });
    }
  }

  function reportFailure(reason: unknown) {
    const error = sceneErrorAfterCleanup(reason, destroy);

    if (!callbacks.onError) throw error;

    callbacks.onError(error);
  }

  if (signal.aborted) {
    destroy();

    return undefined;
  }

  try {
    element.appendChild(app.canvas);
    const scene = createScene(
      app,
      diagram,
      {
        ...callbacks,
        onError: reportFailure,
      },
    );

    controller = scene;
    observer = new ResizeObserver(
      () => {
        if (destroyed || signal.aborted) return;

        try {
          scene.resize(element.clientWidth, element.clientHeight);
        }

        catch (cause) {
          reportFailure(cause);
        }
      },
    );

    observer.observe(element);

    return { controller: scene, destroy };
  }

  catch (cause) {
    throw sceneErrorAfterCleanup(cause, destroy);
  }
}
