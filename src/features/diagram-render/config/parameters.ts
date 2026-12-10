export const CARD_WIDTH = 264;
export const HEADER_HEIGHT = 42;
export const ROW_HEIGHT = 24;
export const DETAIL_ZOOM = 0.4; // С этого масштаба видны поля таблиц.
export const ZOOM_STEP = 1.24; // Множитель масштаба для кнопок и клавиш +/−.

export const LAYOUT = {
  bottomPadding: 5, // Нижний отступ внутри карточки таблицы.
  componentGap: 54, // Промежуток между несвязанными группами таблиц.
  dagre: {
    rankdir: 'LR', // Раскладка слева направо.
    ranksep: 86, // Промежуток между колонками таблиц.
    nodesep: 27, // Промежуток между таблицами в одной колонке.
    edgesep: 15, // Промежуток между связями при раскладке.
  },
  selfLoop: {
    minWidth: 36, // Минимальный отступ внешней ветви от карточки.
    inset: 22, // Отступ обратной ветви петли от карточки.
    rise: 25, // Высота петли над её верхней точкой крепления.
  },
} as const;

export const VIEWPORT = {
  initialZoom: 1,
  minZoom: 0.06,
  maxZoom: 2.5,
  maxFitZoom: 1.15, // Предел масштаба при вписывании схемы.
  fitPadding: 48, // Желаемый отступ при вписывании, в экранных пикселях.
  // Ограничение отступа долей половины меньшей стороны холста.
  fitPaddingCenterRatio: 0.25,
  cullMargin: 12, // Запас отрисовки за краями холста, в экранных пикселях.
  focusPadding: 70, // Запас по высоте при фокусировке на карточке.
  // Пределы масштаба при фокусировке на таблице или поле.
  minTableZoom: 0.65,
  maxTableZoom: 1.05,
  minEdgeZoom: 0.66, // Нижний предел масштаба при фокусировке на связи.
} as const;

export const INPUT = {
  panStep: 45, // Сдвиг схемы клавишей-стрелкой, в пикселях.
  dragThreshold: 5, // Сдвиг указателя до начала перетаскивания, в пикселях.
  hoverDelay: 350, // Пауза до появления подсказки, в миллисекундах.
  wheelLineHeight: 16, // Перевод единицы прокрутки из строк в пиксели.
  maxWheelDelta: 180, // Предел прокрутки за одно событие, в пикселях.
  wheelZoomRate: 0.002, // Чувствительность масштаба к прокрутке.
} as const;

export const EDGE = {
  hitRadius: 7, // Допуск от указателя до линии, в экранных пикселях.
  cornerRadius: 7,
  overviewWidth: 2,
  detailWidth: 1.6,
  highlightWidth: 3.2,
  arrow: {
    endGap: 1, // Зазор от наконечника до конца линии.
    length: 8,
    wideLength: 10,
    wideStrokeThreshold: 2, // На более толстой линии стрелка длиннее.
  },
} as const;

export const RENDERER = {
  preference: 'webgl',
  antialias: true,
  maxResolution: 2, // Предел числа физических пикселей на CSS-пиксель холста.
  textResolution: 2, // Плотность пикселей при растеризации текста Pixi.
  textFont: ['Arial', 'sans-serif'],
  monoFont: ['Menlo', 'Consolas', 'monospace'],
} as const;

export const CARD = {
  radius: 9,
  shadowOffsetY: 2,
  borderWidth: 1,
  overviewBorderWidth: 1.5,
  title: {
    x: 43,
    widthInset: 85, // Резерв ширины под значок и счётчик полей.
    overviewSize: 16,
    detailSize: 14,
  },
  attribute: {
    dotX: 16,
    dotRadius: 2.2,
    labelX: 26,
    fontSize: 12,
    labelWidthInset: 38, // Резерв ширины под маркер поля и отступы.
    keyLabelWidthInset: 73, // Дополнительно оставляет место для значка PK.
  },
  emptyRow: { x: 14, offsetY: 13, fontSize: 12 },
  primaryKeyBadge: {
    rightInset: 10,
    width: 29,
    height: 16,
    radius: 4,
    labelInset: 7,
    fontSize: 10,
  },
  tableBadge: {
    x: 12,
    y: 10,
    size: 22,
    radius: 6,
    icon: {
      x: 17.5,
      y: 16,
      width: 11,
      height: 10,
      radius: 1.5,
      strokeWidth: 1.2,
      dividerInset: 0.5, // Отступ разделителя от боковых краёв значка.
      dividerOffsetY: 3.5,
    },
  },
  countBadge: {
    rightInset: 11,
    y: 12,
    width: 25,
    height: 18,
    radius: 5,
    fontSize: 11,
    labelInset: 9,
    wideLabelInset: 6, // Отступ текста для счётчика из двух и более цифр.
  },
  highlight: {
    headerInset: 1,
    rowInsetX: 6,
    rowInsetY: 1,
    rowRadius: 5,
    strokeWidth: 1.7,
  },
} as const;
