import { useLayoutEffect, useRef, useState } from 'react';
import type { Point } from '../../shared/geometry';
import './positioned-panel.css';

export const PanelPlacement = {
  BelowRight: 'below-right',
  PreferAbove: 'prefer-above',
} as const;

type Placement = (typeof PanelPlacement)[keyof typeof PanelPlacement];

export function usePanelPosition(at: Point, placement: Placement) {
  const panel = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(at);

  useLayoutEffect(
    () => {
      const element = panel.current;
      const parent = element?.parentElement;

      if (!element || !parent) return;

      const { offsetWidth, offsetHeight } = element;
      const gap = Number.parseFloat(
        getComputedStyle(element).getPropertyValue('--panel-gap'),
      );

      const above = at.y - offsetHeight - gap;
      const preferAbove = placement === PanelPlacement.PreferAbove;
      const placeAbove = preferAbove && above >= gap;
      const left =
        preferAbove && !placeAbove
          ? at.x - offsetWidth - gap
          : at.x + gap;

      const top = placeAbove ? above : at.y + gap;

      setOffset(
        {
          x: Math.max(
            gap,
            Math.min(left, parent.clientWidth - offsetWidth - gap),
          ),
          y: Math.max(
            gap,
            Math.min(top, parent.clientHeight - offsetHeight - gap),
          ),
        },
      );
    },
    [at, placement],
  );

  return { panel, offset };
}
