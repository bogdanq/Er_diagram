import { expect, test } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';
import { connection, table } from '../diagram-fixtures';
import { DiagramContextMenu } from '../../../src/components/diagram-context-menu/DiagramContextMenu';
import { DiagramPopover } from '../../../src/components/diagram-popover/DiagramPopover';

const item = table('users');
const at = { x: 0, y: 0 };

test(
  'контекстное меню содержит центрирование, подсветку путей и копирование',
  () => {
    const markup = renderToStaticMarkup(
      <DiagramContextMenu
        item={item}
        at={at}
        onCenter={() => undefined}
        onHighlightPaths={() => undefined}
        onCopy={async () => 'Скопировано'}
        onClose={() => {}}
      />,
    );

    expect(markup).toMatch(/role="group" aria-label="Действия: users"/);
    expect(markup).toMatch(/>Центрировать на схеме<\/button>/);
    expect(markup).toMatch(/>Подсветить все пути<\/button>/);
    expect(markup).toMatch(/>Скопировать ID<\/button>/);
    expect(markup.match(/<button/g)).toHaveLength(3);
    expect(markup).not.toMatch(/<header|Открыть сведения/);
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
      type: 'edge' as const,
    };

    const markup = renderToStaticMarkup(
      <DiagramPopover item={edge} at={at} nodes={nodes} />,
    );

    expect(markup).toMatch(/role="tooltip"/);
    expect(markup).toMatch(/<strong>Направление связи<\/strong>/);
    expect(markup).toMatch(/<dd title="users">users<\/dd>/);
    expect(markup).toMatch(/<dd title="orders">orders<\/dd>/);
    expect(markup).not.toMatch(/<button|role="dialog"/);
  },
);
