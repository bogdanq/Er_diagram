export const ACTIVE_COLOR = 0x5949df; // Цвет акцента и подсветки.
export const EDGE_COLOR = 0x8192b6; // Связи на схеме без подсветки.

export const SCENE_COLORS = {
  backgroundAlpha: 0, // Через холст видна фоновая сетка из CSS.
  text: 0x17243b,
  mutedText: 0x55647d,
  surface: 0xffffff,
  highlight: 0xeceaff, // Заливка подсветки и значка таблицы.
  shadow: { color: 0x435479, alpha: 0.08 },
  divider: 0xe7ebf3,
  border: 0xd7dfec,
  overviewBorder: 0xc5cfe3, // Контур карточки в режиме обзора.
  countBadge: 0xf0f3f9, // Фон счётчика полей на карточке.
  attributeDot: 0x8797b2,
  primaryKeyDot: 0xb76813,
  primaryKeyText: 0x8e4a0b,
  primaryKeyBackground: 0xffefd8,
} as const;
