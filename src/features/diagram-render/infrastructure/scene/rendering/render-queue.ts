import { sceneError } from '../scene-error';

export function createRenderQueue(
  render: () => void,
  onError?: (error: unknown) => void,
) {
  let pendingFrame: number | undefined;

  function request() {
    if (pendingFrame !== undefined) return;

    pendingFrame = requestAnimationFrame(
      () => {
        pendingFrame = undefined;

        try {
          render();
        }

        catch (cause) {
          const error = sceneError(cause);

          if (!onError) {
            throw error;
          }

          onError(error);
        }
      },
    );
  }

  function cancel() {
    if (pendingFrame === undefined) return;

    cancelAnimationFrame(pendingFrame);
    pendingFrame = undefined;
  }

  return { request, cancel };
}
