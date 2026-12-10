import type { DiagramLayout } from '../../application/layout/layout-model';
import type {
  DiagramScene,
  SceneCallbacks,
} from '../../application/scene/scene-model';
import type { MountedScene } from './mount';

type SceneMountCallbacks = SceneCallbacks & {
  onReady(controller: DiagramScene): void;
  onError(reason: unknown): void;
};

export function attachScene(
  element: HTMLDivElement,
  layout: DiagramLayout,
  callbacks: SceneMountCallbacks,
): () => void {
  const lifetime = new AbortController();
  const { signal } = lifetime;
  let mounted: MountedScene | undefined;

  function fail(reason: unknown) {
    if (!signal.aborted) {
      callbacks.onError(reason);
    }
  }

  async function start() {
    const { mountScene } = await import('./mount');
    const result = await mountScene(
      element,
      layout,
      {
        signal,
        callbacks: { ...callbacks, onError: fail },
      },
    );

    if (!result) return;

    if (signal.aborted) {
      result.destroy();

      return;
    }

    mounted = result;
    callbacks.onReady(result.controller);
  }

  void start().catch(fail);

  return () => {
    lifetime.abort();
    mounted?.destroy();
  };
}
