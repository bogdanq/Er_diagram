import { expect, test } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';
import { DatasetPage } from '../../src/pages/dataset/DatasetPage';
import type { DiagramData, DiagramNode } from '../../src/dataset/domain/model';
import { summarizeDataset } from '../../src/pages/dataset/dataset-summary';
import { tableIdFor } from '../../src/pages/dataset/use-dataset-viewer';

test(
  'компонент отображает переданные массивы и поддерживает пустую схему',
  () => {
    const data: DiagramData = {
      nodes: [{ id: 'public.accounts', type: 'table', label: 'Accounts' }],
      edges: [
        { id: 'cycle', source: 'public.accounts', target: 'public.accounts' },
      ],
    };

    const markup = renderToStaticMarkup(<DatasetPage {...data} />);

    expect(markup).toMatch(/Accounts/);
    expect(markup).toMatch(/<dt>Связи<\/dt><dd>1<\/dd>/);

    const empty = renderToStaticMarkup(
      <DatasetPage nodes={[]} edges={[]} />,
    );

    expect(empty).toMatch(/В схеме пока нет таблиц/);
  },
);

test(
  'страница показывает таблицы и статистику при ошибке раскладки диаграммы',
  () => {
    const markup = renderToStaticMarkup(
      <DatasetPage
        nodes={[{ id: 'public.accounts', type: 'table', label: 'Accounts' }]}
        edges={[]}
        arrange={() => {
          throw new Error('Ошибка раскладки');
        }}
      />,
    );

    expect(markup).toMatch(/role="alert"/);
    expect(markup).toMatch(/Ошибка раскладки/);
    expect(markup).toMatch(/title="Accounts"/);
    expect(markup).toMatch(/<dt>Таблицы<\/dt><dd>1<\/dd>/);
  },
);

test(
  'вычисляет сводку и таблицу выбранного атрибута',
  () => {
    const nodes: DiagramNode[] = [
      {
        id: 'schema.Users.id',
        type: 'attribute',
        label: 'id',
        parent: 'schema.Users',
        isPrimaryKey: true,
      },
      { id: 'schema.Users', type: 'table', label: 'Users' },
    ];

    const summary = summarizeDataset(nodes);

    expect(summary.tables).toStrictEqual([nodes[1]]);
    expect(summary.namespace).toBe('schema');
    expect(summary.attributeCount).toBe(1);
    expect(summary.fieldCounts.get('schema.Users')).toBe(1);
    expect(summary.hasPrimaryKey).toBe(true);
    expect(tableIdFor(nodes[0])).toBe('schema.Users');
    const edge = { type: 'edge', id: 'e', source: 'a', target: 'b' } as const;
    expect(tableIdFor(edge)).toBeUndefined();
  },
);
