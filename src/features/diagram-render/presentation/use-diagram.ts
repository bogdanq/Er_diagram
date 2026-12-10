import { useEffect, useMemo, useState } from 'react';
import { errorMessage } from '../../../shared/error-message';
import type {
  DiagramEdge,
  DiagramItem,
  DiagramNode,
  Point,
  TableNode,
} from '../domain/model';
import { prepareCanvasEvents } from '../infrastructure/scene/interactions/canvas/prepare-canvas-events';
import { layoutDiagram } from '../layout';
import type { LayoutEngine } from '../layout';
import { bindItemCommands } from './bind-item-commands';
import { SceneStatus, useScene } from './use-scene';

export interface TableFocusRequest {
  table: TableNode;
}

export interface DiagramOptions {
  nodes: readonly DiagramNode[];
  edges: readonly DiagramEdge[];
  arrange?: LayoutEngine;
  focusRequest?: TableFocusRequest;
  onItemSelect?: (item: DiagramItem) => void;
}

function prepareLayout(
  nodes: readonly DiagramNode[],
  edges: readonly DiagramEdge[],
  arrange?: LayoutEngine,
) {
  try {
    const diagram = layoutDiagram(
      nodes,
      edges,
      arrange,
    );

    return { diagram };
  }

  catch (reason) {
    return { layoutError: errorMessage(reason) };
  }
}

interface AnchoredItem {
  item: DiagramItem;
  at: Point;
}

interface SelectedItem extends AnchoredItem {
  actions: ReturnType<typeof bindItemCommands>;
  close(): void;
}

export function useDiagram({
  nodes,
  edges,
  arrange,
  focusRequest,
  onItemSelect,
}: DiagramOptions) {
  const [hint, setHint] = useState<AnchoredItem>();
  const [menu, setMenu] = useState<SelectedItem>();
  const nodesById = useMemo(
    () => new Map(nodes.map((node) => [node.id, node])),
    [nodes],
  );

  const createEvents = useMemo(
    () =>
      prepareCanvasEvents(
        {
          onAction: ({ item, at }, commands) => {
            setMenu({
              item,
              at,
              actions: bindItemCommands(item, commands),
              close() {
                setMenu(undefined);
                commands.focusCanvas();
              },
            });
          },
          onHint: (item, at) => setHint({ item, at }),
          onHintDismiss: () => setHint(undefined),
          onMenuDismiss: () => setMenu(undefined),
        },
      ),
    [],
  );

  // Рассчитываем координаты таблиц и маршруты связей.
  const { diagram, layoutError } = useMemo(
    () =>
      prepareLayout(
        nodes,
        edges,
        arrange,
      ),
    [nodes, edges, arrange],
  );

  // Монтируем сцену Pixi по готовой компоновке после появления контейнера.
  const { host, state, zoom } = useScene(
    diagram,
    createEvents,
    onItemSelect,
  );

  const controller =
    state.status === SceneStatus.Ready ? state.controller : undefined;

  useEffect(
    () => {
      if (controller && focusRequest) {
        controller.focus(focusRequest.table);
      }
    },
    [controller, focusRequest],
  );

  return {
    host,
    state,
    zoom,
    layoutError,
    hasTables: Boolean(diagram?.tables.length),
    nodesById,
    hint,
    menu,
  };
}
