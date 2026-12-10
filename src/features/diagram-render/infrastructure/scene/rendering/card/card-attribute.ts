import { Graphics } from 'pixi.js';
import type { Container } from 'pixi.js';
import { SCENE_COLORS } from '../../../../config/colors';
import { CARD } from '../../../../config/parameters';
import type { AttributeNode } from '../../../../domain/model';
import { addText } from './card-text';

const PRIMARY_KEY_LABEL = 'PK';

export function drawAttribute(
  details: Container,
  attribute: AttributeNode,
  row: { center: number; width: number },
) {
  const { center, width } = row;
  const primaryKey = attribute.isPrimaryKey;
  const { attribute: style, primaryKeyBadge } = CARD;
  const dot = new Graphics()
    .circle(
      style.dotX,
      center,
      style.dotRadius,
    )
    .fill(primaryKey ? SCENE_COLORS.primaryKeyDot : SCENE_COLORS.attributeDot);

  details.addChild(dot);
  addText(
    details,
    {
      value: attribute.label,
      x: style.labelX,
      y: center,
      size: style.fontSize,
      color: SCENE_COLORS.text,
      mono: true,
      maxWidth:
        width - (primaryKey ? style.keyLabelWidthInset : style.labelWidthInset),
    },
  );

  if (!primaryKey) return;

  const badgeX = width - primaryKeyBadge.width - primaryKeyBadge.rightInset;
  details.addChild(
    new Graphics()
      .roundRect(
        badgeX,
        center - primaryKeyBadge.height / 2,
        primaryKeyBadge.width,
        primaryKeyBadge.height,
        primaryKeyBadge.radius,
      )
      .fill(SCENE_COLORS.primaryKeyBackground),
  );

  addText(
    details,
    {
      value: PRIMARY_KEY_LABEL,
      x: badgeX + primaryKeyBadge.labelInset,
      y: center,
      size: primaryKeyBadge.fontSize,
      color: SCENE_COLORS.primaryKeyText,
      mono: true,
    },
  );
}
