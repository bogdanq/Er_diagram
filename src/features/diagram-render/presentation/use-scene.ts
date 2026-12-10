import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { VIEWPORT } from '../config/parameters';
import { errorMessage } from '../../../shared/error-message';
import type { DiagramLayout } from '../application/layout/layout-model';
import type { DiagramScene } from '../application/scene/scene-model';
import type { DiagramItem } from '../domain/model';
import type { CreateCanvasEvents } from '../infrastructure/scene/interactions/canvas/prepare-canvas-events';
import { attachScene } from '../infrastructure/scene/attach-scene';

export const SceneStatus = {
  Loading: 'loading',
  Ready: 'ready',
  Error: 'error',
} as const;

type SceneState =
  | { status: typeof SceneStatus.Loading }
  | {
      status: typeof SceneStatus.Ready;
      layout: DiagramLayout;
      controller: DiagramScene;
    }
  | {
      status: typeof SceneStatus.Error;
      layout: DiagramLayout;
      message: string;
    };

const LOADING: SceneState = { status: SceneStatus.Loading };

export function useScene(
  layout: DiagramLayout | undefined,
  createEvents: CreateCanvasEvents,
  onItemSelect?: (item: DiagramItem) => void,
) {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<SceneState>(LOADING);
  const [zoom, setZoom] = useState<number>(VIEWPORT.initialZoom);
  const selectItem = useEffectEvent((item: DiagramItem) =>
    onItemSelect?.(item),
  );

  useEffect(
    () => {
      const element = host.current;

      if (!element || !layout?.tables.length) {
        setState(LOADING);

        return;
      }

      return attachScene(
        element,
        layout,
        {
          createEvents: (canvas, input) =>
            createEvents(
              canvas,
              input,
              selectItem,
            ),
          onZoom: setZoom,
          onReady: (controller) =>
            setState({ status: SceneStatus.Ready, layout, controller }),
          onError: (reason) =>
            setState(
              {
                status: SceneStatus.Error,
                layout,
                message: errorMessage(reason),
              },
            ),
        },
      );
    },
    [createEvents, layout],
  );

  const current: SceneState =
    'layout' in state && state.layout === layout ? state : LOADING;

  return { host, state: current, zoom };
}
