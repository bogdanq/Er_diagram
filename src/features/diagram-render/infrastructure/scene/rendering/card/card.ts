import { Container, Graphics } from 'pixi.js';
import { SCENE_COLORS } from '../../../../config/colors';
import { CARD, HEADER_HEIGHT } from '../../../../config/parameters';
import type { PlacedTable } from '../../../../application/layout/layout-model';
import { attributeRowCenter } from '../../../../application/layout/table-rows';
import { drawAttribute } from './card-attribute';
import { drawCardShapes } from './card-shapes';
import { addText } from './card-text';

const FIRST_TWO_DIGIT_COUNT = 10;

export function drawCard(table: PlacedTable) {
  const view = new Container({ x: table.x, y: table.y });
  const { width, attributes } = table;
  const { countBadge, emptyRow } = CARD;
  const details = new Container();
  const overviewTitle = new Container();
  const highlight = new Graphics();

  const { body, overview, badge } = drawCardShapes(table);

  view.addChild(
    body,
    overview,
    highlight,
    badge,
    overviewTitle,
  );

  const title = {
    x: CARD.title.x,
    y: HEADER_HEIGHT / 2,
    value: table.node.label,
    color: SCENE_COLORS.text,
    maxWidth: width - CARD.title.widthInset,
  };

  addText(overviewTitle, { ...title, size: CARD.title.overviewSize });
  addText(details, { ...title, size: CARD.title.detailSize, bold: true });

  const countX = width - countBadge.rightInset - countBadge.width;
  const countInset =
    attributes.length >= FIRST_TWO_DIGIT_COUNT
      ? countBadge.wideLabelInset
      : countBadge.labelInset;

  addText(
    view,
    {
      value: String(attributes.length),
      x: countX + countInset,
      y: title.y,
      size: countBadge.fontSize,
      color: SCENE_COLORS.mutedText,
      mono: true,
    },
  );

  if (!attributes.length) {
    addText(
      details,
      {
        value: 'Нет атрибутов',
        x: emptyRow.x,
        y: HEADER_HEIGHT + emptyRow.offsetY,
        size: emptyRow.fontSize,
        color: SCENE_COLORS.mutedText,
      },
    );
  }

  for (const [index, attribute] of attributes.entries()) {
    const center = attributeRowCenter(index);
    drawAttribute(
      details,
      attribute,
      { center, width },
    );
  }

  view.addChild(details);

  return { view, body, overview, overviewTitle, details, highlight };
}
