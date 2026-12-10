import type { Application } from 'pixi.js';
import { EDGE_COLOR } from '../../../config/colors';
import { DETAIL_ZOOM, EDGE } from '../../../config/parameters';
import {
  edgePath,
  hitDiagram,
  tableHeight,
} from '../../../application/scene/hit-test';
import type { DiagramLayout } from '../../../application/layout/layout-model';
import { toWorld, visibleArea } from '../../../application/scene/viewport';
import type { Viewport } from '../../../application/scene/viewport';
import { overlaps } from '../../../domain/geometry';
import type { Point } from '../../../domain/model';
import { paintEdge } from './edge-drawing';
import { createSceneLayers } from './scene-layers';

export function createSceneView(app: Application, diagram: DiagramLayout) {
  const { world, cards, lines, emphasis, hoverEdges, hoverCards } =
    createSceneLayers(app.stage, diagram);

  let detail: boolean | undefined;
  let visibleTables = diagram.tables;
  let visibleEdges = lines;

  function setDetail(showDetail: boolean) {
    detail = showDetail;

    for (const { body, details, overview, overviewTitle } of cards) {
      body.visible = showDetail;
      details.visible = showDetail;
      overview.visible = !showDetail;
      overviewTitle.visible = !showDetail;
    }

    for (const line of lines) {
      line.view.clear();
      paintEdge(
        line.view,
        edgePath(line, showDetail),
        EDGE_COLOR,
        showDetail ? EDGE.detailWidth : EDGE.overviewWidth,
      );
    }
  }

  function update(viewport: Viewport): boolean {
    const showDetail = viewport.zoom >= DETAIL_ZOOM;
    const detailChanged = detail !== showDetail;
    world.scale.set(viewport.zoom);
    world.position.set(viewport.origin.x, viewport.origin.y);

    if (detailChanged) {
      setDetail(showDetail);
    }

    const area = visibleArea(app.screen, viewport);
    visibleTables = [];

    for (const { table, view } of cards) {
      view.visible = overlaps(
        area,
        {
          ...table,
          height: tableHeight(table, showDetail),
        },
      );

      if (view.visible) {
        visibleTables.push(table);
      }
    }

    visibleEdges = lines.filter(
      ({ bounds, view }) => {
        view.visible = overlaps(area, bounds);

        return view.visible;
      },
    );

    return detailChanged;
  }

  function hit(at: Point, viewport: Viewport) {
    return hitDiagram(
      toWorld(at, viewport),
      { tables: visibleTables, edges: visibleEdges },
      { detail: detail ?? false, zoom: viewport.zoom },
    );
  }

  return {
    cards,
    emphasis,
    hoverEdges,
    hoverCards,
    update,
    hit,
    isDetailed: () => detail ?? false,
  };
}
