import './dataset-status.css';

interface DatasetStatusProps {
  missingPrimaryKeys: boolean;
}

export function DatasetStatus({ missingPrimaryKeys }: DatasetStatusProps) {
  return (
    <footer className="statusbar">
      {missingPrimaryKeys && <span>Первичные ключи не указаны</span>}

      <span className="statusbar__help">
        Перетаскивание — обзор <span aria-hidden="true">·</span> Колесо —
        масштаб
      </span>
    </footer>
  );
}
