import type { SceneCamera } from '../../../application/scene/scene-camera';
import type { SceneInput } from '../../../application/scene/scene-model';
import type { DiagramItem, Point } from '../../../domain/model';
import type { createSelection } from './selection';

export function createSceneInput({
  camera,
  selection,
  hit,
  screenHeight,
}: {
  camera: Pick<
    SceneCamera,
    'getViewport' | 'startManual' | 'panTo' | 'zoomBy' | 'fit' | 'focus'
  >;
  selection: ReturnType<typeof createSelection>;
  hit(at: Point): DiagramItem | undefined;
  screenHeight(): number;
}): SceneInput {
  return {
    hoverAt(at) {
      const item = at && hit(at);
      selection.hover(item);

      return item;
    },
    selectAt(at) {
      const item = hit(at);
      selection.activate(item);

      return item;
    },
    getOrigin: () => camera.getViewport().origin,
    startManual: camera.startManual,
    panTo: camera.panTo,
    zoomBy: camera.zoomBy,
    fit: camera.fit,
    focus(item) {
      selection.select(item);
      camera.focus(item);
      selection.repaint();
    },
    highlightPaths: selection.highlightPaths,
    screenHeight,
  };
}
