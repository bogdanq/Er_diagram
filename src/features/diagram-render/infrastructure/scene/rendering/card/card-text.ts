import { CanvasTextMetrics, Text } from 'pixi.js';
import type { Container } from 'pixi.js';
import { RENDERER } from '../../../../config/parameters';
import type { Point } from '../../../../domain/model';

interface TextOptions extends Point {
  value: string;
  size: number;
  color: number;
  mono?: boolean;
  bold?: boolean;
  maxWidth?: number;
}

export function addText(parent: Container, options: TextOptions) {
  const { value, x, y, size, color, mono, bold, maxWidth } = options;
  const text = new Text(
    {
      text: value,
      resolution: RENDERER.textResolution,
      style: {
        fontFamily: [...(mono ? RENDERER.monoFont : RENDERER.textFont)],
        fontSize: size,
        fontWeight: bold ? 'bold' : 'normal',
        fill: color,
      },
    },
  );

  if (maxWidth !== undefined) {
    let length = value.length;

    while (
      length > 1 &&
      CanvasTextMetrics.measureText(text.text, text.style).width > maxWidth
    ) {
      length -= 1;
      text.text = `${value.slice(0, length)}…`;
    }
  }

  text.anchor.set(0, 0.5);
  text.position.set(x, y);
  parent.addChild(text);
}
