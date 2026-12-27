export type PlanVariantId = 'single' | 'double' | 'single_split' | 'double_master_down';

export type RoomCategory =
  | 'living'
  | 'kitchen'
  | 'bedroom'
  | 'kids'
  | 'study'
  | 'bath'
  | 'boiler'
  | 'hall'
  | 'stair'
  | 'storage';

export type WallSystemId = 'timber_200' | 'timber_250' | 'timber_300';

export interface WallSystem {
  id: WallSystemId;
  label: string;
  shortLabel: string;
  thicknessM: number;
  thicknessMm: number;
  summary: string;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RoomDef {
  id: string;
  code: string;
  name: string;
  shortName?: string;
  category: RoomCategory;
  /** Interior clear rectangle in meters relative to base outer origin (0,0) with 0.25 m baseline timber-frame outer walls */
  rect: Rect;
  /** Ceiling height in meters for volume calculation (important for gas boiler room) */
  ceilingHeightM: number;
  /** Label placement overrides (optional) */
  labelOffset?: { dx: number; dy: number };
  /** Architectural notes shown in the room inspector */
  notes: string;
  /** Key furnishings/equipment listed in the room passport */
  equipment: string[];
  /** Number of natural-light windows */
  windowsCount: number;
  /** Whether room is counted as habitable (жилая) */
  habitable: boolean;
}

export interface WallSegment {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'loadbearing' | 'partition';
}

export interface WindowOpening {
  id: string;
  side: 'north' | 'south' | 'east' | 'west';
  /** Start coordinate along the exterior wall axis (x for north/south, y for east/west) */
  start: number;
  length: number;
  label?: string;
}

export interface DoorOpening {
  id: string;
  /** Wall opening origin (left/top edge of door opening along the wall) */
  x: number;
  y: number;
  orientation: 'h' | 'v';
  width: number;
  /** Thickness of the wall where the door cuts through */
  wallThickness: number;
  /** Swing direction: 'up' | 'down' for horizontal walls, 'left' | 'right' for vertical walls */
  swing: 'up' | 'down' | 'left' | 'right';
  /** Hinge edge: 'start' (min x/y) or 'end' (max x/y) */
  hinge: 'start' | 'end';
  isExterior?: boolean;
}

export interface SlidingPartitionDef {
  id: string;
  /** Vertical or horizontal rail rectangle inside the room opening */
  x: number;
  y: number;
  w: number;
  h: number;
  orientation: 'v' | 'h';
  /** Segment of the rail occupied by doors when closed vs retracted */
  openOffsetM: number;
  panels: number;
  roomAId: string;
  roomBId: string;
  label: string;
}

export interface BreakfastBarDef {
  id: string;
  rect: Rect;
  orientation: 'v' | 'h';
  seats: number;
  stoolSide: 'west' | 'east' | 'north' | 'south';
  label: string;
}

export interface ZoneLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface FloorPlanDef {
  id: string;
  level: 1 | 2;
  title: string;
  subtitle: string;
  rooms: RoomDef[];
  interiorWalls: WallSegment[];
  windows: WindowOpening[];
  doors: DoorOpening[];
  slidingPartitions: SlidingPartitionDef[];
  breakfastBars: BreakfastBarDef[];
  zoneLines: ZoneLine[];
}

export interface HousePlanDef {
  id: PlanVariantId;
  name: string;
  subtitle: string;
  shortTag: string;
  /** Base exterior wall dimensions assuming baseline 0.25 m timber-frame exterior walls */
  baseExteriorW: number;
  baseExteriorH: number;
  baseOuterWallM: number;
  /** Inner clear span inside exterior walls (remains constant across wall system changes) */
  innerW: number;
  innerH: number;
  ceilingHeightM: number;
  roofType: string;
  foundationNote: string;
  pileCount: number;
  pileGrid: string;
  masterSeparationNote: string;
  heroImage: string;
  heroImageAlt: string;
  floors: FloorPlanDef[];
  advantages: string[];
  tradeoffs: string[];
  summary: string;
}

export interface TerraceSpec {
  side: 'north' | 'south';
  /** Start X coordinate in meters relative to base outer origin (0,0) */
  x: number;
  width: number;
  depth: number;
  pileCount: number;
  /** Real glazed exterior terrace door (0.90 m wide, swings outward onto the terrace deck) */
  door: {
    x: number;
    width: number;
    hinge: 'start' | 'end';
  };
  /** Short Russian structural note shown when terrace is enabled */
  note: string;
}

export interface PlanMetrics {
  exteriorW: number;
  exteriorH: number;
  wallThicknessM: number;
  footprintArea: number;
  totalExteriorArea: number;
  innerGrossArea: number;
  totalNetArea: number;
  habitableArea: number;
  floorAreas: Array<{ level: 1 | 2; netArea: number; habitableArea: number }>;
  kitchenLivingCombined: number;
}
