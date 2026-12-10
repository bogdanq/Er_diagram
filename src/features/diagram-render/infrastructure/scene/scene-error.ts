import { errorMessage } from '../../../../shared/error-message';
import { DiagramError, DiagramErrorCode } from '../../domain/error';

export function sceneError(cause: unknown): DiagramError {
  if (
    cause instanceof DiagramError &&
    cause.code === DiagramErrorCode.SceneFailed
  ) {
    return cause;
  }

  return new DiagramError(
    DiagramErrorCode.SceneFailed,
    errorMessage(cause),
    {
      cause,
    },
  );
}

export function sceneErrorAfterCleanup(
  cause: unknown,
  cleanup: () => void,
): DiagramError {
  try {
    cleanup();
  }

  catch (cleanupError) {
    return new DiagramError(
      DiagramErrorCode.SceneFailed,
      errorMessage(cause),
      {
        cause: new AggregateError([cause, cleanupError]),
      },
    );
  }

  return sceneError(cause);
}
