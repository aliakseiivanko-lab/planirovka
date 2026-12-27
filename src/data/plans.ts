import type {
  DoorOpening,
  FloorPlanDef,
  HousePlanDef,
  PlanMetrics,
  PlanVariantId,
  Rect,
  RoomDef,
  WallSystem,
  WallSystemId,
} from '../types/plan';

export const WALL_SYSTEMS: Record<WallSystemId, WallSystem> = {
  timber_200: {
    id: 'timber_200',
    label: 'Каркас 200 мм',
    shortLabel: '200 мм',
    thicknessM: 0.2,
    thicknessMm: 200,
    summary: 'Стойки 150 мм + мембраны, обшивка и вентзазор — экономичный сезонно-круглогодичный пирог для умеренного климата.',
  },
  timber_250: {
    id: 'timber_250',
    label: 'Каркас 250 мм',
    shortLabel: '250 мм',
    thicknessM: 0.25,
    thicknessMm: 250,
    summary: 'Базовый зимний каркас: стойки 150 мм + перекрёстное утепление 50 мм + мембраны и вентфасад — оптимальный выбор для ПМЖ на сваях.',
  },
  timber_300: {
    id: 'timber_300',
    label: 'Каркас 300 мм',
    shortLabel: '300 мм',
    thicknessM: 0.3,
    thicknessMm: 300,
    summary: 'Усиленный северный каркас: стойки 200 мм + перекрёстное утепление 50 мм + вентфасад — минимальные теплопотери зимой.',
  },
};

export const SLIDING_INTERIOR_IMAGE =
  '/src/assets/images/sliding_partition_interior_1798386616736.jpg';

export type TwoStoryRoofId = 'hip_20' | 'gable_22' | 'mansard_35';

export interface TwoStoryRoofOption {
  id: TwoStoryRoofId;
  label: string;
  shortLabel: string;
  pitchDeg: number;
  kneeWallM: number;
  recommended: boolean;
  /** Usable horizontal loss along each outer wall where ceiling < 2.00 m (0 for full 2-story). */
  lowZonePerWallM: number;
  /** Ridge elevation relative to F1 finished floor. */
  ridgeFromFloorM: number;
  /** Ridge elevation relative to ground (0.00 m). */
  ridgeFromGroundM: number;
  /** Framing & insulation note. */
  note: string;
}

/** Realistic timber-frame vertical stack for both 2-story plans (9.20 × 6.20 m exterior, 2.70 m ceilings). */
export const DOUBLE_SECTION_SPEC = {
  spanWidthM: 6.2,
  halfSpanM: 3.1,
  northClearSpanM: 2.5,
  southClearSpanM: 3.08,
  eaveOverhangM: 0.55,
  pileClearanceM: 0.5, // ventilated crawlspace above ground
  lowerSlabM: 0.3, // girder + 200 mm insulated joists + subfloor + finish
  floor1CeilingM: 2.7, // user requested 2.70 m ceiling
  interFloorSlabM: 0.28, // 50×200 joists @400 mm + 22 mm OSB + finish + acoustic batten + drywall
  floor2CeilingM: 2.7, // full flat 2.70 m ceiling (user requested 2.70 m)
  floorToFloorM: 2.98, // 2.70 + 0.28 = 2.98 m exact
  eaveHeightFromGroundM: 6.48, // 0.50 + 0.30 + 2.70 + 0.28 + 2.70
  eaveHeightFromFloorM: 5.68, // 2.70 + 0.28 + 2.70
  minStairHeadroomM: 2.7, // full-height opening above stair flights (norm >= 2.00 m)
  joistSpec: '50×200 мм, шаг 400 мм',
  referenceSingleRidgeM: 5.22, // 0.80 + 2.70 + 4.25 * tan(22°)
};

export const TWO_STORY_ROOF_OPTIONS: TwoStoryRoofOption[] = [
  {
    id: 'hip_20',
    label: 'Вальмовая 20° (холодный чердак)',
    shortLabel: 'Вальмовая 20°',
    pitchDeg: 20,
    kneeWallM: 0,
    recommended: true,
    lowZonePerWallM: 0,
    ridgeFromFloorM: 6.81, // 5.68 + 3.10 * tan(20°) = 6.808
    ridgeFromGroundM: 7.61, // 0.80 + 6.81
    note: 'Оптимум при потолках 2,70 м: полный 2-й этаж без скосов, простой холодный чердак, кликфальц или гибкая черепица.',
  },
  {
    id: 'gable_22',
    label: 'Двускатная 22° (холодный чердак)',
    shortLabel: 'Двускатная 22°',
    pitchDeg: 22,
    kneeWallM: 0,
    recommended: false,
    lowZonePerWallM: 0,
    ridgeFromFloorM: 6.93, // 5.68 + 3.10 * tan(22°) = 6.933
    ridgeFromGroundM: 7.73, // 0.80 + 6.93
    note: 'Проще и дешевле в сборке, удобные торцевые продухи; конёк на 12 см выше вальмовой (7,73 м).',
  },
  {
    id: 'mansard_35',
    label: 'Мансарда 35° (аттик 1,50 м — не рекомендуется)',
    shortLabel: 'Мансарда 35°',
    pitchDeg: 35,
    kneeWallM: 1.5,
    recommended: false,
    lowZonePerWallM: 0.71, // (2.00 - 1.50) / tan(35°) = 0.714 m per outer wall
    ridgeFromFloorM: 6.65, // 2.98 + 1.50 + 3.10 * tan(35°) = 6.651
    ridgeFromGroundM: 7.45, // 0.80 + 6.65
    note: 'Конёк всего на 16 см ниже вальмовой 20°, но теряется по 0,71 м вдоль обеих стен (< 2,00 м) — нет ровного потолка 2,70 м и сложнее утепление.',
  },
];

/** Comfortable timber-frame U-stair calculation for 2.98 m floor-to-floor (2.70 m ceiling + 0.28 m acoustic slab). */
export const DOUBLE_STAIR_SPEC = {
  floorToFloorM: 2.98, // 2.70 m ceiling + 0.28 m acoustic timber floor slab
  risers: 17, // 6 straight + 5 radial winders + 6 straight
  straightTreadsPerFlight: 5,
  winderSteps: 5,
  riserMm: 175, // 2980 / 17 = 175.3 mm
  treadMm: 255, // walking-line tread
  flightWidthM: 0.76, // comfortable timber stair flight
  slopeDeg: 34.5,
  blondelMm: 605, // 2*175 + 255 = 605 mm (comfort zone 600–640 mm)
  headroomMinM: 2.7,
};

export const BASE_WALL = 0.25;

/**
 * 1. ОДНОЭТАЖНЫЙ «Горизонт-93» (каркас 250 мм на 20 сваях)
 * По НАРУЖНЫМ стенам: 11.00 × 8.50 м = 93.50 м² (строго 85–95 м²!)
 * Внутри: X 0.25..10.75 (10.50 м), Y 0.25..8.25 (8.00 м). Чистая площадь = 79.38 м².
 * Особенности:
 * - Входная дверь открывается НАРУЖУ (экономит место в прихожей).
 * - В котельную вход ПРЯМО из прихожей + наружная дверь наружу.
 * - Гостиная закрыта обычными каркасными стенами 120 мм и обычной распашной дверью!
 * - Кухня 7.19 м² (≤ 10 м²) отделена от гостиной сдвижной перегородкой.
 */
