import { Application } from 'pixi.js';
import { SCENE_COLORS } from '../../config/colors';
import { RENDERER } from '../../config/parameters';
import { sceneErrorAfterCleanup } from './scene-error';

export async function createApplication(
  width: number,
  height: number,
): Promise<Application> {
  const app = new Application();

  try {
    await app.init(
      {
        width: Math.max(1, width),
        height: Math.max(1, height),
        preference: RENDERER.preference,
        backgroundAlpha: SCENE_COLORS.backgroundAlpha,
        antialias: RENDERER.antialias,
        autoDensity: true,
        resolution: Math.min(
          RENDERER.maxResolution,
          window.devicePixelRatio || 1,
        ),
        autoStart: false,
        eventFeatures: {
          move: false,
          globalMove: false,
          click: false,
          wheel: false,
        },
      },
    );
  }

  catch (cause) {
    throw sceneErrorAfterCleanup(
      cause,
      () => {
        // Pixi присваивает renderer только после успешной инициализации рендерера.
        if (app.renderer) {
          app.destroy(true, { children: true });
        }

        else {
          app.stage.destroy({ children: true });
        }
      },
    );
  }

  return app;
}
