import { CRITICAL_FIXTURES } from '../data/plans';
import type { Rect, RoomDef } from '../types/plan';

interface CadFurnitureProps {
  room: RoomDef;
  isFloor2?: boolean;
}

const STROKE = '#64748B';
const STROKE_LIGHT = '#94A3B8';
const FILL = '#FFFFFF';
const FILL_SOFT = '#F8FAFC';
const SW = 0.025;
const SW_THIN = 0.018;

function drawDoubleBed(bed: Rect, showNightstands = true) {
  const horizontal = bed.w > bed.h;
  if (horizontal) {
    const pH = bed.h * 0.4;
    return (
      <>
        <rect x={bed.x} y={bed.y} width={bed.w} height={bed.h} rx={0.05} fill={FILL} stroke={STROKE} strokeWidth={SW} />
        <rect x={bed.x + 0.08} y={bed.y + 0.09} width={0.34} height={pH} rx={0.04} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
        <rect x={bed.x + 0.08} y={bed.y + bed.h - 0.09 - pH} width={0.34} height={pH} rx={0.04} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
        <line x1={bed.x + 0.62} y1={bed.y} x2={bed.x + 0.62} y2={bed.y + bed.h} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
        {showNightstands && (
          <>
            <rect x={bed.x + 0.02} y={bed.y - 0.34} width={0.34} height={0.3} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
            <rect x={bed.x + 0.02} y={bed.y + bed.h + 0.04} width={0.34} height={0.3} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          </>
        )}
      </>
    );
  }
  return (
    <>
      <rect x={bed.x} y={bed.y} width={bed.w} height={bed.h} rx={0.05} fill={FILL} stroke={STROKE} strokeWidth={SW} />
      <rect x={bed.x + 0.09} y={bed.y + 0.08} width={bed.w * 0.4} height={0.34} rx={0.04} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
      <rect x={bed.x + bed.w - 0.09 - bed.w * 0.4} y={bed.y + 0.08} width={bed.w * 0.4} height={0.34} rx={0.04} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
      <line x1={bed.x} y1={bed.y + 0.62} x2={bed.x + bed.w} y2={bed.y + 0.62} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
      {showNightstands && (
        <>
          <rect x={bed.x - 0.42} y={bed.y + 0.02} width={0.36} height={0.36} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <rect x={bed.x + bed.w + 0.06} y={bed.y + 0.02} width={0.36} height={0.36} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
        </>
      )}
    </>
  );
}

function drawTvUnit(tv: Rect, facing: 'north' | 'south' | 'west' | 'east') {
  if (facing === 'north' || facing === 'south') {
    const scrW = Math.min(tv.w - 0.14, 1.48);
    const scrX = tv.x + (tv.w - scrW) / 2;
    const scrY = facing === 'north' ? tv.y + tv.h - 0.12 : tv.y + 0.06;
    return (
      <>
        <rect x={tv.x} y={tv.y} width={tv.w} height={tv.h} rx={0.03} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW_THIN} />
        <rect x={scrX} y={scrY} width={scrW} height={0.065} rx={0.015} fill="#1E293B" />
      </>
    );
  }
  const scrH = Math.min(tv.h - 0.12, 1.12);
  const scrY = tv.y + (tv.h - scrH) / 2;
  const scrX = facing === 'west' ? tv.x + tv.w - 0.12 : tv.x + 0.06;
  return (
    <>
      <rect x={tv.x} y={tv.y} width={tv.w} height={tv.h} rx={0.03} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW_THIN} />
      <rect x={scrX} y={scrY} width={0.065} height={scrH} rx={0.015} fill="#1E293B" />
    </>
  );
}

function drawSingleBed(bed: Rect, horizontal = false) {
  return (
    <>
      <rect x={bed.x} y={bed.y} width={bed.w} height={bed.h} rx={0.04} fill={FILL} stroke={STROKE} strokeWidth={SW} />
      {horizontal ? (
        <>
          <rect x={bed.x + 0.08} y={bed.y + 0.08} width={0.34} height={bed.h - 0.16} rx={0.04} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <line x1={bed.x + 0.56} y1={bed.y} x2={bed.x + 0.56} y2={bed.y + bed.h} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
        </>
      ) : (
        <>
          <rect x={bed.x + 0.08} y={bed.y + 0.08} width={bed.w - 0.16} height={0.34} rx={0.04} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <line x1={bed.x} y1={bed.y + 0.56} x2={bed.x + bed.w} y2={bed.y + 0.56} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
        </>
      )}
    </>
  );
}

