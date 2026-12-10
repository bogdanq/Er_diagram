import type { Graphics } from 'pixi.js';
import { ACTIVE_COLOR, SCENE_COLORS } from '../../../config/colors';
import { EDGE } from '../../../config/parameters';
import type {
  DiagramLayout,
  PlacedEdge,
  PlacedTable,
} from '../../../application/layout/layout-model';
import { edgePath } from '../../../application/scene/hit-test';
import { ItemType } from '../../../domain/model';
import type { DiagramItem } from '../../../domain/model';
import { drawCardHighlight } from './card/card-highlight';
import { paintEdge } from './edge-drawing';

interface HighlightedCard {
  table: PlacedTable;
  highlight: Graphics;
}

interface HighlightContent {
  item: DiagramItem;
  lines: Iterable<PlacedEdge>;
}

export function createHighlight(
  {
    cards,
    emphasis,
    hoverEdges,
    hoverCards,
  }: {
    cards: readonly HighlightedCard[];
    emphasis: Graphics;
    hoverEdges: Graphics;
    hoverCards: Graphics;
  },
  endpoints: DiagramLayout['endpoints'],
) {
  const cardById = new Map(cards.map((card) => [card.table.node.id, card]));
  const highlighted = new Set<HighlightedCard>();

  function draw(
    { item, lines }: HighlightContent,
    { graphics, detail }: { graphics: Graphics; detail: boolean },
    drawCard: (card: HighlightedCard, nodes: ReadonlySet<string>) => void,
  ) {
    const activeNodes = new Set<string>();

    if (item.type !== ItemType.Edge) {
      activeNodes.add(item.id);
    }

    for (const line of lines) {
      paintEdge(
        graphics,
        edgePath(line, detail),
        ACTIVE_COLOR,
        EDGE.highlightWidth,
      );

      activeNodes.add(line.edge.source);
      activeNodes.add(line.edge.target);
    }

    const activeCards = new Set<HighlightedCard>();

    for (const id of activeNodes) {
      const owner = endpoints.get(id)?.table.node.id;
      const card = owner === undefined ? undefined : cardById.get(owner);

      if (card) {
        activeCards.add(card);
      }
    }

    for (const card of activeCards) {
      drawCard(card, activeNodes);
    }
  }

  function paint(active: HighlightContent | undefined, detail: boolean) {
    emphasis.clear();

    for (const { highlight } of highlighted) {
      highlight.clear();
    }

    highlighted.clear();

    if (!active) return;

    draw(
      active,
      { graphics: emphasis, detail },
      (card, nodes) => {
        highlighted.add(card);
        drawCardHighlight(
          { table: card.table, graphics: card.highlight },
          nodes,
          { detail, color: ACTIVE_COLOR, fill: SCENE_COLORS.highlight },
        );
      },
    );
  }

  function paintHover(active: HighlightContent | undefined, detail: boolean) {
    hoverEdges.clear();
    hoverCards.clear();

    if (!active) return;

    draw(
      active,
      { graphics: hoverEdges, detail },
      ({ table }, nodes) => {
        hoverCards.translateTransform(table.x, table.y);
        drawCardHighlight(
          { table, graphics: hoverCards },
          nodes,
          {
            detail,
            color: ACTIVE_COLOR,
          },
        );

        hoverCards.resetTransform();
      },
    );
  }

  return { paint, paintHover };
}