const SINGLE_FLOOR_1: FloorPlanDef = {
  id: 'single-f1',
  level: 1,
  title: '1-й этаж',
  subtitle: 'Каркас 250 мм · Обычная дверь в гостиную, котельная из прихожей, кухня 6,8 м²',
  rooms: [
    {
      id: 's1-master',
      code: '1',
      name: 'Спальня',
      category: 'bedroom',
      rect: { x: 0.25, y: 0.25, w: 3.9, h: 2.8 },
      ceilingHeightM: 2.7,
      notes: 'Родительская спальня 10.92 м² на тихой северной стороне. Кровать 180×200, шкаф 2.05 м и широкий телевизор с тумбой напротив кровати.',
      equipment: ['Кровать 180×200', 'Две прикроватные тумбы', 'Шкаф-купе 2.05 м', 'Тумба и ТВ напротив кровати'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 's1-kids1',
      code: '2',
      name: 'Детская 1',
      category: 'kids',
      rect: { x: 4.27, y: 0.25, w: 3.05, h: 2.8 },
      ceilingHeightM: 2.7,
      notes: 'Прямоугольная детская 8.54 м² (8–10 м²). Кровать, письменный стол у окна и шкаф не мешают открыванию двери.',
      equipment: ['Кровать 90×195', 'Письменный стол у окна', 'Шкаф 1.25 м'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 's1-kids2',
      code: '3',
      name: 'Детская 2',
      category: 'kids',
      rect: { x: 7.44, y: 0.25, w: 3.31, h: 2.8 },
      ceilingHeightM: 2.7,
      notes: 'Светлая детская 9.27 м² (8–10 м²) с большим окном на север, кроватью, письменным столом для учёбы и шкафом.',
      equipment: ['Кровать 90×195', 'Письменный стол для учёбы', 'Шкаф 1.15 м'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 's1-study',
      code: '4',
      name: 'Кабинет / гостевая',
      shortName: 'Кабинет',
      category: 'study',
      rect: { x: 0.25, y: 3.17, w: 2.4, h: 3.0 },
      ceilingHeightM: 2.7,
      notes: 'Уединённый кабинет-гостевая 7.20 м² (≤ 10 м²) вдали от гостиной.',
      equipment: ['Раскладной диван 140×196', 'Рабочий стол у окна', 'Стеллаж'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 's1-boiler',
      code: '5',
      name: 'Котельная',
      category: 'boiler',
      rect: { x: 0.25, y: 6.29, w: 2.4, h: 1.96 },
      ceilingHeightM: 2.7,
      notes: 'Техпомещение 4.70 м² (12.7 м³ при потолке 2.70 м) под электрокотёл или настенный газовый котёл с закрытой камерой. Вход прямо из прихожей — без лишней двери на улицу.',
      equipment: ['Котёл (эл. или газ с закр. камерой)', 'Бойлер 150 л', 'Коллектор тёплого пола', 'Вход только из прихожей'],
      windowsCount: 1,
      habitable: false,
    },
    {
      id: 's1-hall',
      code: '6',
      name: 'Холл-коридор',
      shortName: 'Холл',
      category: 'hall',
      rect: { x: 2.77, y: 3.17, w: 5.5, h: 1.18 },
      ceilingHeightM: 2.7,
      notes: 'Распределительный коридор шириной 1.18 м: напрямую ведёт в спальню, детские, кабинет, ванную и через обычную дверь — в гостиную.',
      equipment: ['Ночная подсветка', 'Прямой доступ во все комнаты'],
      windowsCount: 0,
      habitable: false,
    },
    {
      id: 's1-entry-hall',
      code: '7',
      name: 'Проход в холл',
      shortName: 'Проход',
      category: 'hall',
      rect: { x: 2.77, y: 4.35, w: 1.9, h: 1.6 },
      ceilingHeightM: 2.7,
      notes: 'Отгороженный стеной от гостиной проход из прихожей в спальный коридор — грязь и верхняя одежда не попадают в жилую зону.',
      equipment: ['Прямой транзит 1.90 м', 'Обычная стена к гостиной'],
      windowsCount: 0,
      habitable: false,
    },
    {
      id: 's1-entry',
      code: '8',
      name: 'Прихожая',
      category: 'hall',
      rect: { x: 2.77, y: 5.95, w: 1.9, h: 2.3 },
      ceilingHeightM: 2.7,
      notes: 'Входная дверь открывается НАРУЖУ, поэтому вся прихожая свободна: справа шкаф 1.55 м, банкетка и зеркало, слева — прямая дверь в котельную.',
      equipment: ['Шкаф 1.55 × 0.44 м', 'Банкетка-обувница', 'Зеркало на стене', 'Входная дверь наружу'],
      windowsCount: 0,
      habitable: false,
    },
    {
      id: 's1-living',
      code: '9',
      name: 'Гостиная',
      category: 'living',
      rect: { x: 4.79, y: 4.47, w: 3.36, h: 3.78 },
      ceilingHeightM: 2.7,
      notes: 'Закрыта от прихожей и холла обычными каркасными стенами 120 мм с распашной дверью 85 см. С кухней образует единое открытое пространство 19.89 м² с барной стойкой на 3 места и большим ТВ на глухой стене.',
      equipment: ['Диван 2.1 м', 'Большой ТВ 65″ на тумбе', 'Журнальный столик', 'Барная стойка на 3 места'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 's1-bath',
      code: '10',
      name: 'Ванная',
      category: 'bath',
      rect: { x: 8.39, y: 3.17, w: 2.36, h: 2.06 },
      ceilingHeightM: 2.7,
      notes: 'Полноценная ванная 4.86 м² на общей мокрой стене с кухней. Дверь открывается в полностью свободный угол.',
      equipment: ['Ванна 165×72 см', 'Раковина под окном', 'Унитаз', 'Стиральная машина'],
      windowsCount: 1,
      habitable: false,
    },
    {
      id: 's1-kitchen',
      code: '11',
      name: 'Кухня',
      category: 'kitchen',
      rect: { x: 8.27, y: 5.35, w: 2.48, h: 2.9 },
      ceilingHeightM: 2.7,
      notes: 'Открытая компактная кухня 7.19 м² (≤ 10 м²) без лишней двери: Г-гарнитур, холодильник и обеденная барная стойка к гостиной.',
      equipment: ['Г-образный гарнитур', 'Барная стойка-полуостров (3 стула)', 'Мойка на общей стене с ванной', 'Варочная панель', 'Холодильник'],
      windowsCount: 1,
      habitable: false,
    },
  ],
  interiorWalls: [
    // Несущая каркасная стена 120 мм (осевая)
    { x: 0.25, y: 3.05, w: 10.5, h: 0.12, kind: 'loadbearing' },
    // Спальный ряд (север) — выровнен так, чтобы вход в Детскую 2 полностью попадал в холл
    { x: 4.15, y: 0.25, w: 0.12, h: 2.8, kind: 'partition' },
    { x: 7.32, y: 0.25, w: 0.12, h: 2.8, kind: 'partition' },
    // Левый блок: кабинет + котельная
    { x: 2.65, y: 3.17, w: 0.12, h: 5.08, kind: 'partition' },
    { x: 0.25, y: 6.17, w: 2.4, h: 0.12, kind: 'partition' },
    // Обычные каркасные стены, полностью закрывающие гостиную от прихожей и холла
    { x: 4.67, y: 4.35, w: 0.12, h: 3.9, kind: 'partition' },
    { x: 4.79, y: 4.35, w: 3.48, h: 0.12, kind: 'partition' },
    // Правый мокрый узел: ванная + кухня (сдвинута к востоку от двери Детской 2)
    { x: 8.27, y: 3.17, w: 0.12, h: 2.18, kind: 'partition' },
    { x: 8.39, y: 5.23, w: 2.36, h: 0.12, kind: 'partition' },
  ],
  windows: [
    { id: 's1w-1', side: 'north', start: 1.5, length: 1.45, label: '1.45 м' },
    { id: 's1w-3', side: 'north', start: 5.1, length: 1.25, label: '1.25 м' },
    { id: 's1w-4', side: 'north', start: 8.45, length: 1.25, label: '1.25 м' },
    { id: 's1w-6', side: 'west', start: 4.25, length: 1.1, label: '1.1 м' },
    { id: 's1w-7', side: 'west', start: 6.5, length: 0.65, label: '0.65 м' },
    { id: 's1w-8', side: 'south', start: 5.45, length: 2.0, label: '2.0 м' },
    { id: 's1w-10', side: 'east', start: 3.65, length: 0.78, label: '0.78 м' },
    { id: 's1w-11', side: 'east', start: 6.2, length: 1.05, label: '1.05 м' },
  ],
  doors: [
    { id: 's1d-master', x: 3.25, y: 3.05, orientation: 'h', width: 0.8, wallThickness: 0.12, swing: 'up', hinge: 'end' },
    { id: 's1d-kids1', x: 4.38, y: 3.05, orientation: 'h', width: 0.78, wallThickness: 0.12, swing: 'up', hinge: 'start' },
    { id: 's1d-kids2', x: 7.48, y: 3.05, orientation: 'h', width: 0.76, wallThickness: 0.12, swing: 'up', hinge: 'start' },
    { id: 's1d-study', x: 2.65, y: 3.35, orientation: 'v', width: 0.78, wallThickness: 0.12, swing: 'left', hinge: 'start' },
    { id: 's1d-bath', x: 8.27, y: 3.3, orientation: 'v', width: 0.74, wallThickness: 0.12, swing: 'right', hinge: 'start' },
    { id: 's1d-boiler-in', x: 2.65, y: 6.72, orientation: 'v', width: 0.78, wallThickness: 0.12, swing: 'left', hinge: 'start' },
    // Обычная распашная дверь в гостиную из холла!
    { id: 's1d-living', x: 4.98, y: 4.35, orientation: 'h', width: 0.85, wallThickness: 0.12, swing: 'down', hinge: 'start' },
    // Главный вход — ВСЕГДА НАРУЖУ!
    { id: 's1d-front', x: 3.04, y: 8.25, orientation: 'h', width: 0.9, wallThickness: BASE_WALL, swing: 'down', hinge: 'start', isExterior: true },
  ],
  slidingPartitions: [],
  breakfastBars: [
    {
      id: 'bb-single-kl',
      rect: { x: 8.02, y: 5.5, w: 0.56, h: 1.78 },
      orientation: 'v',
      seats: 3,
      stoolSide: 'west',
      label: 'Барная стойка',
    },
  ],
  zoneLines: [
    { x1: 2.77, y1: 4.35, x2: 4.67, y2: 4.35 },
    { x1: 2.77, y1: 5.95, x2: 4.67, y2: 5.95 },
    { x1: 8.33, y1: 5.35, x2: 8.33, y2: 8.25 },
  ],
};

/**
 * 2. ДВУХЭТАЖНЫЙ «Вертикаль-95» (каркас 250 мм на 15 сваях)
 * Чистая площадь внутри: 47.32 + 47.23 = 94.55 м² (оптимально в 90–105 м² без перебора!)
 * По НАРУЖНЫМ стенам: 9.20 × 6.20 м = 57.04 × 2 = 114.08 м² (наружная всегда больше чистой из-за толщины стен 250 / 120 мм).
 * Внутри: X 0.25..8.95 (8.70 м), Y 0.25..5.95 (5.70 м).
 */
const DOUBLE_FLOOR_1: FloorPlanDef = {
  id: 'double-f1',
  level: 1,
  title: '1-й этаж',
  subtitle: 'Каркас 250 мм · Гостиная 13,8 м², кухня 7,8 м², кабинет 8,3 м², ванная и котельная',
  rooms: [
    {
      id: 'd1-living',
      code: '1',
      name: 'Гостиная',
      category: 'living',
      rect: { x: 0.25, y: 0.25, w: 5.5, h: 2.5 },
      ceilingHeightM: 2.7,
      notes: 'Уютная светлая гостиная 13.75 м². С кухней образует единое открытое пространство 21.55 м² — без лишней двери, с барной стойкой на 3 места и большим ТВ напротив дивана.',
      equipment: ['Диван 2.3 м', 'Большой ТВ 65″ на тумбе', 'Журнальный столик', 'Барная стойка на 3 места'],
      windowsCount: 1,
      habitable: true,
      labelOffset: { dx: 0.52, dy: 0.18 },
    },
    {
      id: 'd1-kitchen',
      code: '2',
      name: 'Кухня',
      category: 'kitchen',
      rect: { x: 5.83, y: 0.25, w: 3.12, h: 2.5 },
      ceilingHeightM: 2.7,
      notes: 'Открытая компактная кухня 7.80 м² (≤ 9 м²) с Г-образным гарнитуром, холодильником и барной стойкой-полуостровом к гостиной.',
      equipment: ['Г-образный гарнитур', 'Барная стойка-полуостров (3 стула)', 'Мойка под окном', 'Варочная панель', 'Холодильник'],
      windowsCount: 1,
      habitable: false,
    },
    {
      id: 'd1-study',
      code: '3',
      name: 'Кабинет / гостевая',
      shortName: 'Кабинет',
      category: 'study',
      rect: { x: 0.25, y: 2.87, w: 2.7, h: 3.08 },
      ceilingHeightM: 2.7,
      notes: 'Полноценная гостевая-кабинет 8.32 м² (8–10 м²): раскладной диван 140×194 и рабочий стол у окна.',
      equipment: ['Раскладной диван 140×194', 'Рабочий стол у окна', 'Доступ из холла'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 'd1-stair',
      code: '4',
      name: 'Лестница',
      category: 'stair',
      rect: { x: 3.07, y: 2.87, w: 1.66, h: 2.0 },
      ceilingHeightM: 2.7,
      notes: 'Удобная П-образная лестница с 5 забежными ступенями (17 подъёмов при высоте от пола до пола 2.98 м: потолок 2.70 м + перекрытие 0.28 м): шаг 175 мм, проступь 255 мм, уклон 34,5°, Блондель 605 мм, свободная высота над ступенями ≥ 2.70 м.',
      equipment: ['17 ступеней (6 + 5 забежных + 6)', 'Шаг 175×255 мм, уклон 34,5°', 'Блондель 605 мм, проход ≥ 2.70 м'],
      windowsCount: 0,
      habitable: false,
    },
    {
      id: 'd1-hall',
      code: '5',
      name: 'Холл 1 эт.',
      shortName: 'Холл',
      category: 'hall',
      rect: { x: 4.73, y: 2.87, w: 1.74, h: 2.0 },
      ceilingHeightM: 2.7,
      notes: 'Свободный центральный холл 1.74 м: раздельные входы в гостиную, ванную, котельную и кабинет.',
      equipment: ['Свободный транзит 1.74 м', 'Щиток / выключатели'],
      windowsCount: 0,
      habitable: false,
    },
    {
      id: 'd1-entry',
      code: '6',
      name: 'Прихожая',
      category: 'hall',
      rect: { x: 3.07, y: 4.87, w: 3.4, h: 1.08 },
      ceilingHeightM: 2.7,
      notes: 'Входная дверь открывается НАРУЖУ — внутри свободно помещаются шкаф-купе 1.50 м, банкетка и зеркало.',
      equipment: ['Шкаф-купе 1.50 × 0.44 м', 'Банкетка-обувница', 'Настенное зеркало', 'Входная дверь наружу'],
      windowsCount: 0,
      habitable: false,
      labelOffset: { dx: -0.62, dy: -0.2 },
    },
    {
      id: 'd1-bath',
      code: '7',
      name: 'Ванная 1 эт.',
      shortName: 'Ванная',
      category: 'bath',
      rect: { x: 6.59, y: 2.87, w: 2.36, h: 1.48 },
      ceilingHeightM: 2.7,
      notes: 'Удобный санузел 1-го этажа (3.49 м²) с душем 84×84 см, раковиной и унитазом — строго под санузлом 2-го этажа.',
      equipment: ['Душевая 84×84 см', 'Умывальник 68 см', 'Унитаз'],
      windowsCount: 1,
      habitable: false,
      labelOffset: { dx: 0.36, dy: 0.44 },
    },
    {
      id: 'd1-boiler',
      code: '8',
      name: 'Котельная',
      category: 'boiler',
      rect: { x: 6.59, y: 4.47, w: 2.36, h: 1.48 },
      ceilingHeightM: 2.7,
      notes: 'Котельная 3.49 м² (9.4 м³ при потолке 2.70 м) под электрокотёл или настенный газовый котёл с закрытой камерой сгорания. Вход из холла у прихожей, без лишней двери на улицу.',
      equipment: ['Настенный котёл', 'Бойлер', 'Коллектор тёплого пола', 'Вход из дома'],
      windowsCount: 1,
      habitable: false,
      labelOffset: { dx: -0.2, dy: 0.22 },
    },
  ],
  interiorWalls: [
    { x: 0.25, y: 2.75, w: 8.7, h: 0.12, kind: 'loadbearing' },
    { x: 2.95, y: 2.87, w: 0.12, h: 3.08, kind: 'partition' },
    { x: 6.47, y: 2.87, w: 0.12, h: 3.08, kind: 'partition' },
    { x: 6.59, y: 4.35, w: 2.36, h: 0.12, kind: 'partition' },
  ],
  windows: [
    { id: 'd1w-1', side: 'north', start: 2.0, length: 1.8, label: '1.8 м' },
    { id: 'd1w-3', side: 'north', start: 6.85, length: 1.25, label: '1.25 м' },
    { id: 'd1w-6', side: 'south', start: 0.95, length: 1.25, label: '1.25 м' },
    { id: 'd1w-7', side: 'east', start: 3.25, length: 0.7, label: '0.7 м' },
    { id: 'd1w-8', side: 'east', start: 4.85, length: 0.7, label: '0.7 м' },
  ],
  doors: [
    // Главный вход — НАРУЖУ!
    { id: 'd1d-front', x: 3.3, y: 5.95, orientation: 'h', width: 0.9, wallThickness: BASE_WALL, swing: 'down', hinge: 'start', isExterior: true },
    { id: 'd1d-living-kitchen', x: 4.85, y: 2.75, orientation: 'h', width: 0.8, wallThickness: 0.12, swing: 'up', hinge: 'start' },
    { id: 'd1d-study', x: 2.95, y: 4.98, orientation: 'v', width: 0.78, wallThickness: 0.12, swing: 'left', hinge: 'end' },
    { id: 'd1d-bath', x: 6.47, y: 3.02, orientation: 'v', width: 0.74, wallThickness: 0.12, swing: 'right', hinge: 'start' },
    { id: 'd1d-boiler-in', x: 6.47, y: 4.6, orientation: 'v', width: 0.74, wallThickness: 0.12, swing: 'right', hinge: 'start' },
  ],
  slidingPartitions: [],
  breakfastBars: [
    {
      id: 'bb-double-kl',
      rect: { x: 5.48, y: 0.35, w: 0.56, h: 1.54 },
      orientation: 'v',
      seats: 3,
      stoolSide: 'west',
      label: 'Барная стойка',
    },
  ],
  zoneLines: [
    { x1: 3.07, y1: 4.87, x2: 6.47, y2: 4.87 },
    { x1: 5.79, y1: 0.25, x2: 5.79, y2: 2.75 },
  ],
};

const DOUBLE_FLOOR_2: FloorPlanDef = {
  id: 'double-f2',
  level: 2,
  title: '2-й этаж',
  subtitle: 'Спальня родителей 13,0 м² со шкафом-буфером, две детские 8,3–8,5 м², ванная и постирочная',
  rooms: [
    {
      id: 'd2-master',
      code: '1',
      name: 'Спальня родителей',
      shortName: 'Спальня',
      category: 'bedroom',
      rect: { x: 0.25, y: 0.25, w: 5.2, h: 2.5 },
      ceilingHeightM: 2.7,
      notes: 'Уютная родительская спальня 13.00 м²: кровать по западной стене, шкаф-буфер вдоль перегородки с детской и ТВ на тумбе прямо напротив кровати.',
      equipment: ['Кровать 180×200', 'Шкаф-буфер 1.82 м к Детской 1', 'Тумба и ТВ напротив кровати'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 'd2-kids1',
      code: '2',
      name: 'Детская 1',
      category: 'kids',
      rect: { x: 5.57, y: 0.25, w: 3.38, h: 2.5 },
      ceilingHeightM: 2.7,
      notes: 'Рациональная детская 8.45 м² (8–10 м²) с большим окном на север, кроватью 90×195, письменным столом для учёбы и шкафом.',
      equipment: ['Кровать 90×195', 'Письменный стол 1.15 м для учёбы', 'Шкаф 1.32 м'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 'd2-kids2',
      code: '3',
      name: 'Детская 2',
      category: 'kids',
      rect: { x: 0.25, y: 2.87, w: 2.7, h: 3.08 },
      ceilingHeightM: 2.7,
      notes: 'Светлая детская 8.32 м² (8–10 м²) с окном на юг, кроватью, письменным столом для учёбы и шкафом.',
      equipment: ['Кровать 90×195', 'Письменный стол 1.15 м для учёбы', 'Шкаф 1.28 м'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 'd2-stair',
      code: '4',
      name: 'Лестничный проём',
      shortName: 'Лестница',
      category: 'stair',
      rect: { x: 3.07, y: 2.87, w: 1.66, h: 2.0 },
      ceilingHeightM: 2.7,
      notes: 'Строго над лестницей 1-го этажа (1.66 × 2.00 м, 17 ступеней, шаг 175×255 мм, Блондель 605 мм, высота над проёмом 2.70 м).',
      equipment: ['17 ступеней', 'Ограждение по периметру проёма'],
      windowsCount: 0,
      habitable: false,
    },
    {
      id: 'd2-hall-upper',
      code: '5',
      name: 'Галерея 2 эт.',
      shortName: 'Галерея',
      category: 'hall',
      rect: { x: 4.73, y: 2.87, w: 1.74, h: 2.0 },
      ceilingHeightM: 2.7,
      notes: 'Светлая площадка 1.74 м: раздельные двери в спальню, Детскую 1 и ванную.',
      equipment: ['Ночная подсветка'],
      windowsCount: 0,
      habitable: false,
    },
    {
      id: 'd2-hall-landing',
      code: '6',
      name: 'Холл 2 эт.',
      shortName: 'Холл',
      category: 'hall',
      rect: { x: 3.07, y: 4.87, w: 3.4, h: 1.08 },
      ceilingHeightM: 2.7,
      notes: 'Светлая площадка у выхода с лестницы с окном на южном фасаде и входом в постирочную.',
      equipment: ['Окно на южном фасаде'],
      windowsCount: 1,
      habitable: false,
    },
    {
      id: 'd2-bath',
      code: '7',
      name: 'Ванная 2 эт.',
      shortName: 'Ванная',
      category: 'bath',
      rect: { x: 6.59, y: 2.87, w: 2.36, h: 1.88 },
      ceilingHeightM: 2.7,
      notes: 'Полноценная ванная 4.44 м² строго над санузлом 1-го этажа — один вертикальный стояк.',
      equipment: ['Ванна 168×72 см', 'Умывальник 78 см', 'Унитаз'],
      windowsCount: 1,
      habitable: false,
    },
    {
      id: 'd2-laundry',
      code: '8',
      name: 'Постирочная',
      shortName: 'Постир.',
      category: 'storage',
      rect: { x: 6.59, y: 4.87, w: 2.36, h: 1.08 },
      ceilingHeightM: 2.7,
      notes: 'Компактная постирочная-кладовая 2.55 м² над котельной (общий стояк) для стирально-сушильной колонны и бельевых полок.',
      equipment: ['Стирально-сушильная колонна', 'Стеллаж для белья'],
      windowsCount: 0,
      habitable: false,
      labelOffset: { dx: -0.46, dy: 0.0 },
    },
  ],
  interiorWalls: [
    { x: 0.25, y: 2.75, w: 8.7, h: 0.12, kind: 'loadbearing' },
    { x: 5.45, y: 0.25, w: 0.12, h: 2.5, kind: 'partition' },
    { x: 2.95, y: 2.87, w: 0.12, h: 3.08, kind: 'partition' },
    { x: 6.47, y: 2.87, w: 0.12, h: 3.08, kind: 'partition' },
    { x: 6.59, y: 4.75, w: 2.36, h: 0.12, kind: 'partition' },
  ],
  windows: [
    { id: 'd2w-1', side: 'north', start: 1.85, length: 1.6, label: '1.6 м' },
    { id: 'd2w-3', side: 'north', start: 6.75, length: 1.25, label: '1.25 м' },
    { id: 'd2w-6', side: 'south', start: 0.95, length: 1.25, label: '1.25 м' },
    { id: 'd2w-7', side: 'south', start: 4.15, length: 1.15, label: '1.15 м' },
    { id: 'd2w-8', side: 'east', start: 3.4, length: 0.78, label: '0.78 м' },
  ],
  doors: [
    { id: 'd2d-master', x: 4.65, y: 2.75, orientation: 'h', width: 0.76, wallThickness: 0.12, swing: 'up', hinge: 'start' },
    { id: 'd2d-kids1', x: 5.7, y: 2.75, orientation: 'h', width: 0.74, wallThickness: 0.12, swing: 'up', hinge: 'start' },
    { id: 'd2d-kids2', x: 2.95, y: 4.98, orientation: 'v', width: 0.78, wallThickness: 0.12, swing: 'left', hinge: 'end' },
    { id: 'd2d-bath', x: 6.47, y: 3.02, orientation: 'v', width: 0.74, wallThickness: 0.12, swing: 'right', hinge: 'start' },
    { id: 'd2d-laundry', x: 6.47, y: 5.02, orientation: 'v', width: 0.72, wallThickness: 0.12, swing: 'right', hinge: 'start' },
  ],
  slidingPartitions: [],
  breakfastBars: [],
  zoneLines: [
    { x1: 3.07, y1: 4.87, x2: 6.47, y2: 4.87 },
  ],
};

/**
 * 3. НОВЫЙ ОДНОЭТАЖНЫЙ «Поляна-94» — крылья родители / дети (каркас 250 мм на 20 сваях)
 * По НАРУЖНЫМ стенам: 11.70 × 8.00 м = 93.60 м² (строго 85–95 м²!)
 * Внутри: X 0.25..11.45 (11.20 м), Y 0.25..7.75 (7.50 м). Чистая площадь = 79.32 м².
 * Спальня родителей на ЗАПАДЕ отделена от детских на ВОСТОКЕ буфером 5.88 м!
 * (гостиная + кухня + холл + прихожая + кабинет — НОЛЬ общих стен с детскими!)
 */
const SPLIT_SINGLE_FLOOR_1: FloorPlanDef = {
  id: 'split-f1',
  level: 1,
  title: '1-й этаж (разнесённые крылья)',
  subtitle: 'Родительское крыло (запад) отделено от детских (восток) на 5,9 м — ноль общих стен',
  rooms: [
    // Западное крыло (Родители + ванная + котельная)
    {
      id: 'p-master',
      code: '1',
      name: 'Спальня родителей',
      shortName: 'Спальня',
      category: 'bedroom',
      rect: { x: 0.25, y: 0.25, w: 2.8, h: 4.1 },
      ceilingHeightM: 2.7,
      notes: 'Уединённое западное крыло 11.48 м². От детских на востоке её отделяет центральный блок 5.88 м. Напротив кровати — тумба под телевизор.',
      equipment: ['Кровать 160×200', 'Шкаф-купе 1.80 м', 'Тумба и ТВ напротив кровати'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 'p-bath',
      code: '2',
      name: 'Ванная',
      category: 'bath',
      rect: { x: 0.25, y: 4.47, w: 2.8, h: 1.6 },
      ceilingHeightM: 2.7,
      notes: 'Рядом со спальней родителей (4.48 м²) и удобно доступна из общего холла — ночной путь от спальни всего пара шагов.',
      equipment: ['Ванна 165×72 см', 'Умывальник', 'Унитаз'],
      windowsCount: 1,
      habitable: false,
    },
    {
      id: 'p-boiler',
      code: '3',
      name: 'Котельная',
      category: 'boiler',
      rect: { x: 0.25, y: 6.19, w: 2.8, h: 1.56 },
      ceilingHeightM: 2.7,
      notes: 'Техпомещение 4.37 м² (11.8 м³ при потолке 2.70 м): вход прямо из прихожей — без лишней двери на улицу.',
      equipment: ['Котёл (эл. / газ с закр. камерой)', 'Бойлер', 'Коллектор ТП', 'Вход только из прихожей'],
      windowsCount: 1,
      habitable: false,
    },

    // Центральный буфер (5.76 м!)
    {
      id: 'p-living',
      code: '4',
      name: 'Гостиная',
      category: 'living',
      rect: { x: 3.17, y: 0.25, w: 3.48, h: 3.2 },
      ceilingHeightM: 2.7,
      notes: 'Единое пространство кухни-гостиной 18.18 м² с обычной дверью из холла, барной стойкой на 3 места и большим ТВ напротив дивана.',
      equipment: ['Диван 2.0 м', 'Большой ТВ 65″ на тумбе', 'Барная стойка на 3 места'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 'p-kitchen',
      code: '5',
      name: 'Кухня',
      category: 'kitchen',
      rect: { x: 6.73, y: 0.25, w: 2.2, h: 3.2 },
      ceilingHeightM: 2.7,
      notes: 'Открытая компактная кухня 7.04 м² (≤ 10 м²) в центре дома — зонирована от гостиной барной стойкой.',
      equipment: ['Гарнитур вдоль восточной и северной стен', 'Барная стойка-полуостров (3 стула)', 'Мойка под окном', 'Варочная панель', 'Холодильник'],
      windowsCount: 1,
      habitable: false,
    },
    {
      id: 'p-hall',
      code: '6',
      name: 'Холл-буфер',
      shortName: 'Холл',
      category: 'hall',
      rect: { x: 3.17, y: 3.57, w: 5.76, h: 1.63 },
      ceilingHeightM: 2.7,
      notes: 'Широкая буферная галерея 1.63 м, которая физически и акустически разводит западное (родители) и восточное (дети) крылья дома.',
      equipment: ['Звукоизоляционный буфер', 'Раздельные входы во все комнаты'],
      windowsCount: 0,
      habitable: false,
    },
    {
      id: 'p-entry',
      code: '7',
      name: 'Прихожая',
      category: 'hall',
      rect: { x: 3.17, y: 5.32, w: 2.32, h: 2.43 },
      ceilingHeightM: 2.7,
      notes: 'Просторная тёплая прихожая 5.64 м²: входная дверь открывается НАРУЖУ, справа шкаф 1.65 м с банкеткой и зеркалом, слева — прямая дверь в котельную.',
      equipment: ['Шкаф-купе 1.65 × 0.45 м', 'Банкетка-обувница', 'Настенное зеркало', 'Входная дверь наружу'],
      windowsCount: 0,
      habitable: false,
    },
    {
      id: 'p-study',
      code: '8',
      name: 'Кабинет / гостевая',
      shortName: 'Кабинет',
      category: 'study',
      rect: { x: 5.61, y: 5.32, w: 3.32, h: 2.43 },
      ceilingHeightM: 2.7,
      notes: 'Кабинет-гостевая 8.07 м² (≤ 10 м²) у южного фасада — вынесен далеко от спальни родителей.',
      equipment: ['Раскладной диван 140×195', 'Рабочий стол у окна', 'Стеллаж'],
      windowsCount: 1,
      habitable: true,
      labelOffset: { dx: -0.46, dy: -0.12 },
    },

    // Восточное крыло (Дети — 5.88 м от спальни родителей!)
    {
      id: 'p-kids1',
      code: '9',
      name: 'Детская 1',
      category: 'kids',
      rect: { x: 9.05, y: 0.25, w: 2.4, h: 4.03 },
      ceilingHeightM: 2.7,
      notes: 'Светлая детская 9.67 м² (8–10 м²) в отдельном восточном крыле — 5.88 м от спальни родителей, оборудована письменным столом для учёбы.',
      equipment: ['Кровать 90×195', 'Письменный стол для учёбы', 'Шкаф 1.15 м'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 'p-kids2',
      code: '10',
      name: 'Детская 2',
      category: 'kids',
      rect: { x: 9.05, y: 4.4, w: 2.4, h: 3.35 },
      ceilingHeightM: 2.7,
      notes: 'Вторая детская 8.04 м² (8–10 м²) на солнечной восточной стороне в общем детском крыле, со столом для учёбы.',
      equipment: ['Кровать 90×195', 'Письменный стол для учёбы', 'Шкаф 1.05 м'],
      windowsCount: 1,
      habitable: true,
    },
  ],
  interiorWalls: [
    // Западная ось (родительское крыло)
    { x: 3.05, y: 0.25, w: 0.12, h: 7.5, kind: 'loadbearing' },
    { x: 0.25, y: 4.35, w: 2.8, h: 0.12, kind: 'partition' },
    { x: 0.25, y: 6.07, w: 2.8, h: 0.12, kind: 'partition' },
    // Центральная стена (закрывает гостиную и кухню от холла)
    { x: 3.17, y: 3.45, w: 5.76, h: 0.12, kind: 'partition' },
    // Прихожая / кабинет
    { x: 5.49, y: 5.2, w: 3.44, h: 0.12, kind: 'partition' },
    { x: 5.49, y: 5.32, w: 0.12, h: 2.43, kind: 'partition' },
    // Восточная ось (детское крыло)
    { x: 8.93, y: 0.25, w: 0.12, h: 7.5, kind: 'loadbearing' },
    { x: 9.05, y: 4.28, w: 2.4, h: 0.12, kind: 'partition' },
  ],
  windows: [
    { id: 'pw-1', side: 'north', start: 0.9, length: 1.4, label: '1.4 м' },
    { id: 'pw-3', side: 'west', start: 4.95, length: 0.72, label: '0.72 м' },
    { id: 'pw-4', side: 'west', start: 6.38, length: 0.65, label: '0.65 м' },
    { id: 'pw-5', side: 'north', start: 4.05, length: 1.85, label: '1.85 м' },
    { id: 'pw-6', side: 'north', start: 7.2, length: 1.15, label: '1.15 м' },
    { id: 'pw-7', side: 'south', start: 6.7, length: 1.4, label: '1.4 м' },
    { id: 'pw-9', side: 'east', start: 1.7, length: 1.25, label: '1.25 м' },
    { id: 'pw-10', side: 'east', start: 5.5, length: 1.2, label: '1.2 м' },
  ],
  doors: [
    // Родительское крыло
    { id: 'pd-master', x: 3.05, y: 3.53, orientation: 'v', width: 0.76, wallThickness: 0.12, swing: 'left', hinge: 'end' },
    { id: 'pd-bath', x: 3.05, y: 4.5, orientation: 'v', width: 0.74, wallThickness: 0.12, swing: 'left', hinge: 'start' },
    { id: 'pd-boiler-in', x: 3.05, y: 6.38, orientation: 'v', width: 0.76, wallThickness: 0.12, swing: 'left', hinge: 'start' },
    // Центр
    { id: 'pd-living', x: 3.48, y: 3.45, orientation: 'h', width: 0.84, wallThickness: 0.12, swing: 'up', hinge: 'start' },
    { id: 'pd-study', x: 5.75, y: 5.2, orientation: 'h', width: 0.76, wallThickness: 0.12, swing: 'down', hinge: 'start' },
    { id: 'pd-front', x: 3.48, y: 7.75, orientation: 'h', width: 0.9, wallThickness: BASE_WALL, swing: 'down', hinge: 'start', isExterior: true },
    // Детское крыло
    { id: 'pd-kids1', x: 8.93, y: 3.5, orientation: 'v', width: 0.74, wallThickness: 0.12, swing: 'right', hinge: 'end' },
    { id: 'pd-kids2', x: 8.93, y: 4.44, orientation: 'v', width: 0.74, wallThickness: 0.12, swing: 'right', hinge: 'start' },
  ],
  slidingPartitions: [],
  breakfastBars: [
    {
      id: 'bb-split-kl',
      rect: { x: 6.42, y: 0.33, w: 0.54, h: 1.86 },
      orientation: 'v',
      seats: 3,
      stoolSide: 'west',
      label: 'Барная стойка',
    },
  ],
  zoneLines: [
    { x1: 3.17, y1: 5.2, x2: 5.49, y2: 5.2 },
    { x1: 6.69, y1: 0.25, x2: 6.69, y2: 3.45 },
  ],
};

/**
 * 4. ДВУХЭТАЖНЫЙ «Дуэт-94» — спальня родителей И гостевая на 1 эт., дети на 2 эт. без лишнего перебора (каркас 250 мм на 15 сваях)
 * Чистая площадь внутри: 47.12 + 47.21 = 94.33 м² (строго 90–105 м²!)
 * По НАРУЖНЫМ стенам: 9.20 × 6.20 м = 57.04 × 2 = 114.08 м².
 * Внутри: X 0.25..8.95 (8.70 м), Y 0.25..5.95 (5.70 м).
 */
const MASTER_DOWN_FLOOR_1: FloorPlanDef = {
  id: 'mdup-f1',
  level: 1,
  title: '1-й этаж (родители + гостевая)',
  subtitle: 'Спальня 11,1 м² и гостевая-кабинет 6,3 м² на 1-м этаже, кухня 6,3 м², гостиная, ванная и котельная',
  rooms: [
    {
      id: 'u1-living',
      code: '1',
      name: 'Гостиная',
      category: 'living',
      rect: { x: 0.25, y: 0.25, w: 3.48, h: 2.5 },
      ceilingHeightM: 2.7,
      notes: 'Компактная гостиная 8.70 м² с открытым переходом к кухне, обеденной барной стойкой на 2 места и ТВ напротив дивана (вместе 15.00 м²).',
      equipment: ['Диван 1.9 м', 'Большой ТВ на тумбе', 'Журнальный столик', 'Барная стойка на 2 места'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 'u1-kitchen',
      code: '2',
      name: 'Кухня',
      category: 'kitchen',
      rect: { x: 3.81, y: 0.25, w: 2.52, h: 2.5 },
      ceilingHeightM: 2.7,
      notes: 'Открытая компактная кухня 6.30 м² (≤ 9 м²) с барной стойкой к гостиной — всё под рукой без лишних перегородок.',
      equipment: ['Г-образный гарнитур', 'Барная стойка (2 стула)', 'Мойка под окном', 'Варочная панель', 'Холодильник'],
      windowsCount: 1,
      habitable: false,
    },
    {
      id: 'u1-study',
      code: '3',
      name: 'Кабинет / гостевая',
      shortName: 'Кабинет',
      category: 'study',
      rect: { x: 6.45, y: 0.25, w: 2.5, h: 2.5 },
      ceilingHeightM: 2.7,
      notes: 'Уютная гостевая-кабинет 6.25 м² (≤ 10 м²) прямо на 1-м этаже — удобно для гостей и работы, отдельный вход из холла.',
      equipment: ['Раскладной диван 140×192', 'Рабочий стол 1.02 м', 'Окно на север'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 'u1-master',
      code: '4',
      name: 'Спальня родителей',
      shortName: 'Спальня',
      category: 'bedroom',
      rect: { x: 0.25, y: 2.87, w: 3.6, h: 3.08 },
      ceilingHeightM: 2.7,
      notes: 'Полноценная родительская спальня 11.09 м² на 1-м этаже (кровать 180×200, шкаф 1.75 м и тумба с ТВ напротив кровати) — полностью отделена от детских перекрытием.',
      equipment: ['Кровать 180×200', 'Шкаф-купе 1.75 м', 'Тумба и ТВ напротив кровати'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 'u1-stair',
      code: '5',
      name: 'Лестница',
      category: 'stair',
      rect: { x: 3.97, y: 2.87, w: 1.66, h: 2.0 },
      ceilingHeightM: 2.7,
      notes: 'Удобная П-образная лестница с 5 забежными ступенями (17 подъёмов при высоте от пола до пола 2.98 м: потолок 2.70 м + перекрытие 0.28 м): шаг 175 мм, проступь 255 мм, уклон 34,5°, Блондель 605 мм, проход ≥ 2.70 м.',
      equipment: ['17 ступеней', 'Блондель 605 мм, проход ≥ 2.70 м'],
      windowsCount: 0,
      habitable: false,
    },
    {
      id: 'u1-hall',
      code: '6',
      name: 'Холл 1 эт.',
      shortName: 'Холл',
      category: 'hall',
      rect: { x: 5.63, y: 2.87, w: 1.58, h: 2.0 },
      ceilingHeightM: 2.7,
      notes: 'Распределительный холл 1.58 м: прямые входы в кухню-гостиную, гостевую, ванную и котельную.',
      equipment: ['Свободный транзит 1.58 м'],
      windowsCount: 0,
      habitable: false,
    },
    {
      id: 'u1-entry',
      code: '7',
      name: 'Прихожая',
      category: 'hall',
      rect: { x: 3.97, y: 4.87, w: 3.24, h: 1.08 },
      ceilingHeightM: 2.7,
      notes: 'Входная дверь открывается НАРУЖУ, освобождая место под шкаф 1.48 м, банкетку и зеркало.',
      equipment: ['Шкаф 1.48 × 0.44 м', 'Банкетка и зеркало', 'Входная дверь наружу'],
      windowsCount: 0,
      habitable: false,
      labelOffset: { dx: -0.62, dy: -0.2 },
    },
    {
      id: 'u1-bath',
      code: '8',
      name: 'Ванная 1 эт.',
      shortName: 'Ванная',
      category: 'bath',
      rect: { x: 7.33, y: 2.87, w: 1.62, h: 1.48 },
      ceilingHeightM: 2.7,
      notes: 'Компактный санузел 2.40 м² на 1-м этаже строго под ванной 2-го этажа.',
      equipment: ['Душевая 80×80 см', 'Умывальник', 'Унитаз'],
      windowsCount: 1,
      habitable: false,
    },
    {
      id: 'u1-boiler',
      code: '9',
      name: 'Котельная',
      category: 'boiler',
      rect: { x: 7.33, y: 4.47, w: 1.62, h: 1.48 },
      ceilingHeightM: 2.7,
      notes: 'Котельная 2.40 м² (6.5 м³ при потолке 2.70 м) под электрокотёл или настенный газовый котёл с закрытой камерой сгорания. Вход из холла у прихожей, без лишней двери на улицу.',
      equipment: ['Настенный котёл', 'Бойлер', 'Вход из дома'],
      windowsCount: 1,
      habitable: false,
      labelOffset: { dx: -0.18, dy: 0.2 },
    },
  ],
  interiorWalls: [
    { x: 0.25, y: 2.75, w: 8.7, h: 0.12, kind: 'loadbearing' },
    { x: 6.33, y: 0.25, w: 0.12, h: 2.5, kind: 'partition' },
    { x: 3.85, y: 2.87, w: 0.12, h: 3.08, kind: 'partition' },
    { x: 7.21, y: 2.87, w: 0.12, h: 3.08, kind: 'partition' },
    { x: 7.33, y: 4.35, w: 1.62, h: 0.12, kind: 'partition' },
  ],
  windows: [
    { id: 'u1w-1', side: 'north', start: 1.25, length: 1.45, label: '1.45 м' },
    { id: 'u1w-3', side: 'north', start: 4.55, length: 1.1, label: '1.1 м' },
    { id: 'u1w-4', side: 'north', start: 7.1, length: 1.2, label: '1.2 м' },
    { id: 'u1w-7', side: 'south', start: 2.25, length: 1.25, label: '1.25 м' },
    { id: 'u1w-8', side: 'east', start: 3.25, length: 0.68, label: '0.68 м' },
    { id: 'u1w-9', side: 'east', start: 4.85, length: 0.68, label: '0.68 м' },
  ],
  doors: [
    // Главный вход — НАРУЖУ!
    { id: 'u1d-front', x: 4.18, y: 5.95, orientation: 'h', width: 0.9, wallThickness: BASE_WALL, swing: 'down', hinge: 'start', isExterior: true },
    { id: 'u1d-living-kitchen', x: 5.61, y: 2.75, orientation: 'h', width: 0.72, wallThickness: 0.12, swing: 'up', hinge: 'start' },
    { id: 'u1d-study', x: 6.46, y: 2.75, orientation: 'h', width: 0.72, wallThickness: 0.12, swing: 'up', hinge: 'start' },
    { id: 'u1d-master', x: 3.85, y: 4.98, orientation: 'v', width: 0.78, wallThickness: 0.12, swing: 'left', hinge: 'end' },
    { id: 'u1d-bath', x: 7.21, y: 3.02, orientation: 'v', width: 0.72, wallThickness: 0.12, swing: 'right', hinge: 'start' },
    { id: 'u1d-boiler-in', x: 7.21, y: 4.62, orientation: 'v', width: 0.72, wallThickness: 0.12, swing: 'right', hinge: 'start' },
  ],
  slidingPartitions: [],
  breakfastBars: [
    {
      id: 'bb-mdup-kl',
      rect: { x: 3.5, y: 0.35, w: 0.54, h: 1.46 },
      orientation: 'v',
      seats: 2,
      stoolSide: 'west',
      label: 'Барная стойка',
    },
  ],
  zoneLines: [
    { x1: 3.97, y1: 4.87, x2: 7.21, y2: 4.87 },
    { x1: 3.77, y1: 0.25, x2: 3.77, y2: 2.75 },
  ],
};

const MASTER_DOWN_FLOOR_2: FloorPlanDef = {
  id: 'mdup-f2',
  level: 2,
  title: '2-й этаж (детский)',
  subtitle: 'Две детские 10,7 и 11,1 м², компактная игровая 6,3 м², гардероб 4,3 м² и ванная 5,0 м²',
  rooms: [
    {
      id: 'u2-closet',
      code: '1',
      name: 'Гардероб',
      shortName: 'Гардер.',
      category: 'storage',
      rect: { x: 0.25, y: 0.25, w: 1.7, h: 2.5 },
      ceilingHeightM: 2.7,
      notes: 'Компактная гардеробная-кладовая 4.25 м² на западной стене (вход из Детской 1) — сезонные вещи и игрушки без захламления комнат.',
      equipment: ['Стеллажи и штанги вдоль стен'],
      windowsCount: 0,
      habitable: false,
      labelOffset: { dx: 0.08, dy: 0.62 },
    },
    {
      id: 'u2-kids1',
      code: '2',
      name: 'Детская 1',
      category: 'kids',
      rect: { x: 2.07, y: 0.25, w: 4.26, h: 2.5 },
      ceilingHeightM: 2.7,
      notes: 'Удобная детская 10.65 м² с собственным входом в гардеробную, кроватью 90×195, письменным столом 1.22 м для учёбы и шкафом.',
      equipment: ['Кровать 90×195', 'Письменный стол 1.22 м для учёбы', 'Шкаф 1.48 м', 'Вход в гардероб'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 'u2-lounge',
      code: '3',
      name: 'Игровая / холл',
      shortName: 'Игровая',
      category: 'hall',
      rect: { x: 6.45, y: 0.25, w: 2.5, h: 2.5 },
      ceilingHeightM: 2.7,
      notes: 'Компактная светлая игровая / учебный уголок 6.25 м² на 2-м этаже без лишнего пустого метража.',
      equipment: ['Диван 1.88 м', 'Стол для игр/занятий'],
      windowsCount: 1,
      habitable: true,
      labelOffset: { dx: -0.05, dy: 0.72 },
    },
    {
      id: 'u2-kids2',
      code: '4',
      name: 'Детская 2',
      category: 'kids',
      rect: { x: 0.25, y: 2.87, w: 3.6, h: 3.08 },
      ceilingHeightM: 2.7,
      notes: 'Светлая детская 11.09 м² на 2-м этаже с окном на юг, кроватью и письменным столом для учёбы.',
      equipment: ['Кровать 90×195', 'Письменный стол 1.15 м для учёбы', 'Шкаф 1.50 м'],
      windowsCount: 1,
      habitable: true,
    },
    {
      id: 'u2-stair',
      code: '5',
      name: 'Лестничный проём',
      shortName: 'Лестница',
      category: 'stair',
      rect: { x: 3.97, y: 2.87, w: 1.66, h: 2.0 },
      ceilingHeightM: 2.7,
      notes: 'Строго над лестницей 1-го этажа (1.66 × 2.00 м, 17 ступеней, шаг 175×255 мм, Блондель 605 мм, высота над проёмом 2.70 м).',
      equipment: ['17 ступеней', 'Ограждение по периметру'],
      windowsCount: 0,
      habitable: false,
    },
    {
      id: 'u2-hall-upper',
      code: '6',
      name: 'Галерея 2 эт.',
      shortName: 'Галерея',
      category: 'hall',
      rect: { x: 5.63, y: 2.87, w: 1.58, h: 2.0 },
      ceilingHeightM: 2.7,
      notes: 'Распределительная площадка 2-го этажа: раздельные входы в обе детские, игровую и ванную.',
      equipment: ['Ночная подсветка'],
      windowsCount: 0,
      habitable: false,
    },
    {
      id: 'u2-hall-landing',
      code: '7',
      name: 'Холл 2 эт.',
      shortName: 'Холл',
      category: 'hall',
      rect: { x: 3.97, y: 4.87, w: 3.24, h: 1.08 },
      ceilingHeightM: 2.7,
      notes: 'Светлая площадка у выхода с лестницы с окном на южном фасаде.',
      equipment: ['Окно на юг'],
      windowsCount: 1,
      habitable: false,
    },
    {
      id: 'u2-bath',
      code: '8',
      name: 'Ванная 2 эт.',
      shortName: 'Ванная',
      category: 'bath',
      rect: { x: 7.33, y: 2.87, w: 1.62, h: 3.08 },
      ceilingHeightM: 2.7,
      notes: 'Удобная детская ванная 4.99 м² строго над санузлом и котельной 1-го этажа — один стояк.',
      equipment: ['Ванна 146×72 см', 'Умывальник 82 см', 'Унитаз'],
      windowsCount: 1,
      habitable: false,
      labelOffset: { dx: 0.24, dy: 0.04 },
    },
  ],
  interiorWalls: [
    { x: 0.25, y: 2.75, w: 8.7, h: 0.12, kind: 'loadbearing' },
    { x: 1.95, y: 0.25, w: 0.12, h: 2.5, kind: 'partition' },
    { x: 6.33, y: 0.25, w: 0.12, h: 2.5, kind: 'partition' },
    { x: 3.85, y: 2.87, w: 0.12, h: 3.08, kind: 'partition' },
    { x: 7.21, y: 2.87, w: 0.12, h: 3.08, kind: 'partition' },
  ],
  windows: [
    { id: 'u2w-1', side: 'north', start: 3.55, length: 1.45, label: '1.45 м' },
    { id: 'u2w-2', side: 'north', start: 7.05, length: 1.2, label: '1.2 м' },
    { id: 'u2w-5', side: 'south', start: 1.2, length: 1.25, label: '1.25 м' },
    { id: 'u2w-6', side: 'south', start: 4.95, length: 1.15, label: '1.15 м' },
    { id: 'u2w-7', side: 'east', start: 3.7, length: 0.8, label: '0.8 м' },
  ],
  doors: [
    // Дверь из Детской 1 в гардеробную (открывается в Детскую 1)
    { id: 'u2d-closet', x: 1.95, y: 1.82, orientation: 'v', width: 0.72, wallThickness: 0.12, swing: 'right', hinge: 'end' },
    // Детская 1 из верхней галереи
    { id: 'u2d-kids1', x: 5.58, y: 2.75, orientation: 'h', width: 0.72, wallThickness: 0.12, swing: 'up', hinge: 'end' },
    // Игровая / холл из верхней галереи
    { id: 'u2d-lounge', x: 6.46, y: 2.75, orientation: 'h', width: 0.72, wallThickness: 0.12, swing: 'up', hinge: 'start' },
    // Детская 2 из южного холла
    { id: 'u2d-kids2', x: 3.85, y: 4.98, orientation: 'v', width: 0.78, wallThickness: 0.12, swing: 'left', hinge: 'end' },
    // Ванная 2 эт.
    { id: 'u2d-bath', x: 7.21, y: 3.02, orientation: 'v', width: 0.72, wallThickness: 0.12, swing: 'right', hinge: 'start' },
  ],
  slidingPartitions: [],
  breakfastBars: [],
  zoneLines: [
    { x1: 3.97, y1: 4.87, x2: 7.21, y2: 4.87 },
  ],
};

export const HOUSE_PLANS: Record<PlanVariantId, HousePlanDef> = {
  single: {
    id: 'single',
    name: 'Горизонт-93',
    subtitle: '1 этаж · 93,5 м² наруж.',
    shortTag: '1 этаж',
    baseExteriorW: 11.0,
    baseExteriorH: 8.5,
    baseOuterWallM: BASE_WALL,
    innerW: 10.5,
    innerH: 8.0,
    ceilingHeightM: 2.7,
    roofType: 'Двускатная фальцевая, угол 18° (потолки 2,70 м)',
    foundationNote: 'Свайное поле: 20 свай (шаг 5×4) · обвязка брусом 200×200 мм',
    pileCount: 20,
    pileGrid: '5×4',
    masterSeparationNote: 'Рядом с Детской 1 (базовый вариант)',
    heroImage: '/src/assets/images/single_story_house_1798386615730.jpg',
    heroImageAlt: 'Одноэтажный каркасный дом Горизонт-93 на сваях',
    floors: [SINGLE_FLOOR_1],
    summary:
      'Базовый одноэтажный каркасный дом строго 93.50 м² по наружным стенам (11.00 × 8.50 м) на 20 сваях с потолками 2.70 м. Входная дверь открывается наружу, в котельную вход прямо из прихожей, гостиная закрыта от прихожей стеной с дверью, а кухня 7.19 м² объединена с ней барной стойкой.',
    advantages: [
      'Строго 93.50 м² по наружным стенам при каркасной стене 250 мм (перегородки 120 мм)',
      'Открытая кухня-гостиная 19.89 м² с барной стойкой на 3 места и большим ТВ без лишней двери',
      'Вход в котельную прямо из прихожей (без двери на улицу); главный вход наружу с навесом',
    ],
    tradeoffs: [
      'Родительская спальня граничит с Детской 1 через каркасную перегородку 120 мм',
      'Чистая площадь внутри 79.38 м² (за вычетом толщины всех каркасных стен)',
    ],
  },
  double: {
    id: 'double',
    name: 'Вертикаль-95',
    subtitle: '2 этажа · 94,6 м² внутри',
    shortTag: '2 этажа',
    baseExteriorW: 9.2,
    baseExteriorH: 6.2,
    baseOuterWallM: BASE_WALL,
    innerW: 8.7,
    innerH: 5.7,
    ceilingHeightM: 2.7,
    roofType: 'Вальмовая холодная, угол 20° (потолки 2,70 / 2,70 м, конёк 7,61 м)',
    foundationNote: 'Свайное поле: 15 свай (шаг 5×3) · обвязка брусом 200×200 мм',
    pileCount: 15,
    pileGrid: '5×3',
    masterSeparationNote: 'Спальня и детские на 2 эт. (шкаф-буфер)',
    heroImage: '/src/assets/images/two_story_house_1798386616363.jpg',
    heroImageAlt: 'Двухэтажный каркасный дом Вертикаль-95 на сваях',
    floors: [DOUBLE_FLOOR_1, DOUBLE_FLOOR_2],
    summary:
      'Рациональный двухэтажный каркасный дом 94.55 м² чистой площади внутри (компактнее в диапазоне 90–105 м²). По наружным стенам 9.20 × 6.20 м (57.0 м²/этаж, 114.1 м² суммарно — наружная больше внутренней из-за толщины стен 250 / 120 мм). На 1-м этаже: единая кухня-гостиная 21.55 м² с барной стойкой, кабинет 8.3 м², ванная и котельная; на 2-м: спальня родителей 13.0 м² со шкафом-буфером, две детские 8.3–8.5 м², ванная и постирочная.',
    advantages: [
      'Сбалансированные комнаты без лишнего метража: спальня 13.0 м², детские 8.5 и 8.3 м², кабинет 8.3 м²',
      'Открытая кухня-гостиная 21.55 м² с барной стойкой на 3 места и без лишней двери',
      'Удобная лестница (Блондель 605 мм, 17×175×255 мм, перекрытие 28 см), потолки 2,70 м на обоих этажах',
    ],
    tradeoffs: [
      'При 94.6 м² внутри наружный контур составляет 114.1 м² (57.0 м²/этаж × 2, 15 свай)',
      'Спальня родителей на одном этаже с детскими (изолирована шкафом-буфером 48 см)',
    ],
  },
  single_split: {
    id: 'single_split',
    name: 'Поляна-94',
    subtitle: '1 этаж · Крылья (5,9 м)',
    shortTag: '1 эт. · крылья',
    baseExteriorW: 11.7,
    baseExteriorH: 8.0,
    baseOuterWallM: BASE_WALL,
    innerW: 11.2,
    innerH: 7.5,
    ceilingHeightM: 2.7,
    roofType: 'Двускатная фальцевая, угол 18° (потолки 2,70 м)',
    foundationNote: 'Свайное поле: 20 свай (шаг 5×4) · обвязка брусом 200×200 мм',
    pileCount: 20,
    pileGrid: '5×4',
    masterSeparationNote: 'Максимальная в 1 этаже: буфер 5,88 м, ноль общих стен',
    heroImage: '/src/assets/images/single_story_house_1798386615730.jpg',
    heroImageAlt: 'Одноэтажный каркасный дом Поляна-94 с разнесёнными спальнями',
    floors: [SPLIT_SINGLE_FLOOR_1],
    summary:
      'Одноэтажный каркасный дом строго 93.60 м² по наружным стенам (11.70 × 8.00 м) с потолками 2.70 м и максимальной приватностью родителей: спальня в западном крыле, обе детские в восточном — между ними 5.88 м (кухня-гостиная 18.18 м² с барной стойкой, холл и прихожая).',
    advantages: [
      'Родительская спальня отделена от детских на 5.88 м — ни одной общей стены',
      'Полноценные детские 9.67 м² и 8.04 м², кабинет 8.07 м², открытая кухня-гостиная с барной стойкой',
      'Ванная рядом со спальней родителей; котельная из прихожей без двери на улицу, навес над крыльцом',
    ],
    tradeoffs: [
      'Самый длинный фасад (11.70 м) среди всех четырёх вариантов',
      'Длиннее трасса водоснабжения и вентиляции между крыльями',
    ],
  },
  double_master_down: {
    id: 'double_master_down',
    name: 'Дуэт-94',
    subtitle: '2 этажа · 94,2 м² внутри',
    shortTag: '2 эт. · 1 эт. род.',
    baseExteriorW: 9.2,
    baseExteriorH: 6.2,
    baseOuterWallM: BASE_WALL,
    innerW: 8.7,
    innerH: 5.7,
    ceilingHeightM: 2.7,
    roofType: 'Вальмовая холодная, угол 20° (потолки 2,70 / 2,70 м, конёк 7,61 м)',
    foundationNote: 'Свайное поле: 15 свай (шаг 5×3) · обвязка брусом 200×200 мм',
    pileCount: 15,
    pileGrid: '5×3',
    masterSeparationNote: 'Максимальная: родители + гостевая на 1 эт., дети на 2 эт.',
    heroImage: '/src/assets/images/two_story_house_1798386616363.jpg',
    heroImageAlt: 'Двухэтажный каркасный дом Дуэт-94 со спальней родителей и гостевой на 1 этаже',
    floors: [MASTER_DOWN_FLOOR_1, MASTER_DOWN_FLOOR_2],
    summary:
      'Рациональный двухэтажный каркасный дом 94.18 м² чистой площади внутри (114.1 м² по наружным стенам 9.20 × 6.20 м, 15 свай, потолки 2.70 м). На 1-м этаже размещены И спальня родителей (11.1 м²), И гостевая-кабинет (6.3 м²), плюс открытая кухня-гостиная 15.0 м² с барной стойкой, ванная и котельная. На 2-м — две детские (10.7 и 11.1 м²), компактная игровая 6.3 м², гардероб 4.3 м² и ванная 5.0 м².',
    advantages: [
      'Спальня родителей (11.1 м²) И гостевая-кабинет (6.3 м²) на 1-м этаже — без лестницы для взрослых и гостей',
      'Продуманный 2-й этаж без лишнего метража: детские 10.7 и 11.1 м², игровая 6.3 м², гардероб 4.3 м²',
      'Открытая кухня-гостиная 15.00 м² с барной стойкой на 2 места, потолки 2,70 м на обоих этажах',
    ],
    tradeoffs: [
      'При 94.2 м² внутри наружный контур составляет 114.1 м² (57.0 м²/этаж × 2, 15 свай)',
      'Общая зона компактнее, чем в «Вертикали-95» (кухня + гостиная 15.0 м²)',
    ],
  },
};

export const PLAN_ORDER: PlanVariantId[] = [
  'single',
  'double',
  'single_split',
  'double_master_down',
];

export const round2 = (n: number): number => Math.round(n * 100) / 100;

export function getRoomArea(room: RoomDef): number {
  return round2(room.rect.w * room.rect.h);
}

export function getRoomVolume(room: RoomDef): number {
  return round2(room.rect.w * room.rect.h * room.ceilingHeightM);
}

export function getFloorNetArea(floor: FloorPlanDef): number {
  return round2(floor.rooms.reduce((sum, room) => sum + getRoomArea(room), 0));
}

export function getFloorHabitableArea(floor: FloorPlanDef): number {
  return round2(
    floor.rooms
      .filter((room) => room.habitable)
      .reduce((sum, room) => sum + getRoomArea(room), 0)
  );
}

export function getPlanMetrics(
  plan: HousePlanDef,
  wallSystemId: WallSystemId = 'timber_250'
): PlanMetrics {
  const wallSystem = WALL_SYSTEMS[wallSystemId];
  const wallThicknessM = wallSystem.thicknessM;
  const exteriorW = round2(plan.innerW + wallThicknessM * 2);
  const exteriorH = round2(plan.innerH + wallThicknessM * 2);
  const footprintArea = round2(exteriorW * exteriorH);
  const totalExteriorArea = round2(footprintArea * plan.floors.length);
  const innerGrossArea = round2(plan.innerW * plan.innerH);

  const floorAreas = plan.floors.map((floor) => ({
    level: floor.level,
    netArea: getFloorNetArea(floor),
    habitableArea: getFloorHabitableArea(floor),
  }));

  const totalNetArea = round2(floorAreas.reduce((sum, f) => sum + f.netArea, 0));
  const habitableArea = round2(floorAreas.reduce((sum, f) => sum + f.habitableArea, 0));

  const floor1 = plan.floors[0];
  const living = floor1.rooms.find((r) => r.category === 'living');
  const kitchen = floor1.rooms.find((r) => r.category === 'kitchen');
  const kitchenLivingCombined = round2(
    (living ? getRoomArea(living) : 0) + (kitchen ? getRoomArea(kitchen) : 0)
  );

  return {
    exteriorW,
    exteriorH,
    wallThicknessM,
    footprintArea,
    totalExteriorArea,
    innerGrossArea,
    totalNetArea,
    habitableArea,
    floorAreas,
    kitchenLivingCombined,
  };
}

export function formatMeters(value: number): string {
  return `${value.toFixed(2).replace('.', ',')} м`;
}

export function formatArea(value: number): string {
  return `${value.toFixed(2).replace('.', ',')} м²`;
}

export function formatAreaShort(value: number): string {
  return `${(Math.round((value + Number.EPSILON) * 10) / 10).toFixed(1).replace('.', ',')} м²`;
}

/** Exact axis-aligned swing clearance rectangle for any door (used in livability collision unit tests). */
export function getDoorSwingRect(door: DoorOpening): Rect {
  const r = door.width;
  if (door.orientation === 'h') {
    const y = door.swing === 'up' ? door.y - r : door.y + door.wallThickness;
    return { x: door.x, y, w: r, h: r };
  }
  const x = door.swing === 'left' ? door.x - r : door.x + door.wallThickness;
  return { x, y: door.y, w: r, h: r };
}

/** Geometry check used by unit tests to ensure zero overlapping rooms, walls, or door/fixture collisions. */
export function findRectOverlaps(
  items: Array<{ id: string; rect: Rect }>,
  eps = 0.001
): Array<[string, string]> {
  const overlaps: Array<[string, string]> = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i].rect;
      const b = items[j].rect;
      const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (overlapX > eps && overlapY > eps) {
        overlaps.push([items[i].id, items[j].id]);
      }
    }
  }
  return overlaps;
}

/** Shared single-source-of-truth critical fixture footprints (in meters) used by BOTH CadFurniture rendering AND automated collision tests! */
export const CRITICAL_FIXTURES: Record<string, Array<{ id: string; rect: Rect }>> = {
  // ── 1. Горизонт-93 ──
  's1-master': [
    { id: 's1-master-bed', rect: { x: 1.28, y: 0.33, w: 1.8, h: 1.9 } },
    { id: 's1-master-wardrobe', rect: { x: 0.33, y: 0.38, w: 0.5, h: 2.25 } },
    { id: 's1-master-tv', rect: { x: 1.43, y: 2.66, w: 1.5, h: 0.34 } },
  ],
  's1-kids1': [
    { id: 's1-kids1-bed', rect: { x: 6.24, y: 0.98, w: 0.9, h: 1.95 } },
    { id: 's1-kids1-desk', rect: { x: 5.05, y: 0.33, w: 1.1, h: 0.5 } },
    { id: 's1-kids1-wardrobe', rect: { x: 4.35, y: 0.92, w: 0.48, h: 1.25 } },
  ],
  's1-kids2': [
    { id: 's1-kids2-bed', rect: { x: 9.76, y: 0.34, w: 0.9, h: 1.95 } },
    { id: 's1-kids2-desk', rect: { x: 8.2, y: 0.33, w: 1.15, h: 0.5 } },
    { id: 's1-kids2-wardrobe', rect: { x: 7.5, y: 0.98, w: 0.48, h: 1.15 } },
  ],
  's1-study': [
    { id: 's1-study-sofa', rect: { x: 0.42, y: 5.25, w: 1.94, h: 0.82 } },
    { id: 's1-study-desk', rect: { x: 0.33, y: 3.92, w: 0.52, h: 1.1 } },
    { id: 's1-study-shelf', rect: { x: 2.26, y: 4.35, w: 0.31, h: 0.72 } },
  ],
  's1-boiler': [
    { id: 's1-boiler-unit', rect: { x: 0.38, y: 6.37, w: 0.52, h: 0.34 } },
    { id: 's1-boiler-tank', rect: { x: 1.12, y: 6.37, w: 0.5, h: 0.5 } },
    { id: 's1-boiler-manifold', rect: { x: 1.8, y: 6.36, w: 0.56, h: 0.22 } },
  ],
  's1-entry': [
    { id: 's1-entry-wardrobe', rect: { x: 4.15, y: 6.06, w: 0.44, h: 1.55 } },
    { id: 's1-entry-bench', rect: { x: 4.19, y: 7.66, w: 0.4, h: 0.52 } },
  ],
  's1-living': [
    { id: 's1-living-sofa', rect: { x: 5.45, y: 6.72, w: 2.15, h: 0.84 } },
    { id: 's1-living-tv', rect: { x: 5.98, y: 4.53, w: 1.72, h: 0.36 } },
  ],
  's1-bath': [
    { id: 's1-bath-tub', rect: { x: 9.07, y: 4.44, w: 1.6, h: 0.72 } },
    { id: 's1-bath-washer', rect: { x: 8.46, y: 4.6, w: 0.54, h: 0.54 } },
    { id: 's1-bath-vanity', rect: { x: 10.22, y: 3.6, w: 0.45, h: 0.75 } },
    { id: 's1-bath-toilet', rect: { x: 9.3, y: 3.25, w: 0.44, h: 0.58 } },
  ],
  's1-kitchen': [
    { id: 's1-kitchen-north', rect: { x: 8.58, y: 5.43, w: 1.52, h: 0.54 } },
    { id: 's1-kitchen-east', rect: { x: 10.13, y: 5.43, w: 0.54, h: 2.05 } },
    { id: 's1-kitchen-fridge', rect: { x: 10.11, y: 7.58, w: 0.56, h: 0.58 } },
  ],

  // ── 2. Вертикаль-95 ──
  'd1-living': [
    { id: 'd1-living-sofa', rect: { x: 0.6, y: 0.48, w: 2.32, h: 0.84 } },
    { id: 'd1-living-tv', rect: { x: 0.92, y: 2.35, w: 1.72, h: 0.36 } },
  ],
  'd1-kitchen': [
    { id: 'd1-kitchen-north', rect: { x: 6.65, y: 0.33, w: 1.64, h: 0.54 } },
    { id: 'd1-kitchen-east', rect: { x: 8.31, y: 0.33, w: 0.56, h: 1.68 } },
    { id: 'd1-kitchen-fridge', rect: { x: 8.29, y: 2.09, w: 0.58, h: 0.56 } },
  ],
  'd1-study': [
    { id: 'd1-study-sofa', rect: { x: 0.35, y: 2.97, w: 1.94, h: 0.84 } },
    { id: 'd1-study-desk', rect: { x: 0.35, y: 4.05, w: 0.54, h: 1.15 } },
  ],
  'd1-entry': [
    { id: 'd1-entry-wardrobe', rect: { x: 4.38, y: 5.43, w: 1.5, h: 0.44 } },
    { id: 'd1-entry-bench', rect: { x: 5.92, y: 5.48, w: 0.45, h: 0.39 } },
  ],
  'd1-bath': [
    { id: 'd1-bath-shower', rect: { x: 8.03, y: 2.95, w: 0.84, h: 0.84 } },
    { id: 'd1-bath-vanity', rect: { x: 6.71, y: 3.87, w: 0.68, h: 0.4 } },
    { id: 'd1-bath-toilet', rect: { x: 7.51, y: 2.95, w: 0.42, h: 0.5 } },
  ],
  'd1-boiler': [
    { id: 'd1-boiler-unit', rect: { x: 7.52, y: 4.55, w: 0.52, h: 0.32 } },
    { id: 'd1-boiler-tank', rect: { x: 8.22, y: 4.57, w: 0.48, h: 0.48 } },
  ],
  'd2-master': [
    { id: 'd2-master-bed', rect: { x: 0.35, y: 0.64, w: 2.0, h: 1.72 } },
    { id: 'd2-master-wardrobe', rect: { x: 3.55, y: 0.33, w: 1.82, h: 0.48 } },
    { id: 'd2-master-tv', rect: { x: 5.04, y: 0.92, w: 0.38, h: 1.02 } },
  ],
  'd2-kids1': [
    { id: 'd2-kids1-bed', rect: { x: 7.95, y: 0.35, w: 0.9, h: 1.95 } },
    { id: 'd2-kids1-desk', rect: { x: 6.56, y: 0.35, w: 1.15, h: 0.5 } },
    { id: 'd2-kids1-wardrobe', rect: { x: 5.75, y: 0.42, w: 0.46, h: 1.32 } },
  ],
  'd2-kids2': [
    { id: 'd2-kids2-bed', rect: { x: 0.35, y: 2.97, w: 1.95, h: 0.9 } },
    { id: 'd2-kids2-desk', rect: { x: 0.35, y: 4.08, w: 0.52, h: 1.15 } },
    { id: 'd2-kids2-wardrobe', rect: { x: 0.35, y: 5.39, w: 1.28, h: 0.46 } },
  ],
  'd2-bath': [
    { id: 'd2-bath-tub', rect: { x: 7.19, y: 3.94, w: 1.68, h: 0.72 } },
    { id: 'd2-bath-vanity', rect: { x: 8.39, y: 2.97, w: 0.48, h: 0.78 } },
    { id: 'd2-bath-toilet', rect: { x: 7.56, y: 2.97, w: 0.48, h: 0.4 } },
  ],
  'd2-laundry': [
    { id: 'd2-laundry-washer', rect: { x: 7.64, y: 4.97, w: 0.6, h: 0.6 } },
    { id: 'd2-laundry-shelf', rect: { x: 8.37, y: 4.97, w: 0.48, h: 0.88 } },
  ],

  // ── 3. Поляна-94 (разнесённые крылья) ──
  'p-master': [
    { id: 'p-master-bed', rect: { x: 0.88, y: 0.35, w: 1.72, h: 2.0 } },
    { id: 'p-master-wardrobe', rect: { x: 0.33, y: 2.45, w: 0.5, h: 1.8 } },
    { id: 'p-master-tv', rect: { x: 0.95, y: 3.93, w: 1.25, h: 0.36 } },
  ],
  'p-bath': [
    { id: 'p-bath-tub', rect: { x: 0.33, y: 4.55, w: 1.65, h: 0.72 } },
    { id: 'p-bath-vanity', rect: { x: 1.38, y: 5.56, w: 0.65, h: 0.42 } },
    { id: 'p-bath-toilet', rect: { x: 2.38, y: 5.52, w: 0.56, h: 0.44 } },
  ],
  'p-boiler': [
    { id: 'p-boiler-unit', rect: { x: 0.95, y: 6.27, w: 0.52, h: 0.34 } },
    { id: 'p-boiler-tank', rect: { x: 1.62, y: 6.28, w: 0.48, h: 0.48 } },
  ],
  'p-living': [
    { id: 'p-living-sofa', rect: { x: 3.45, y: 0.48, w: 2.08, h: 0.84 } },
    { id: 'p-living-tv', rect: { x: 4.52, y: 2.96, w: 1.56, h: 0.36 } },
  ],
  'p-kitchen': [
    { id: 'p-kitchen-north', rect: { x: 7.02, y: 0.33, w: 1.27, h: 0.54 } },
    { id: 'p-kitchen-east', rect: { x: 8.31, y: 0.33, w: 0.54, h: 2.25 } },
    { id: 'p-kitchen-fridge', rect: { x: 8.29, y: 2.66, w: 0.56, h: 0.56 } },
  ],
  'p-entry': [
    { id: 'p-entry-wardrobe', rect: { x: 4.96, y: 5.45, w: 0.45, h: 1.65 } },
    { id: 'p-entry-bench', rect: { x: 4.99, y: 7.16, w: 0.42, h: 0.5 } },
  ],
  'p-study': [
    { id: 'p-study-sofa', rect: { x: 6.82, y: 6.8, w: 1.96, h: 0.84 } },
    { id: 'p-study-desk', rect: { x: 7.65, y: 5.42, w: 1.16, h: 0.52 } },
  ],
  'p-kids1': [
    { id: 'p-kids1-bed', rect: { x: 10.46, y: 0.45, w: 0.9, h: 1.95 } },
    { id: 'p-kids1-desk', rect: { x: 9.25, y: 0.33, w: 1.1, h: 0.5 } },
    { id: 'p-kids1-wardrobe', rect: { x: 10.88, y: 2.95, w: 0.48, h: 1.15 } },
  ],
  'p-kids2': [
    { id: 'p-kids2-bed', rect: { x: 10.46, y: 5.65, w: 0.9, h: 1.95 } },
    { id: 'p-kids2-desk', rect: { x: 9.25, y: 7.16, w: 1.1, h: 0.5 } },
    { id: 'p-kids2-wardrobe', rect: { x: 10.88, y: 4.5, w: 0.48, h: 1.05 } },
  ],

  // ── 4. Дуэт-94 (родители + гостевая на 1 эт., дети на 2 эт.) ──
  'u1-living': [
    { id: 'u1-living-sofa', rect: { x: 0.65, y: 0.4, w: 1.92, h: 0.82 } },
    { id: 'u1-living-tv', rect: { x: 0.85, y: 2.35, w: 1.5, h: 0.35 } },
  ],
  'u1-kitchen': [
    { id: 'u1-kitchen-north', rect: { x: 4.1, y: 0.33, w: 1.52, h: 0.54 } },
    { id: 'u1-kitchen-east', rect: { x: 5.69, y: 0.33, w: 0.54, h: 1.06 } },
    { id: 'u1-kitchen-fridge', rect: { x: 5.68, y: 1.44, w: 0.56, h: 0.56 } },
  ],
  'u1-study': [
    { id: 'u1-study-sofa', rect: { x: 6.9, y: 0.35, w: 1.92, h: 0.82 } },
    { id: 'u1-study-desk', rect: { x: 7.82, y: 1.38, w: 1.02, h: 0.5 } },
  ],
  'u1-master': [
    { id: 'u1-master-bed', rect: { x: 0.35, y: 3.12, w: 2.0, h: 1.82 } },
    { id: 'u1-master-wardrobe', rect: { x: 0.35, y: 5.39, w: 1.75, h: 0.48 } },
    { id: 'u1-master-tv', rect: { x: 3.45, y: 3.35, w: 0.36, h: 1.25 } },
  ],
  'u1-entry': [
    { id: 'u1-entry-wardrobe', rect: { x: 5.14, y: 5.43, w: 1.48, h: 0.44 } },
    { id: 'u1-entry-bench', rect: { x: 6.66, y: 5.48, w: 0.44, h: 0.39 } },
  ],
  'u1-bath': [
    { id: 'u1-bath-shower', rect: { x: 8.07, y: 2.95, w: 0.8, h: 0.8 } },
    { id: 'u1-bath-vanity', rect: { x: 7.41, y: 3.88, w: 0.56, h: 0.39 } },
    { id: 'u1-bath-toilet', rect: { x: 8.29, y: 3.88, w: 0.56, h: 0.39 } },
  ],
  'u1-boiler': [
    { id: 'u1-boiler-unit', rect: { x: 8.06, y: 4.55, w: 0.4, h: 0.3 } },
    { id: 'u1-boiler-tank', rect: { x: 8.51, y: 4.57, w: 0.36, h: 0.36 } },
  ],
  'u2-closet': [
    { id: 'u2-closet-rack', rect: { x: 0.35, y: 0.35, w: 0.52, h: 2.3 } },
    { id: 'u2-closet-shelf', rect: { x: 1.33, y: 0.35, w: 0.52, h: 1.32 } },
  ],
  'u2-kids1': [
    { id: 'u2-kids1-bed', rect: { x: 2.2, y: 0.35, w: 1.95, h: 0.9 } },
    { id: 'u2-kids1-desk', rect: { x: 4.38, y: 0.35, w: 1.22, h: 0.52 } },
    { id: 'u2-kids1-wardrobe', rect: { x: 3.1, y: 2.18, w: 1.48, h: 0.48 } },
  ],
  'u2-lounge': [
    { id: 'u2-lounge-sofa', rect: { x: 6.95, y: 0.35, w: 1.88, h: 0.8 } },
    { id: 'u2-lounge-table', rect: { x: 7.45, y: 1.38, w: 0.88, h: 0.52 } },
  ],
  'u2-kids2': [
    { id: 'u2-kids2-bed', rect: { x: 0.35, y: 2.97, w: 1.95, h: 0.9 } },
    { id: 'u2-kids2-desk', rect: { x: 0.35, y: 4.1, w: 0.54, h: 1.15 } },
    { id: 'u2-kids2-wardrobe', rect: { x: 0.35, y: 5.37, w: 1.5, h: 0.48 } },
  ],
  'u2-bath': [
    { id: 'u2-bath-tub', rect: { x: 7.41, y: 5.14, w: 1.46, h: 0.72 } },
    { id: 'u2-bath-vanity', rect: { x: 8.37, y: 3.02, w: 0.48, h: 0.82 } },
    { id: 'u2-bath-toilet', rect: { x: 7.41, y: 4.26, w: 0.56, h: 0.4 } },
  ],
};
