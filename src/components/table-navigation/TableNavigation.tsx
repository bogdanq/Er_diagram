import type { TableNode } from '../../dataset/domain/model';
import { useTableSearch } from './use-table-search';
import './table-navigation.css';

interface TableNavigationProps {
  tables: readonly TableNode[];
  fieldCounts: ReadonlyMap<string, number>;
  selectedTable?: string;
  onFocus: (table: TableNode) => void;
}

export function TableNavigation({
  tables,
  fieldCounts,
  selectedTable,
  onFocus,
}: TableNavigationProps) {
  const { query, setQuery, matches, isFiltering } = useTableSearch(tables);

  return (
    <aside className="sidebar" aria-label="Навигация по таблицам">
      <h2>Таблицы</h2>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Поиск по названию"
        aria-label="Поиск таблиц"
      />
      <ul className="table-list">
        {matches.map(
          (table) => (
            <li key={table.id}>
              <button
                type="button"
                aria-current={selectedTable === table.id ? 'true' : undefined}
                title={table.label}
                onClick={() => onFocus(table)}
              >
                <span>{table.label}</span>
                <span title="Количество атрибутов">
                  {fieldCounts.get(table.id) ?? 0}
                </span>
              </button>
            </li>
          ),
        )}

        {!matches.length && (
          <li>{isFiltering ? 'Таблицы не найдены' : 'Нет таблиц'}</li>
        )}
      </ul>
    </aside>
  );
}
