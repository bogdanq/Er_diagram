import assert from 'node:assert/strict';
import test from 'node:test';
import { connection } from '../diagram-fixtures.mjs';
import { createModuleLoader } from '../../module-loader.mjs';

const load = await createModuleLoader();
const { bindItemCommands } = await load(
  '/src/features/diagram-render/presentation/bind-item-commands.ts',
);

test(
  'команда связи передаёт writer направление и отображает результат',
  async () => {
    const values = [];
    const item = {
      ...connection(
        'link',
        'a',
        'b',
      ),
      type: 'edge',
    };

    const commands = bindItemCommands(
      item,
      {},
      async (value) => {
        values.push(value);
      },
    );

    assert.equal(await commands.copy(), 'Скопировано');
    assert.deepEqual(values, ['a → b']);
  },
);

test(
  'центрирование возвращает фокус полотну и сообщает об ошибке',
  () => {
    const item = { id: 'a', type: 'table', label: 'a' };
    const events = [];
    const commands = bindItemCommands(
      item,
      {
        focus(target) {
          events.push(target);
        },
        focusCanvas() {
          events.push('полотно');
        },
      },
    );

    assert.equal(commands.center(), undefined);
    assert.deepEqual(events, [item, 'полотно']);

    const unavailable = bindItemCommands(
      item,
      {
        focus() {
          throw new Error('Действие недоступно');
        },
        focusCanvas() {
          assert.fail('Фокус возвращается после успешного центрирования');
        },
      },
    );

    assert.equal(unavailable.center(), 'Действие недоступно');
  },
);

test(
  'подсветка путей передаёт выбранный элемент и возвращает ошибку для меню',
  () => {
    const item = { id: 'a', type: 'table', label: 'a' };
    const items = [];
    const commands = bindItemCommands(
      item,
      {
        highlightPaths(target) {
          items.push(target);
        },
      },
    );

    assert.equal(commands.highlightPaths(), undefined);
    assert.deepEqual(items, [item]);

    const unavailable = bindItemCommands(
      item,
      {
        highlightPaths() {
          throw new Error('Подсветка недоступна');
        },
      },
    );

    assert.equal(unavailable.highlightPaths(), 'Подсветка недоступна');
  },
);

test(
  'отказ в доступе к буферу обмена возвращает понятный статус',
  async () => {
    const commands = bindItemCommands(
      { id: 'a', type: 'table', label: 'a' },
      {},
      async () => {
        throw new Error('Permission denied');
      },
    );

    assert.equal(await commands.copy(), 'Буфер обмена недоступен');
  },
);