function drawWardrobe(w: Rect, vertical = false) {
  return (
    <>
      <rect x={w.x} y={w.y} width={w.w} height={w.h} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW} />
      {vertical ? (
        <>
          <line x1={w.x} y1={w.y + w.h / 2} x2={w.x + w.w} y2={w.y + w.h / 2} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <line x1={w.x + 0.13} y1={w.y + 0.07} x2={w.x + 0.13} y2={w.y + w.h - 0.07} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} strokeDasharray="0.06 0.05" />
        </>
      ) : (
        <>
          <line x1={w.x + w.w / 2} y1={w.y} x2={w.x + w.w / 2} y2={w.y + w.h} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <line x1={w.x + 0.08} y1={w.y + 0.13} x2={w.x + w.w - 0.08} y2={w.y + 0.13} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} strokeDasharray="0.06 0.05" />
        </>
      )}
    </>
  );
}

function drawStair(
  x: number,
  y: number,
  w: number,
  h: number,
  isFloor2: boolean,
  winderSide: 'north' | 'south' = 'north'
) {
  const straightTreads = 5;
  const gap = 0.12;
  const flightW = (w - 0.08 - gap) / 2;
  const midLeft = x + 0.04 + flightW;
  const midRight = midLeft + gap;
  const turnH = 0.8;
  const flightTop = y + turnH;
  const flightH = h - turnH - 0.03;
  const stepH = flightH / straightTreads;
  const treads = Array.from({ length: straightTreads }, (_, i) => i);
  const centerTurnX = x + w / 2;
  const centerTurnY = flightTop;
  const cx = x + w / 2;
  const cy = y + h / 2;

  return (
    <g
      pointerEvents="none"
      opacity={0.92}
      transform={winderSide === 'south' ? `rotate(180 ${cx} ${cy})` : undefined}
    >
      <rect x={x + 0.04} y={y + 0.03} width={w - 0.08} height={h - 0.06} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW} />
      <line x1={midLeft} y1={flightTop} x2={midLeft} y2={y + h - 0.03} stroke={STROKE} strokeWidth={SW_THIN} />
      <line x1={midRight} y1={flightTop} x2={midRight} y2={y + h - 0.03} stroke={STROKE} strokeWidth={SW_THIN} />
      <line x1={x + 0.04} y1={flightTop} x2={midLeft} y2={flightTop} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
      <line x1={midRight} y1={flightTop} x2={x + w - 0.04} y2={flightTop} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
      <line x1={centerTurnX} y1={y + 0.03} x2={centerTurnX} y2={centerTurnY} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
      <line x1={x + 0.04} y1={y + 0.03} x2={centerTurnX} y2={centerTurnY} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
      <line x1={x + w - 0.04} y1={y + 0.03} x2={centerTurnX} y2={centerTurnY} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
      {treads.map((i) => (
        <g key={i}>
          <line x1={x + 0.04} y1={flightTop + i * stepH} x2={midLeft} y2={flightTop + i * stepH} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <line x1={midRight} y1={flightTop + i * stepH} x2={x + w - 0.04} y2={flightTop + i * stepH} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
        </g>
      ))}
      <path
        d={`M ${x + w * 0.74} ${y + h - 0.18} V ${y + 0.4} A ${w * 0.24} ${w * 0.24} 0 0 0 ${x + w * 0.26} ${y + 0.4} V ${y + h - 0.18}`}
        fill="none"
        stroke="#1B4D7E"
        strokeWidth={0.025}
      />
      <circle cx={isFloor2 ? x + w * 0.26 : x + w * 0.74} cy={y + h - 0.18} r={0.05} fill="#1B4D7E" />
      {isFloor2 ? (
        <path d={`M ${x + w * 0.66} ${y + h - 0.32} L ${x + w * 0.74} ${y + h - 0.16} L ${x + w * 0.82} ${y + h - 0.32}`} fill="none" stroke="#1B4D7E" strokeWidth={0.026} />
      ) : (
        <path d={`M ${x + w * 0.66} ${flightTop + 0.36} L ${x + w * 0.74} ${flightTop + 0.2} L ${x + w * 0.82} ${flightTop + 0.36}`} fill="none" stroke="#1B4D7E" strokeWidth={0.026} />
      )}
    </g>
  );
}

