import { Container, Graphics } from 'pixi.js';
import type { DiagramLayout } from '../../../application/layout/layout-model';
import { drawCard } from './card/card';

export function createSceneLayers(stage: Container, diagram: DiagramLayout) {
  const world = new Container({ eventMode: 'none' });
  const edgeLayer = world.addChild(new Container());
  const emphasis = world.addChild(new Graphics());
  const hoverEdges = world.addChild(new Graphics());
  const tableLayer = world.addChild(new Container());
  const hoverCards = world.addChild(new Graphics());
  stage.addChild(world);

  const cards = diagram.tables.map(
    (table) => {
      const card = drawCard(table);
      tableLayer.addChild(card.view);

      return { table, ...card };
    },
  );

  const lines = diagram.edges.map(
    (edge) => {
      const view = new Graphics();
      edgeLayer.addChild(view);

      return { ...edge, view };
    },
  );

  return { world, cards, lines, emphasis, hoverEdges, hoverCards };
}
