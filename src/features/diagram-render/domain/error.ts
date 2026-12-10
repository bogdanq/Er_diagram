export const DiagramErrorCode = {
  LayoutFailed: 'layout-failed',
  SceneFailed: 'scene-failed',
  ClipboardFailed: 'clipboard-failed',
} as const;

export type DiagramErrorCode =
  (typeof DiagramErrorCode)[keyof typeof DiagramErrorCode];

export class DiagramError extends Error {
  constructor(
    readonly code: DiagramErrorCode,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'DiagramError';
  }
}
