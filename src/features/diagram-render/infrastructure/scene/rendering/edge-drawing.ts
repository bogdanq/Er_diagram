import type { Graphics } from 'pixi.js';
import { EDGE } from '../../../config/parameters';
import type { Point } from '../../../domain/model';

export function paintEdge(
  graphics: Graphics,
  points: readonly Point[],
  color: number,
  width: number,
) {
  const first = points[0];
  const end = points.at(-1);
  const before = points.at(-2);

  if (!first || !end || !before) return;

  graphics.moveTo(first.x, first.y);

  for (let index = 1; index < points.length - 1; index += 1) {
    const previous = points[index - 1];
    const corner = points[index];
    const next = points[index + 1];
    const beforeLength = Math.hypot(
      previous.x - corner.x,
      previous.y - corner.y,
    );

    const afterLength = Math.hypot(next.x - corner.x, next.y - corner.y);
    const radius = Math.min(
      EDGE.cornerRadius,
      beforeLength / 2,
      afterLength / 2,
    );

    if (!radius) {
      graphics.lineTo(corner.x, corner.y);
      continue;
    }

    const startX = corner.x + ((previous.x - corner.x) * radius) / beforeLength;
    const startY = corner.y + ((previous.y - corner.y) * radius) / beforeLength;
    const endX = corner.x + ((next.x - corner.x) * radius) / afterLength;
    const endY = corner.y + ((next.y - corner.y) * radius) / afterLength;
    graphics.lineTo(startX, startY).quadraticCurveTo(
      corner.x,
      corner.y,
      endX,
      endY,
    );
  }

  graphics.lineTo(end.x, end.y);
  graphics.stroke({ color, width, cap: 'round', join: 'round' });

  const direction = Math.sign(end.x - before.x) || 1;
  const { arrow } = EDGE;
  const length =
    width > arrow.wideStrokeThreshold ? arrow.wideLength : arrow.length;

  graphics
    .poly(
      [
        end.x - direction * arrow.endGap,
        end.y,
        end.x - direction * (length + arrow.endGap),
        end.y - length / 2,
        end.x - direction * (length + arrow.endGap),
        end.y + length / 2,
      ],
    )
    .fill(color);
}
