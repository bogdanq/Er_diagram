import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { connection, table } from '../diagram-fixtures.mjs';
import { createModuleLoader } from '../../module-loader.mjs';

const load = await createModuleLoader();
const { DiagramContextMenu } = await load(
  '/src/components/diagram-context-menu/DiagramContextMenu.tsx',
);

const { DiagramPopover } = await load(
  '/src/components/diagram-popover/DiagramPopover.tsx',
);

const item = table('users');
const at = { x: 0, y: 0 };

test(
  'контекстное меню содержит центрирование, подсветку путей и копирование',
  () => {
    const markup = renderToStaticMarkup(
      createElement(
        DiagramContextMenu,
        {
          item,
          at,
          onCenter() {},
          onHighlightPaths() {},
          onCopy: async () => 'Скопировано',
          onClose() {},
        },
      ),
    );

    assert.match(markup, /role="group" aria-label="Действия: users"/);
    assert.match(markup, />Центрировать на схеме<\/button>/);
    assert.match(markup, />Подсветить все пути<\/button>/);
    assert.match(markup, />Скопировать ID<\/button>/);
    assert.equal((markup.match(/<button/g) ?? []).length, 3);
    assert.doesNotMatch(markup, /<header|Открыть сведения/);
  },
);

test(
  'поповер остаётся подсказкой и показывает направление связи',
  () => {
    const nodes = new Map([[item.id, item]]);
    const edge = {
      ...connection(
        'link',
        'users',
        'orders',
      ),
      type: 'edge',
    };

    const markup = renderToStaticMarkup(
      createElement(DiagramPopover, { item: edge, at, nodes }),
    );

    assert.match(markup, /role="tooltip"/);
    assert.match(markup, /<strong>Направление связи<\/strong>/);
    assert.match(markup, /<dd title="users">users<\/dd>/);
    assert.match(markup, /<dd title="orders">orders<\/dd>/);
    assert.doesNotMatch(markup, /<button|role="dialog"/);
  },
);
