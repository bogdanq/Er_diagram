import type { FillInput, Graphics } from 'pixi.js';
import {
  CARD,
  HEADER_HEIGHT,
  ROW_HEIGHT,
} from '../../../../config/parameters';
import type { PlacedTable } from '../../../../application/layout/layout-model';
import { attributeRowTop } from '../../../../application/layout/table-rows';
import { tableHeight } from '../../../../application/scene/hit-test';

export function drawCardHighlight(
  { table, graphics }: { table: PlacedTable; graphics: Graphics },
  activeNodes: ReadonlySet<string>,
  { detail, color, fill }: { detail: boolean; color: number; fill?: FillInput },
) {
  const { headerInset, rowInsetX, rowInsetY, rowRadius, strokeWidth } =
    CARD.highlight;

  const stroke = { color, width: strokeWidth };

  if (fill !== undefined && (activeNodes.has(table.node.id) || !detail)) {
    graphics
      .roundRect(
        headerInset,
        headerInset,
        table.width - headerInset * 2,
        HEADER_HEIGHT - headerInset * 2,
        CARD.radius - headerInset,
      )
      .fill(fill);
  }

  if (detail) {
    for (const [index, attribute] of table.attributes.entries()) {
      if (!activeNodes.has(attribute.id)) continue;

      graphics.roundRect(
        rowInsetX,
        attributeRowTop(index) + rowInsetY,
        table.width - rowInsetX * 2,
        ROW_HEIGHT - rowInsetY * 2,
        rowRadius,
      );

      if (fill === undefined) {
        graphics.stroke(stroke);
      }

      else {
        graphics.fill(fill);
      }
    }
  }

  graphics
    .roundRect(
      0,
      0,
      table.width,
      tableHeight(table, detail),
      CARD.radius,
    )
    .stroke(stroke);
}