/** Draws minimalist architectural CAD furniture synced strictly with CRITICAL_FIXTURES collision bounds. */
export function CadFurniture({ room, isFloor2 = false }: CadFurnitureProps) {
  const { x, y, w, h } = room.rect;
  const findFix = (id: string) => CRITICAL_FIXTURES[room.id]?.find((f) => f.id === id)?.rect;

  switch (room.id) {
    // ── 1. ГОРИЗОНТ-93 ───────────────────────────────────────────
    case 's1-master': {
      const bed = findFix('s1-master-bed')!;
      const ward = findFix('s1-master-wardrobe')!;
      const tv = findFix('s1-master-tv')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          {drawDoubleBed(bed)}
          {drawWardrobe(ward, true)}
          {drawTvUnit(tv, 'north')}
        </g>
      );
    }
    case 's1-kids1': {
      const bed = findFix('s1-kids1-bed')!;
      const desk = findFix('s1-kids1-desk')!;
      const ward = findFix('s1-kids1-wardrobe')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          {drawSingleBed(bed)}
          <rect x={desk.x} y={desk.y} width={desk.w} height={desk.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <rect x={desk.x + 0.36} y={desk.y + desk.h + 0.05} width={0.38} height={0.32} rx={0.07} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          {drawWardrobe(ward, true)}
        </g>
      );
    }
    case 's1-kids2': {
      const bed = findFix('s1-kids2-bed')!;
      const desk = findFix('s1-kids2-desk')!;
      const ward = findFix('s1-kids2-wardrobe')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          {drawSingleBed(bed)}
          <rect x={desk.x} y={desk.y} width={desk.w} height={desk.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <rect x={desk.x + 0.36} y={desk.y + desk.h + 0.05} width={0.38} height={0.32} rx={0.07} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          {drawWardrobe(ward, true)}
        </g>
      );
    }
    case 's1-study': {
      const sofa = findFix('s1-study-sofa')!;
      const desk = findFix('s1-study-desk')!;
      const shelf = findFix('s1-study-shelf')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          {drawDoubleBed(sofa, false)}
          <rect x={desk.x} y={desk.y} width={desk.w} height={desk.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <rect x={desk.x + desk.w + 0.05} y={desk.y + 0.36} width={0.32} height={0.38} rx={0.07} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={shelf.x} y={shelf.y} width={shelf.w} height={shelf.h} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW} />
        </g>
      );
    }
    case 's1-entry': {
      const ward = findFix('s1-entry-wardrobe')!;
      const bench = findFix('s1-entry-bench')!;
      return (
        <g pointerEvents="none" opacity={0.92}>
          {drawWardrobe(ward, true)}
          <rect x={bench.x} y={bench.y} width={bench.w} height={bench.h} rx={0.03} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <rect x={x + 0.04} y={y + 1.62} width={0.05} height={0.56} fill="#BFDBFE" stroke="#1B4D7E" strokeWidth={0.014} />
        </g>
      );
    }
    case 's1-living': {
      const sofa = findFix('s1-living-sofa')!;
      const tv = findFix('s1-living-tv')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={sofa.x + 0.12} y={tv.y + tv.h + 0.18} width={sofa.w - 0.24} height={sofa.y - (tv.y + tv.h) - 0.36} rx={0.04} fill="none" stroke={STROKE_LIGHT} strokeWidth={SW_THIN} strokeDasharray="0.08 0.06" />
          <rect x={sofa.x} y={sofa.y} width={sofa.w} height={sofa.h} rx={0.05} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <line x1={sofa.x} y1={sofa.y + sofa.h - 0.18} x2={sofa.x + sofa.w} y2={sofa.y + sofa.h - 0.18} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={sofa.x + sofa.w / 2 - 0.48} y={sofa.y - 0.72} width={0.96} height={0.48} rx={0.04} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW_THIN} />
          {drawTvUnit(tv, 'south')}
        </g>
      );
    }
    case 's1-kitchen': {
      const north = findFix('s1-kitchen-north')!;
      const east = findFix('s1-kitchen-east')!;
      const fridge = findFix('s1-kitchen-fridge')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={north.x} y={north.y} width={north.w} height={north.h} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW} />
          <rect x={north.x + 0.26} y={north.y + 0.09} width={0.48} height={0.34} rx={0.03} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <rect x={east.x} y={east.y} width={east.w} height={east.h} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW} />
          <rect x={east.x + 0.07} y={east.y + 0.85} width={0.4} height={0.54} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <circle cx={east.x + 0.19} cy={east.y + 1.0} r={0.05} fill="none" stroke={STROKE} strokeWidth={SW_THIN} />
          <circle cx={east.x + 0.36} cy={east.y + 1.0} r={0.05} fill="none" stroke={STROKE} strokeWidth={SW_THIN} />
          <rect x={fridge.x} y={fridge.y} width={fridge.w} height={fridge.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <line x1={fridge.x} y1={fridge.y} x2={fridge.x + fridge.w} y2={fridge.y + fridge.h} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
        </g>
      );
    }
    case 's1-bath': {
      const tub = findFix('s1-bath-tub')!;
      const washer = findFix('s1-bath-washer')!;
      const vanity = findFix('s1-bath-vanity')!;
      const toilet = findFix('s1-bath-toilet')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={tub.x} y={tub.y} width={tub.w} height={tub.h} rx={0.08} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <rect x={tub.x + 0.08} y={tub.y + 0.08} width={tub.w - 0.16} height={tub.h - 0.16} rx={0.14} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={washer.x} y={washer.y} width={washer.w} height={washer.h} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW} />
          <circle cx={washer.x + washer.w / 2} cy={washer.y + washer.h / 2} r={0.16} fill={FILL} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={vanity.x} y={vanity.y} width={vanity.w} height={vanity.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <ellipse cx={vanity.x + vanity.w / 2} cy={vanity.y + vanity.h / 2} rx={0.12} ry={0.19} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={toilet.x} y={toilet.y} width={toilet.w} height={0.19} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <ellipse cx={toilet.x + toilet.w / 2} cy={toilet.y + 0.38} rx={0.17} ry={0.19} fill={FILL} stroke={STROKE} strokeWidth={SW} />
        </g>
      );
    }
    case 's1-boiler': {
      const unit = findFix('s1-boiler-unit')!;
      const tank = findFix('s1-boiler-tank')!;
      const man = findFix('s1-boiler-manifold')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={unit.x} y={unit.y} width={unit.w} height={unit.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <circle cx={tank.x + tank.w / 2} cy={tank.y + tank.h / 2} r={tank.w / 2} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW} />
          <rect x={man.x} y={man.y} width={man.w} height={man.h} fill={FILL} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
        </g>
      );
    }

    // ── 2. ВЕРТИКАЛЬ-95 & 4. ДУЭТ-94 ────────────────────────────
    case 'd1-living': {
      const sofa = findFix('d1-living-sofa')!;
      const tv = findFix('d1-living-tv')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={sofa.x} y={sofa.y} width={sofa.w} height={sofa.h} rx={0.05} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <line x1={sofa.x} y1={sofa.y + 0.18} x2={sofa.x + sofa.w} y2={sofa.y + 0.18} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={sofa.x + sofa.w / 2 - 0.48} y={sofa.y + sofa.h + 0.2} width={0.96} height={0.46} rx={0.04} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW_THIN} />
          <rect x={x + 3.04} y={y + 0.34} width={0.68} height={0.68} rx={0.08} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          {drawTvUnit(tv, 'north')}
        </g>
      );
    }

    case 'u1-living': {
      const sofa = findFix('u1-living-sofa')!;
      const tv = findFix('u1-living-tv')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={sofa.x} y={sofa.y} width={sofa.w} height={sofa.h} rx={0.05} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <line x1={sofa.x} y1={sofa.y + 0.18} x2={sofa.x + sofa.w} y2={sofa.y + 0.18} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={sofa.x + sofa.w / 2 - 0.44} y={sofa.y + sofa.h + 0.22} width={0.88} height={0.44} rx={0.04} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW_THIN} />
          {drawTvUnit(tv, 'north')}
        </g>
      );
    }

    case 'd1-kitchen':
    case 'u1-kitchen': {
      const north = findFix(`${room.id}-north`)!;
      const east = findFix(`${room.id}-east`)!;
      const fridge = findFix(`${room.id}-fridge`);
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={north.x} y={north.y} width={north.w} height={north.h} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW} />
          <rect x={east.x} y={east.y} width={east.w} height={east.h} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW} />
          <rect x={north.x + 0.24} y={north.y + 0.09} width={0.48} height={0.34} rx={0.03} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <rect x={east.x + 0.07} y={east.y + 0.52} width={0.4} height={0.52} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <circle cx={east.x + 0.2} cy={east.y + 0.68} r={0.05} fill="none" stroke={STROKE} strokeWidth={SW_THIN} />
          <circle cx={east.x + 0.34} cy={east.y + 0.68} r={0.05} fill="none" stroke={STROKE} strokeWidth={SW_THIN} />
          {fridge && (
            <>
              <rect x={fridge.x} y={fridge.y} width={fridge.w} height={fridge.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
              <line x1={fridge.x} y1={fridge.y} x2={fridge.x + fridge.w} y2={fridge.y + fridge.h} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
            </>
          )}
        </g>
      );
    }

    case 'd1-stair':
    case 'd2-stair':
    case 'u1-stair':
    case 'u2-stair':
      return drawStair(x, y, w, h, isFloor2, 'south');

    case 'd1-entry':
    case 'u1-entry': {
      const ward = findFix(`${room.id}-wardrobe`)!;
      const bench = findFix(`${room.id}-bench`)!;
      const isVerticalWard = ward.h > ward.w;
      return (
        <g pointerEvents="none" opacity={0.92}>
          <rect
            x={x + w - 0.94}
            y={y + h - 0.3}
            width={0.72}
            height={0.22}
            rx={0.02}
            fill={FILL_SOFT}
            stroke={STROKE_LIGHT}
            strokeWidth={SW_THIN}
            strokeDasharray="0.06 0.04"
          />
          {drawWardrobe(ward, isVerticalWard)}
          <rect x={bench.x} y={bench.y} width={bench.w} height={bench.h} rx={0.03} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <rect x={ward.x + 0.03} y={ward.y + ward.h + 0.04} width={0.042} height={Math.max(0.28, bench.h - 0.08)} fill="#BFDBFE" stroke="#1B4D7E" strokeWidth={0.012} />
        </g>
      );
    }

    case 'd1-study':
    case 'u1-study': {
      const sofa = findFix(`${room.id}-sofa`)!;
      const desk = findFix(`${room.id}-desk`)!;
      const verticalDesk = desk.h > desk.w;
      return (
        <g pointerEvents="none" opacity={0.9}>
          {drawDoubleBed(sofa, false)}
          <rect x={desk.x} y={desk.y} width={desk.w} height={desk.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          {verticalDesk ? (
            <rect x={desk.x + desk.w + 0.05} y={desk.y + 0.38} width={0.32} height={0.38} rx={0.07} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          ) : (
            <rect x={desk.x + 0.32} y={desk.y + desk.h + 0.05} width={0.38} height={0.32} rx={0.07} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          )}
        </g>
      );
    }

    case 'd1-bath': {
      const shower = findFix('d1-bath-shower')!;
      const vanity = findFix('d1-bath-vanity')!;
      const toilet = findFix('d1-bath-toilet')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={shower.x} y={shower.y} width={shower.w} height={shower.h} rx={0.04} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <line x1={shower.x} y1={shower.y} x2={shower.x + shower.w} y2={shower.y + shower.h} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <line x1={shower.x + shower.w} y1={shower.y} x2={shower.x} y2={shower.y + shower.h} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={vanity.x} y={vanity.y} width={vanity.w} height={vanity.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <ellipse cx={vanity.x + vanity.w / 2} cy={vanity.y + vanity.h / 2} rx={0.18} ry={0.12} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={toilet.x} y={toilet.y} width={toilet.w} height={0.16} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <ellipse cx={toilet.x + toilet.w / 2} cy={toilet.y + 0.3} rx={0.17} ry={0.14} fill={FILL} stroke={STROKE} strokeWidth={SW} />
        </g>
      );
    }

    case 'u1-bath': {
      const shower = findFix('u1-bath-shower')!;
      const vanity = findFix('u1-bath-vanity')!;
      const toilet = findFix('u1-bath-toilet')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={shower.x} y={shower.y} width={shower.w} height={shower.h} rx={0.04} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <line x1={shower.x} y1={shower.y} x2={shower.x + shower.w} y2={shower.y + shower.h} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <line x1={shower.x + shower.w} y1={shower.y} x2={shower.x} y2={shower.y + shower.h} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={vanity.x} y={vanity.y} width={vanity.w} height={vanity.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <ellipse cx={vanity.x + vanity.w / 2} cy={vanity.y + vanity.h / 2} rx={0.16} ry={0.11} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={toilet.x} y={toilet.y + toilet.h - 0.16} width={toilet.w} height={0.16} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <ellipse cx={toilet.x + toilet.w / 2} cy={toilet.y + 0.14} rx={0.17} ry={0.13} fill={FILL} stroke={STROKE} strokeWidth={SW} />
        </g>
      );
    }

    case 'd1-boiler':
    case 'u1-boiler':
    case 'p-boiler': {
      const unit = findFix(`${room.id}-unit`)!;
      const tank = findFix(`${room.id}-tank`)!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={unit.x} y={unit.y} width={unit.w} height={unit.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <circle cx={tank.x + tank.w / 2} cy={tank.y + tank.h / 2} r={tank.w / 2} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW} />
        </g>
      );
    }

    case 'd2-master': {
      const bed = findFix('d2-master-bed')!;
      const ward = findFix('d2-master-wardrobe')!;
      const tv = findFix('d2-master-tv')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          {drawDoubleBed(bed)}
          {drawWardrobe(ward)}
          {drawTvUnit(tv, 'west')}
        </g>
      );
    }

    case 'd2-kids1': {
      const bed = findFix('d2-kids1-bed')!;
      const desk = findFix('d2-kids1-desk')!;
      const ward = findFix('d2-kids1-wardrobe');
      return (
        <g pointerEvents="none" opacity={0.9}>
          {drawSingleBed(bed)}
          <rect x={desk.x} y={desk.y} width={desk.w} height={desk.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <rect x={desk.x + 0.42} y={desk.y + desk.h + 0.05} width={0.38} height={0.32} rx={0.07} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          {ward && drawWardrobe(ward, true)}
        </g>
      );
    }

    case 'u2-kids1': {
      const bed = findFix('u2-kids1-bed')!;
      const desk = findFix('u2-kids1-desk')!;
      const ward = findFix('u2-kids1-wardrobe');
      return (
        <g pointerEvents="none" opacity={0.9}>
          {drawSingleBed(bed, true)}
          <rect x={desk.x} y={desk.y} width={desk.w} height={desk.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <rect x={desk.x + 0.42} y={desk.y + desk.h + 0.05} width={0.38} height={0.32} rx={0.07} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          {ward && drawWardrobe(ward)}
        </g>
      );
    }

    case 'd2-kids2':
    case 'u2-kids2': {
      const bed = findFix(`${room.id}-bed`)!;
      const desk = findFix(`${room.id}-desk`)!;
      const ward = findFix(`${room.id}-wardrobe`);
      const bedHoriz = bed.w > bed.h;
      const deskVert = desk.h > desk.w;
      const deskOnSouthWall = desk.y + desk.h > y + h * 0.7;
      return (
        <g pointerEvents="none" opacity={0.9}>
          {drawSingleBed(bed, bedHoriz)}
          <rect x={desk.x} y={desk.y} width={desk.w} height={desk.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          {deskVert ? (
            <rect x={desk.x + desk.w + 0.05} y={desk.y + 0.38} width={0.32} height={0.38} rx={0.07} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          ) : (
            <rect
              x={desk.x + 0.38}
              y={deskOnSouthWall ? desk.y - 0.37 : desk.y + desk.h + 0.05}
              width={0.38}
              height={0.32}
              rx={0.07}
              fill={FILL_SOFT}
              stroke={STROKE_LIGHT}
              strokeWidth={SW_THIN}
            />
          )}
          {ward && drawWardrobe(ward, ward.h > ward.w)}
        </g>
      );
    }

    case 'd2-bath': {
      const tub = findFix('d2-bath-tub')!;
      const vanity = findFix('d2-bath-vanity')!;
      const toilet = findFix('d2-bath-toilet')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={tub.x} y={tub.y} width={tub.w} height={tub.h} rx={0.08} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <rect x={tub.x + 0.08} y={tub.y + 0.08} width={tub.w - 0.16} height={tub.h - 0.16} rx={0.14} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={vanity.x} y={vanity.y} width={vanity.w} height={vanity.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <ellipse cx={vanity.x + vanity.w / 2} cy={vanity.y + vanity.h / 2} rx={0.12} ry={0.19} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={toilet.x} y={toilet.y} width={toilet.w} height={0.16} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <ellipse cx={toilet.x + toilet.w / 2} cy={toilet.y + 0.28} rx={0.17} ry={0.13} fill={FILL} stroke={STROKE} strokeWidth={SW} />
        </g>
      );
    }

    case 'u2-bath': {
      const tub = findFix('u2-bath-tub')!;
      const vanity = findFix('u2-bath-vanity')!;
      const toilet = findFix('u2-bath-toilet')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={tub.x} y={tub.y} width={tub.w} height={tub.h} rx={0.08} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <rect x={tub.x + 0.08} y={tub.y + 0.08} width={tub.w - 0.16} height={tub.h - 0.16} rx={0.14} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={vanity.x} y={vanity.y} width={vanity.w} height={vanity.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <ellipse cx={vanity.x + vanity.w / 2} cy={vanity.y + vanity.h / 2} rx={0.12} ry={0.19} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={toilet.x} y={toilet.y} width={0.18} height={toilet.h} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <ellipse cx={toilet.x + 0.36} cy={toilet.y + toilet.h / 2} rx={0.18} ry={0.15} fill={FILL} stroke={STROKE} strokeWidth={SW} />
        </g>
      );
    }

    case 'd2-laundry': {
      const washer = findFix('d2-laundry-washer')!;
      const shelf = findFix('d2-laundry-shelf')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={washer.x} y={washer.y} width={washer.w} height={washer.h} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW} />
          <circle cx={washer.x + washer.w / 2} cy={washer.y + washer.h / 2} r={0.18} fill={FILL} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={shelf.x} y={shelf.y} width={shelf.w} height={shelf.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <line x1={shelf.x} y1={shelf.y + shelf.h / 2} x2={shelf.x + shelf.w} y2={shelf.y + shelf.h / 2} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
        </g>
      );
    }

    case 'd2-storage':
    case 'u2-storage': {
      const shelfE = findFix(`${room.id}-shelf-e`)!;
      const shelfS = findFix(`${room.id}-shelf-s`)!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          {drawWardrobe(shelfE, true)}
          {drawWardrobe(shelfS, false)}
        </g>
      );
    }

    // ── 3. ПОЛЯНА-94 (РАЗНЕСЁННЫЕ КРЫЛЬЯ) ─────────────────────────
    case 'p-master': {
      const bed = findFix('p-master-bed')!;
      const ward = findFix('p-master-wardrobe')!;
      const tv = findFix('p-master-tv')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          {drawDoubleBed(bed, false)}
          {drawWardrobe(ward, true)}
          {drawTvUnit(tv, 'north')}
        </g>
      );
    }
    case 'p-bath': {
      const tub = findFix('p-bath-tub')!;
      const vanity = findFix('p-bath-vanity')!;
      const toilet = findFix('p-bath-toilet')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={tub.x} y={tub.y} width={tub.w} height={tub.h} rx={0.08} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <rect x={tub.x + 0.08} y={tub.y + 0.08} width={tub.w - 0.16} height={tub.h - 0.16} rx={0.14} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={vanity.x} y={vanity.y} width={vanity.w} height={vanity.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <ellipse cx={vanity.x + vanity.w / 2} cy={vanity.y + vanity.h / 2} rx={0.18} ry={0.12} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={toilet.x} y={toilet.y + toilet.h - 0.18} width={toilet.w} height={0.18} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <ellipse cx={toilet.x + toilet.w / 2} cy={toilet.y + 0.17} rx={0.17} ry={0.16} fill={FILL} stroke={STROKE} strokeWidth={SW} />
        </g>
      );
    }
    case 'p-living': {
      const sofa = findFix('p-living-sofa')!;
      const tv = findFix('p-living-tv')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={sofa.x} y={sofa.y} width={sofa.w} height={sofa.h} rx={0.05} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <line x1={sofa.x} y1={sofa.y + 0.18} x2={sofa.x + sofa.w} y2={sofa.y + 0.18} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={sofa.x + sofa.w / 2 - 0.44} y={sofa.y + sofa.h + 0.24} width={0.88} height={0.5} rx={0.04} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW_THIN} />
          {drawTvUnit(tv, 'north')}
        </g>
      );
    }
    case 'p-kitchen': {
      const north = findFix('p-kitchen-north')!;
      const east = findFix('p-kitchen-east')!;
      const fridge = findFix('p-kitchen-fridge')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={north.x} y={north.y} width={north.w} height={north.h} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW} />
          <rect x={north.x + 0.22} y={north.y + 0.09} width={0.48} height={0.34} rx={0.03} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <rect x={east.x} y={east.y} width={east.w} height={east.h} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW} />
          <rect x={east.x + 0.07} y={east.y + 0.88} width={0.4} height={0.52} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <rect x={fridge.x} y={fridge.y} width={fridge.w} height={fridge.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <line x1={fridge.x} y1={fridge.y} x2={fridge.x + fridge.w} y2={fridge.y + fridge.h} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
        </g>
      );
    }
    case 'p-entry': {
      const ward = findFix('p-entry-wardrobe')!;
      const bench = findFix('p-entry-bench')!;
      return (
        <g pointerEvents="none" opacity={0.92}>
          {drawWardrobe(ward, true)}
          <rect x={bench.x} y={bench.y} width={bench.w} height={bench.h} rx={0.03} fill={FILL} stroke={STROKE} strokeWidth={SW_THIN} />
          <rect x={x + 0.04} y={y + 0.28} width={0.05} height={0.6} fill="#BFDBFE" stroke="#1B4D7E" strokeWidth={0.014} />
        </g>
      );
    }
    case 'p-study': {
      const sofa = findFix('p-study-sofa')!;
      const desk = findFix('p-study-desk')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={sofa.x} y={sofa.y} width={sofa.w} height={sofa.h} rx={0.05} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <line x1={sofa.x} y1={sofa.y + sofa.h - 0.18} x2={sofa.x + sofa.w} y2={sofa.y + sofa.h - 0.18} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={desk.x} y={desk.y} width={desk.w} height={desk.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <rect x={desk.x + 0.38} y={desk.y + desk.h + 0.05} width={0.38} height={0.32} rx={0.07} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
        </g>
      );
    }
    case 'p-kids1':
    case 'p-kids2': {
      const bed = findFix(`${room.id}-bed`)!;
      const desk = findFix(`${room.id}-desk`)!;
      const ward = findFix(`${room.id}-wardrobe`)!;
      const isSouthWallDesk = desk.y > y + h * 0.5;
      return (
        <g pointerEvents="none" opacity={0.9}>
          {drawSingleBed(bed)}
          <rect x={desk.x} y={desk.y} width={desk.w} height={desk.h} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <rect x={desk.x + 0.36} y={isSouthWallDesk ? desk.y - 0.37 : desk.y + desk.h + 0.05} width={0.38} height={0.32} rx={0.07} fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          {drawWardrobe(ward, true)}
        </g>
      );
    }

    // ── 4. ДУЭТ-94 (РОДИТЕЛИ + ГОСТЕВАЯ ВНИЗУ, ДЕТИ НАВЕРХУ) ──────
    case 'u1-master': {
      const bed = findFix('u1-master-bed')!;
      const ward = findFix('u1-master-wardrobe')!;
      const tv = findFix('u1-master-tv')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          {drawDoubleBed(bed, false)}
          {drawWardrobe(ward)}
          {drawTvUnit(tv, 'west')}
        </g>
      );
    }
    case 'u2-lounge': {
      const sofa = findFix('u2-lounge-sofa')!;
      const table = findFix('u2-lounge-table')!;
      return (
        <g pointerEvents="none" opacity={0.9}>
          <rect x={sofa.x} y={sofa.y} width={sofa.w} height={sofa.h} rx={0.05} fill={FILL} stroke={STROKE} strokeWidth={SW} />
          <line x1={sofa.x} y1={sofa.y + 0.2} x2={sofa.x + sofa.w} y2={sofa.y + 0.2} stroke={STROKE_LIGHT} strokeWidth={SW_THIN} />
          <rect x={table.x} y={table.y} width={table.w} height={table.h} rx={0.04} fill={FILL_SOFT} stroke={STROKE} strokeWidth={SW} />
        </g>
      );
    }

    default:
      return null;
  }
}
