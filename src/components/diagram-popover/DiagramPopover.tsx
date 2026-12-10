import { ItemType } from '../../dataset/domain/model';
import type { DiagramItem, DiagramNode } from '../../dataset/domain/model';
import type { Point } from '../../shared/geometry';
import {
  PanelPlacement,
  usePanelPosition,
} from '../positioned-panel/use-panel-position';
import './popover.css';

const ITEM_LABELS = {
  [ItemType.Table]: 'Таблица',
  [ItemType.Attribute]: 'Атрибут',
  [ItemType.Edge]: 'Связь',
};

interface DiagramPopoverProps {
  item: DiagramItem;
  nodes: ReadonlyMap<string, DiagramNode>;
  at: Point;
}

export function DiagramPopover({ item, nodes, at }: DiagramPopoverProps) {
  const { panel, offset } = usePanelPosition(at, PanelPlacement.PreferAbove);
  const title = item.type === ItemType.Edge ? 'Направление связи' : item.label;

  return (
    <div
      className="positioned-panel diagram-popover"
      role="tooltip"
      ref={panel}
      style={{ left: offset.x, top: offset.y }}
    >
      <header>
        <div>{ITEM_LABELS[item.type]}</div>
        <strong>{title}</strong>
      </header>
      {item.type === ItemType.Edge ? (
        <dl className="edge-details">
          <dt>Источник</dt>
          <dd title={item.source}>
            {nodes.get(item.source)?.label ?? item.source}
          </dd>
          <dt>Назначение</dt>
          <dd title={item.target}>
            {nodes.get(item.target)?.label ?? item.target}
          </dd>
        </dl>
      ) : (
        <>
          <div>{item.id}</div>
          {item.type === ItemType.Attribute && (
            <div>
              Таблица{' '}
              <strong>{nodes.get(item.parent)?.label ?? item.parent}</strong>
            </div>
          )}

          {item.type === ItemType.Attribute && item.isPrimaryKey && (
            <div>Первичный ключ</div>
          )}
        </>
      )}
    </div>
  );
}
