import './viewport-controls.css';

interface ViewportControlsProps {
  zoom: number;
  onZoomOut(): void;
  onZoomIn(): void;
  onFit(): void;
}

export function ViewportControls({
  zoom,
  onZoomOut,
  onZoomIn,
  onFit,
}: ViewportControlsProps) {
  return (
    <div className="viewport-controls" aria-label="Масштаб диаграммы">
      <button
        type="button"
        onClick={onZoomOut}
        aria-label="Уменьшить"
        title="Уменьшить"
      >
        −
      </button>
      <span>{Math.round(zoom * 100)}%</span>
      <button
        type="button"
        onClick={onZoomIn}
        aria-label="Увеличить"
        title="Увеличить"
      >
        +
      </button>
      <button
        type="button"
        onClick={onFit}
        aria-label="Вписать схему"
        title="Вписать схему"
      >
        <span aria-hidden="true">⛶</span>
      </button>
    </div>
  );
}
