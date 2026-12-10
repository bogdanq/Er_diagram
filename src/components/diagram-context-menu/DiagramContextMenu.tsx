import { useLayoutEffect, useRef, useState } from 'react';
import { ItemType } from '../../dataset/domain/model';
import type { DiagramItem } from '../../dataset/domain/model';
import type { Point } from '../../shared/geometry';
import {
  PanelPlacement,
  usePanelPosition,
} from '../positioned-panel/use-panel-position';
import './context-menu.css';

interface DiagramContextMenuProps {
  item: DiagramItem;
  at: Point;
  onCenter(): string | undefined;
  onHighlightPaths(): string | undefined;
  onCopy(): Promise<string>;
  onClose(): void;
}

export function DiagramContextMenu({
  item,
  at,
  onCenter,
  onHighlightPaths,
  onCopy,
  onClose,
}: DiagramContextMenuProps) {
  const { panel, offset } = usePanelPosition(at, PanelPlacement.BelowRight);
  const firstAction = useRef<HTMLButtonElement>(null);
  const [message, setMessage] = useState('');
  const isEdge = item.type === ItemType.Edge;

  useLayoutEffect(
    () => {
      firstAction.current?.focus({ preventScroll: true });
    },
    [at],
  );

  function showPaths() {
    const error = onHighlightPaths();

    if (error === undefined) return onClose();

    setMessage(error);
  }

  return (
    <div
      className="positioned-panel diagram-context-menu"
      role="group"
      aria-label={`Действия: ${isEdge ? 'Связь' : item.label}`}
      ref={panel}
      style={{ left: offset.x, top: offset.y }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <button
        type="button"
        ref={firstAction}
        onClick={() => setMessage(onCenter() ?? '')}
      >
        Центрировать на схеме
      </button>
      <button type="button" onClick={showPaths}>
        Подсветить все пути
      </button>
      <button type="button" onClick={async () => setMessage(await onCopy())}>
        {isEdge ? 'Скопировать связь' : 'Скопировать ID'}
      </button>
      <div role="status">{message}</div>
    </div>
  );
}
