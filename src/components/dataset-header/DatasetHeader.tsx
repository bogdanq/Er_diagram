import './dataset-header.css';

interface DatasetHeaderProps {
  namespace?: string;
  tableCount: number;
  attributeCount: number;
  edgeCount: number;
}

export function DatasetHeader({
  namespace,
  tableCount,
  attributeCount,
  edgeCount,
}: DatasetHeaderProps) {
  return (
    <header className="topbar">
      <div>
        <h1>ER-диаграмма</h1>
        {namespace && <p>{namespace}</p>}
      </div>
      <dl className="dataset-stats" aria-label="Состав схемы">
        <div>
          <dt>Таблицы</dt>
          <dd>{tableCount}</dd>
        </div>
        <div>
          <dt>Атрибуты</dt>
          <dd>{attributeCount}</dd>
        </div>
        <div>
          <dt>Связи</dt>
          <dd>{edgeCount}</dd>
        </div>
      </dl>
    </header>
  );
}
