import { expect, test } from '@jest/globals';
import { connection, table } from '../diagram-fixtures';
import type { DiagramItem } from '../../../src/dataset/domain/model';
import { bindItemCommands } from '../../../src/features/diagram-render/presentation/bind-item-commands';

const sceneCommands = {
  focus() {},
  focusCanvas() {},
  highlightPaths() {},
};

test(
  'команда связи передаёт writer направление и отображает результат',
  async () => {
    const values: string[] = [];
    const item = {
      ...connection(
        'link',
        'a',
        'b',
      ),
      type: 'edge' as const,
    };

    const commands = bindItemCommands(
      item,
      sceneCommands,
      async (value) => {
        values.push(value);
      },
    );

    expect(await commands.copy()).toBe('Скопировано');
    expect(values).toStrictEqual(['a → b']);
  },
);

test(
  'центрирование возвращает фокус полотну и сообщает об ошибке',
  () => {
    const item = table('a');
    const events: (DiagramItem | string)[] = [];
    const commands = bindItemCommands(
      item,
      {
        ...sceneCommands,
        focus(target) {
          events.push(target);
        },
        focusCanvas() {
          events.push('полотно');
        },
      },
    );

    expect(commands.center()).toBeUndefined();
    expect(events).toStrictEqual([item, 'полотно']);

    const unavailable = bindItemCommands(
      item,
      {
        ...sceneCommands,
        focus() {
          throw new Error('Действие недоступно');
        },
        focusCanvas() {
          throw new Error('Фокус возвращается после успешного центрирования');
        },
      },
    );

    expect(unavailable.center()).toBe('Действие недоступно');
  },
);

test(
  'подсветка путей передаёт выбранный элемент и возвращает ошибку для меню',
  () => {
    const item = table('a');
    const items: DiagramItem[] = [];
    const commands = bindItemCommands(
      item,
      {
        ...sceneCommands,
        highlightPaths(target) {
          items.push(target);
        },
      },
    );

    expect(commands.highlightPaths()).toBeUndefined();
    expect(items).toStrictEqual([item]);

    const unavailable = bindItemCommands(
      item,
      {
        ...sceneCommands,
        highlightPaths() {
          throw new Error('Подсветка недоступна');
        },
      },
    );

    expect(unavailable.highlightPaths()).toBe('Подсветка недоступна');
  },
);

test(
  'отказ в доступе к буферу обмена возвращает понятный статус',
  async () => {
    const commands = bindItemCommands(
      { id: 'a', type: 'table', label: 'a' },
      sceneCommands,
      async () => {
        throw new Error('Permission denied');
      },
    );

    expect(await commands.copy()).toBe('Буфер обмена недоступен');
  },
);
