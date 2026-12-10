import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createModuleLoader } from '../module-loader.mjs';

const load = await createModuleLoader();
const { DatasetPage } = await load('/src/pages/dataset/DatasetPage.tsx');
const { summarizeDataset } = await load(
  '/src/pages/dataset/dataset-summary.ts',
);

const { tableIdFor } = await load('/src/pages/dataset/use-dataset-viewer.ts');

test(
  'компонент отображает переданные массивы и поддерживает пустую схему',
  () => {
    const data = {
      nodes: [{ id: 'public.accounts', type: 'table', label: 'Accounts' }],
      edges: [
        { id: 'cycle', source: 'public.accounts', target: 'public.accounts' },
      ],
    };

    const markup = renderToStaticMarkup(createElement(DatasetPage, data));

    assert.match(markup, /Accounts/);
    assert.match(markup, /<dt>Связи<\/dt><dd>1<\/dd>/);

    const empty = renderToStaticMarkup(
      createElement(DatasetPage, { nodes: [], edges: [] }),
    );

    assert.match(empty, /В схеме пока нет таблиц/);
  },
);

test(
  'страница показывает таблицы и статистику при ошибке раскладки диаграммы',
  () => {
    const markup = renderToStaticMarkup(
      createElement(
        DatasetPage,
        {
          nodes: [{ id: 'public.accounts', type: 'table', label: 'Accounts' }],
          edges: [],
          arrange() {
            throw new Error('Ошибка раскладки');
          },
        },
      ),
    );

    assert.match(markup, /role="alert"/);
    assert.match(markup, /Ошибка раскладки/);
    assert.match(markup, /title="Accounts"/);
    assert.match(markup, /<dt>Таблицы<\/dt><dd>1<\/dd>/);
  },
);

test(
  'вычисляет сводку и таблицу выбранного атрибута',
  () => {
    const nodes = [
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

    assert.deepEqual(summary.tables, [nodes[1]]);
    assert.equal(summary.namespace, 'schema');
    assert.equal(summary.attributeCount, 1);
    assert.equal(summary.fieldCounts.get('schema.Users'), 1);
    assert.equal(summary.hasPrimaryKey, true);
    assert.equal(tableIdFor(nodes[0]), 'schema.Users');
    assert.equal(
      tableIdFor({ type: 'edge', id: 'e', source: 'a', target: 'b' }),
      undefined,
    );
  },
);
