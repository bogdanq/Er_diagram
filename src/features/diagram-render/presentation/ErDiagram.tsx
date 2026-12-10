import { DETAIL_ZOOM, ZOOM_STEP } from '../config/parameters';
import { DiagramContextMenu } from '../../../components/diagram-context-menu/DiagramContextMenu';
import { DiagramPopover } from '../../../components/diagram-popover/DiagramPopover';
import { ViewportControls } from '../../../components/viewport-controls/ViewportControls';
import { useDiagram } from './use-diagram';
import type { DiagramOptions } from './use-diagram';
import { SceneStatus } from './use-scene';
import './diagram.css';

function DiagramError({ message }: { message: string }) {
  return (
    <div className="diagram__notice" role="alert">
      <strong>Не удалось открыть диаграмму</strong>
      <span>{message}</span>
    </div>
  );
}

export function ErDiagram(options: DiagramOptions) {
  const {
    host,
    state,
    zoom,
    layoutError,
    hasTables,
    nodesById,
    hint,
    menu,
  } = useDiagram(options);

  return (
    <section className="diagram" aria-label="Полотно ER-диаграммы">
      <div className="diagram__canvas" ref={host} />
      {layoutError !== undefined ? (
        <DiagramError message={layoutError} />
      ) : !hasTables ? (
        <div className="diagram__notice">В схеме пока нет таблиц.</div>
      ) : state.status === SceneStatus.Error ? (
        <DiagramError message={state.message} />
      ) : state.status === SceneStatus.Loading ? (
        <div className="diagram__notice" role="status">
          Загрузка диаграммы…
        </div>
      ) : (
        <>
          {zoom < DETAIL_ZOOM && (
            <div className="diagram__hint">
              Приблизьте, чтобы увидеть атрибуты
            </div>
          )}

          <ViewportControls
            zoom={zoom}
            onZoomOut={() => state.controller.zoomBy(1 / ZOOM_STEP)}
            onZoomIn={() => state.controller.zoomBy(ZOOM_STEP)}
            onFit={state.controller.fit}
          />
          {hint && (
            <DiagramPopover
              key={`hint:${hint.item.type}:${hint.item.id}`}
              item={hint.item}
              at={hint.at}
              nodes={nodesById}
            />
          )}

          {menu && (
            <DiagramContextMenu
              key={`menu:${menu.item.type}:${menu.item.id}`}
              item={menu.item}
              at={menu.at}
              onCenter={menu.actions.center}
              onHighlightPaths={menu.actions.highlightPaths}
              onCopy={menu.actions.copy}
              onClose={menu.close}
            />
          )}
        </>
      )}
    </section>
  );
}
