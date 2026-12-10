import { Graphics } from 'pixi.js';
import { ACTIVE_COLOR, SCENE_COLORS } from '../../../../config/colors';
import { CARD, HEADER_HEIGHT } from '../../../../config/parameters';
import type { PlacedTable } from '../../../../application/layout/layout-model';

function drawBody({ width, height }: PlacedTable) {
  const { radius, borderWidth } = CARD;

  return new Graphics()
    .roundRect(
      0,
      CARD.shadowOffsetY,
      width,
      height,
      radius,
    )
    .fill({ ...SCENE_COLORS.shadow })
    .roundRect(
      0,
      0,
      width,
      height,
      radius,
    )
    .fill(SCENE_COLORS.surface)
    .moveTo(0, HEADER_HEIGHT)
    .lineTo(width, HEADER_HEIGHT)
    .stroke({ color: SCENE_COLORS.divider, width: borderWidth })
    .roundRect(
      0,
      0,
      width,
      height,
      radius,
    )
    .stroke({ color: SCENE_COLORS.border, width: borderWidth });
}

function drawOverview(width: number) {
  const { radius, overviewBorderWidth } = CARD;

  return new Graphics()
    .roundRect(
      0,
      0,
      width,
      HEADER_HEIGHT,
      radius,
    )
    .fill(SCENE_COLORS.surface)
    .roundRect(
      0,
      0,
      width,
      HEADER_HEIGHT,
      radius,
    )
    .stroke({ color: SCENE_COLORS.overviewBorder, width: overviewBorderWidth });
}

function drawBadges(width: number) {
  const { countBadge, tableBadge } = CARD;
  const { icon } = tableBadge;
  const dividerY = icon.y + icon.dividerOffsetY;

  return new Graphics()
    .roundRect(
      tableBadge.x,
      tableBadge.y,
      tableBadge.size,
      tableBadge.size,
      tableBadge.radius,
    )
    .fill(SCENE_COLORS.highlight)
    .roundRect(
      icon.x,
      icon.y,
      icon.width,
      icon.height,
      icon.radius,
    )
    .stroke({ color: ACTIVE_COLOR, width: icon.strokeWidth })
    .moveTo(icon.x + icon.dividerInset, dividerY)
    .lineTo(icon.x + icon.width - icon.dividerInset, dividerY)
    .stroke({ color: ACTIVE_COLOR, width: icon.strokeWidth })
    .roundRect(
      width - countBadge.width - countBadge.rightInset,
      countBadge.y,
      countBadge.width,
      countBadge.height,
      countBadge.radius,
    )
    .fill(SCENE_COLORS.countBadge);
}

export function drawCardShapes(table: PlacedTable) {
  return {
    body: drawBody(table),
    overview: drawOverview(table.width),
    badge: drawBadges(table.width),
  };
}
