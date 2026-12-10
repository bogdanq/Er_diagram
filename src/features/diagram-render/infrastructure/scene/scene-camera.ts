import { SceneCamera } from '../../application/scene/scene-camera';

export function createSceneCamera(
  ...args: ConstructorParameters<typeof SceneCamera>
) {
  return new SceneCamera(...args);
}
