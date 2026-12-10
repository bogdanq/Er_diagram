import { useState } from 'react';
import type { TableNode } from '../../dataset/domain/model';

export function useTableSearch(tables: readonly TableNode[]) {
  const [query, setQuery] = useState('');
  const filter = query.trim().toLowerCase();
  const matches = filter
    ? tables.filter(({ id }) => id.toLowerCase().includes(filter))
    : tables;

  return { query, setQuery, matches, isFiltering: filter.length > 0 };
}
