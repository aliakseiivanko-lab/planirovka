import type { KeyboardEvent } from 'react';
import { TERRACE_SPECS, formatAreaShort, formatMeters, getRoomArea } from '../data/plans';
import type { DoorOpening, FloorPlanDef, HousePlanDef, RoomCategory, RoomDef, WindowOpening } from '../types/plan';
import { CadFurniture } from './CadFurniture';

interface FloorPlanSvgProps {
  plan: HousePlanDef;
  floor: FloorPlanDef;
  wallThicknessM: number;
  selectedRoomId: string | null;
  onSelectRoom: (roomId: string) => void;
  showFurniture: boolean;
  showDimensions: boolean;
  showWallSpecs: boolean;
  showTerrace?: boolean;
  compact?: boolean;
}

const ROOM_FILLS: Record<RoomCategory, string> = {
  living: '#FAFBFD',
  kitchen: '#F6F9FC',
  bedroom: '#FBFBFB',
  kids: '#F9FAFB',
  study: '#F8F9FA',
  bath: '#F1F6FA',
  boiler: '#F3F4F6',
  hall: '#F5F6F7',
  stair: '#F2F4F7',
  storage: '#F4F5F6',
};

const DIM_COLOR = '#475569';
const BLUEPRINT_ACCENT = '#1B4D7E';
const WALL_EXT_FILL = '#1E252D';
const WALL_INT_LOAD = '#334155';
const WALL_INT_PART = '#475569';

function renderWindow(
  win: WindowOpening,
  outerX: number,
  outerY: number,
  outerW: number,
  outerH: number,
  wallT: number
) {
  const glassStroke = '#2563EB';
  const frameStroke = '#1E293B';
  if (win.side === 'north') {
    const wy = outerY;
    return (
      <g key={win.id}>
        <rect x={win.start} y={wy - 0.01} width={win.length} height={wallT + 0.02} fill="#FFFFFF" />
        <line x1={win.start} y1={wy + wallT * 0.35} x2={win.start + win.length} y2={wy + wallT * 0.35} stroke={glassStroke} strokeWidth={0.028} />
        <line x1={win.start} y1={wy + wallT * 0.65} x2={win.start + win.length} y2={wy + wallT * 0.65} stroke={glassStroke} strokeWidth={0.028} />
        <line x1={win.start} y1={wy} x2={win.start} y2={wy + wallT} stroke={frameStroke} strokeWidth={0.03} />
        <line x1={win.start + win.length} y1={wy} x2={win.start + win.length} y2={wy + wallT} stroke={frameStroke} strokeWidth={0.03} />
        <line x1={win.start} y1={wy} x2={win.start + win.length} y2={wy} stroke="#94A3B8" strokeWidth={0.015} />
        <line x1={win.start} y1={wy + wallT} x2={win.start + win.length} y2={wy + wallT} stroke="#94A3B8" strokeWidth={0.015} />
      </g>
    );
  }
  if (win.side === 'south') {
    const wy = outerY + outerH - wallT;
    return (
      <g key={win.id}>
        <rect x={win.start} y={wy - 0.01} width={win.length} height={wallT + 0.02} fill="#FFFFFF" />
        <line x1={win.start} y1={wy + wallT * 0.35} x2={win.start + win.length} y2={wy + wallT * 0.35} stroke={glassStroke} strokeWidth={0.028} />
        <line x1={win.start} y1={wy + wallT * 0.65} x2={win.start + win.length} y2={wy + wallT * 0.65} stroke={glassStroke} strokeWidth={0.028} />
        <line x1={win.start} y1={wy} x2={win.start} y2={wy + wallT} stroke={frameStroke} strokeWidth={0.03} />
        <line x1={win.start + win.length} y1={wy} x2={win.start + win.length} y2={wy + wallT} stroke={frameStroke} strokeWidth={0.03} />
        <line x1={win.start} y1={wy} x2={win.start + win.length} y2={wy} stroke="#94A3B8" strokeWidth={0.015} />
        <line x1={win.start} y1={wy + wallT} x2={win.start + win.length} y2={wy + wallT} stroke="#94A3B8" strokeWidth={0.015} />
      </g>
    );
  }
  if (win.side === 'west') {
    const wx = outerX;
    return (
      <g key={win.id}>
        <rect x={wx - 0.01} y={win.start} width={wallT + 0.02} height={win.length} fill="#FFFFFF" />
        <line x1={wx + wallT * 0.35} y1={win.start} x2={wx + wallT * 0.35} y2={win.start + win.length} stroke={glassStroke} strokeWidth={0.028} />
        <line x1={wx + wallT * 0.65} y1={win.start} x2={wx + wallT * 0.65} y2={win.start + win.length} stroke={glassStroke} strokeWidth={0.028} />
        <line x1={wx} y1={win.start} x2={wx + wallT} y2={win.start} stroke={frameStroke} strokeWidth={0.03} />
        <line x1={wx} y1={win.start + win.length} x2={wx + wallT} y2={win.start + win.length} stroke={frameStroke} strokeWidth={0.03} />
        <line x1={wx} y1={win.start} x2={wx} y2={win.start + win.length} stroke="#94A3B8" strokeWidth={0.015} />
        <line x1={wx + wallT} y1={win.start} x2={wx + wallT} y2={win.start + win.length} stroke="#94A3B8" strokeWidth={0.015} />
      </g>
    );
  }
  // east
  const wx = outerX + outerW - wallT;
  return (
    <g key={win.id}>
      <rect x={wx - 0.01} y={win.start} width={wallT + 0.02} height={win.length} fill="#FFFFFF" />
      <line x1={wx + wallT * 0.35} y1={win.start} x2={wx + wallT * 0.35} y2={win.start + win.length} stroke={glassStroke} strokeWidth={0.028} />
      <line x1={wx + wallT * 0.65} y1={win.start} x2={wx + wallT * 0.65} y2={win.start + win.length} stroke={glassStroke} strokeWidth={0.028} />
      <line x1={wx} y1={win.start} x2={wx + wallT} y2={win.start} stroke={frameStroke} strokeWidth={0.03} />
      <line x1={wx} y1={win.start + win.length} x2={wx + wallT} y2={win.start + win.length} stroke={frameStroke} strokeWidth={0.03} />
      <line x1={wx} y1={win.start} x2={wx} y2={win.start + win.length} stroke="#94A3B8" strokeWidth={0.015} />
      <line x1={wx + wallT} y1={win.start} x2={wx + wallT} y2={win.start + win.length} stroke="#94A3B8" strokeWidth={0.015} />
    </g>
  );
}

function renderDoor(door: DoorOpening, actualOuterWallT: number) {
  const thickness = door.isExterior ? actualOuterWallT : door.wallThickness;
  const r = door.width;
  const strokeLeaf = door.isExterior ? '#1B4D7E' : '#334155';
  const strokeArc = '#94A3B8';

  if (door.orientation === 'h') {
    const clearY = door.y;
    const hingeX = door.hinge === 'start' ? door.x : door.x + r;
    const leafY = door.swing === 'up' ? clearY : clearY + thickness;
    const leafEndY = door.swing === 'up' ? leafY - r : leafY + r;
    const arcStartX = door.hinge === 'start' ? door.x + r : door.x;
    const sweep =
      (door.hinge === 'start' && door.swing === 'up') ||
      (door.hinge === 'end' && door.swing === 'down')
        ? 0
        : 1;

    return (
      <g key={door.id} pointerEvents="none">
        <rect x={door.x} y={clearY - 0.01} width={r} height={thickness + 0.02} fill="#FFFFFF" />
        <line x1={hingeX} y1={leafY} x2={hingeX} y2={leafEndY} stroke={strokeLeaf} strokeWidth={0.04} />
        <path
          d={`M ${arcStartX} ${leafY} A ${r} ${r} 0 0 ${sweep} ${hingeX} ${leafEndY}`}
          fill="none"
          stroke={strokeArc}
          strokeWidth={0.022}
          strokeDasharray="0.06 0.05"
        />
      </g>
    );
  }

  // Vertical door
  const clearX = door.x;
  const hingeY = door.hinge === 'start' ? door.y : door.y + r;
  const leafX = door.swing === 'left' ? clearX : clearX + thickness;
  const leafEndX = door.swing === 'left' ? leafX - r : leafX + r;
  const arcStartY = door.hinge === 'start' ? door.y + r : door.y;
  const sweep =
    (door.hinge === 'start' && door.swing === 'left') ||
    (door.hinge === 'end' && door.swing === 'right')
      ? 1
      : 0;

  return (
    <g key={door.id} pointerEvents="none">
      <rect x={clearX - 0.01} y={door.y} width={thickness + 0.02} height={r} fill="#FFFFFF" />
      <line x1={leafX} y1={hingeY} x2={leafEndX} y2={hingeY} stroke={strokeLeaf} strokeWidth={0.04} />
      <path
        d={`M ${leafX} ${arcStartY} A ${r} ${r} 0 0 ${sweep} ${leafEndX} ${hingeY}`}
        fill="none"
        stroke={strokeArc}
        strokeWidth={0.022}
        strokeDasharray="0.06 0.05"
      />
    </g>
  );
}

function DimTick({ x, y }: { x: number; y: number }) {
  const s = 0.09;
  return <line x1={x - s} y1={y + s} x2={x + s} y2={y - s} stroke={DIM_COLOR} strokeWidth={0.03} />;
}

function getLabelFontSize(room: RoomDef, compact: boolean): number {
  const minDim = Math.min(room.rect.w, room.rect.h);
  if (minDim < 1.0) return compact ? 0.2 : 0.19;
  if (minDim < 1.5) return compact ? 0.22 : 0.21;
  return compact ? 0.26 : 0.24;
}

export function FloorPlanSvg({
  plan,
  floor,
  wallThicknessM,
  selectedRoomId,
  onSelectRoom,
  showFurniture,
  showDimensions,
  showWallSpecs,
  showTerrace = false,
  compact = false,
}: FloorPlanSvgProps) {
  // Base inner clear span starts at (0.4, 0.4)
  const innerX = plan.baseOuterWallM;
  const innerY = plan.baseOuterWallM;
  const innerW = plan.innerW;
  const innerH = plan.innerH;

  // Dynamic exterior contour based on selected wall system thickness
  const outerX = innerX - wallThicknessM;
  const outerY = innerY - wallThicknessM;
  const outerW = innerW + wallThicknessM * 2;
  const outerH = innerH + wallThicknessM * 2;

  const terrace = showTerrace && floor.level === 1 ? TERRACE_SPECS[plan.id] : null;
  const hasNorthTerrace = terrace?.side === 'north';
  const hasSouthTerrace = terrace?.side === 'south';
  const terraceDepth = terrace?.depth ?? 0;

  const hasWestOutwardDoor = floor.doors.some(
    (d) => d.isExterior && d.orientation === 'v' && d.swing === 'left' && d.x <= innerX + 0.01
  );
  const hasEastOutwardDoor = floor.doors.some(
    (d) => d.isExterior && d.orientation === 'v' && d.swing === 'right' && d.x >= innerX + innerW - 0.01
  );
  const hasSouthOutwardDoor = floor.doors.some(
    (d) => d.isExterior && d.orientation === 'h' && d.swing === 'down' && d.y >= innerY + innerH - 0.01
  );

  const leftDimOffset = hasWestOutwardDoor ? 1.18 : 0.68;
  const rightDimOffset = hasEastOutwardDoor ? 1.12 : 0.56;
  const topDimOffset = hasNorthTerrace ? terraceDepth + 0.78 : 0.72;
  const bottomDimOffset = hasSouthTerrace
    ? Math.max(hasSouthOutwardDoor ? 1.72 : 0.56, terraceDepth + 0.78)
    : hasSouthOutwardDoor
      ? 1.72
      : 0.56;

  const padLeft = showDimensions ? (hasWestOutwardDoor ? 1.98 : 1.35) : hasWestOutwardDoor ? 1.3 : 0.65;
  const padRight = showDimensions ? (hasEastOutwardDoor ? 1.98 : 1.5) : hasEastOutwardDoor ? 1.3 : 1.05;
  const padTop = (showDimensions ? 1.35 : 0.7) + (hasNorthTerrace ? terraceDepth + 0.65 : 0);
  const padBottom =
    (showDimensions ? (hasSouthOutwardDoor ? 2.52 : 1.45) : hasSouthOutwardDoor ? 1.65 : 1.05) +
    (hasSouthTerrace ? terraceDepth + 0.45 : 0);

  const viewX = outerX - padLeft;
  const viewY = outerY - padTop;
  const viewW = outerW + padLeft + padRight;
  const viewH = outerH + padTop + padBottom;

  const patternId = `hatch-${floor.id}`;

  const handleRoomKeyDown = (e: KeyboardEvent<SVGGElement>, roomId: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectRoom(roomId);
    }
  };

  return (
    <svg
      viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
      className="w-full h-auto block select-none"
      role="img"
      aria-label={`Чертёж: ${plan.name}, ${floor.title}, наружные габариты ${formatMeters(outerW)} на ${formatMeters(outerH)}`}
      data-testid={`floorplan-svg-${floor.id}`}
    >
      <defs>
        <pattern
          id={patternId}
          width={0.18}
          height={0.18}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width={0.18} height={0.18} fill="#222B35" />
          <line x1={0} y1={0} x2={0} y2={0.18} stroke="#364250" strokeWidth={0.045} />
        </pattern>
      </defs>

      {/* Exterior wall shell (4 crisp sides framing the constant inner span) */}
      <g>
        <rect x={outerX} y={outerY} width={outerW} height={wallThicknessM} fill={`url(#${patternId})`} />
        <rect x={outerX} y={innerY + innerH} width={outerW} height={wallThicknessM} fill={`url(#${patternId})`} />
        <rect x={outerX} y={innerY} width={wallThicknessM} height={innerH} fill={`url(#${patternId})`} />
        <rect x={innerX + innerW} y={innerY} width={wallThicknessM} height={innerH} fill={`url(#${patternId})`} />
        <rect
          x={outerX}
          y={outerY}
          width={outerW}
          height={outerH}
          fill="none"
          stroke={WALL_EXT_FILL}
          strokeWidth={0.035}
        />
      </g>

      {/* Interactive rooms */}
      <g>
        {floor.rooms.map((room) => {
          const isSelected = selectedRoomId === room.id;
          const area = getRoomArea(room);
          const cx = room.rect.x + room.rect.w / 2 + (room.labelOffset?.dx ?? 0);
          const cy = room.rect.y + room.rect.h / 2 + (room.labelOffset?.dy ?? 0);
          const fontSize = getLabelFontSize(room, compact);
          const isVeryNarrow = room.rect.w < 1.0;
          const rotateVertical = isVeryNarrow && room.rect.h >= 1.4;
          const displayName =
            room.shortName && (compact || room.rect.w < 2.65) ? room.shortName : room.name;

          return (
            <g
              key={room.id}
              role="button"
              tabIndex={0}
              aria-label={`${room.name}: ${formatAreaShort(area)}, ${formatMeters(room.rect.w)} на ${formatMeters(room.rect.h)}`}
              aria-pressed={isSelected}
              onClick={() => onSelectRoom(room.id)}
              onKeyDown={(e) => handleRoomKeyDown(e, room.id)}
              className="outline-none group"
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={room.rect.x}
                y={room.rect.y}
                width={room.rect.w}
                height={room.rect.h}
                fill={isSelected ? '#E6EFF8' : ROOM_FILLS[room.category]}
                stroke={isSelected ? BLUEPRINT_ACCENT : 'transparent'}
                strokeWidth={isSelected ? 0.055 : 0}
                className="transition-colors duration-150 group-hover:fill-[#EDF3F9]"
              />
              {showFurniture && (
                <CadFurniture room={room} isFloor2={floor.level === 2} />
              )}

              {/* Room text label with subtle white backing for crisp readability over furniture */}
              <g
                pointerEvents="none"
                transform={rotateVertical ? `rotate(-90 ${cx} ${cy})` : undefined}
              >
                <text
                  x={cx}
                  y={cy - (rotateVertical ? 0.11 : isVeryNarrow ? 0.05 : 0.06)}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isSelected ? BLUEPRINT_ACCENT : '#171C22'}
                  fontFamily="Manrope, sans-serif"
                  fontWeight={600}
                  fontSize={rotateVertical ? 0.19 : fontSize}
                  paintOrder="stroke"
                  stroke={isSelected ? '#E6EFF8' : '#FFFFFF'}
                  strokeWidth={room.category === 'stair' ? 0.16 : 0.11}
                  strokeLinejoin="round"
                >
                  {displayName}
                </text>
                <text
                  x={cx}
                  y={cy + (rotateVertical ? 0.13 : isVeryNarrow ? 0.19 : 0.22)}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isSelected ? BLUEPRINT_ACCENT : '#475569'}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={500}
                  fontSize={rotateVertical ? 0.16 : Math.max(0.16, fontSize * 0.8)}
                  paintOrder="stroke"
                  stroke={isSelected ? '#E6EFF8' : '#FFFFFF'}
                  strokeWidth={room.category === 'stair' ? 0.15 : 0.1}
                  strokeLinejoin="round"
                >
                  {formatAreaShort(area)}
                </text>
                {!compact && !rotateVertical && room.rect.w >= 1.9 && room.rect.h >= 1.4 && (
                  <text
                    x={cx}
                    y={cy + 0.44}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#64748B"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight={400}
                    fontSize={0.155}
                    paintOrder="stroke"
                    stroke={isSelected ? '#E6EFF8' : '#FFFFFF'}
                    strokeWidth={0.09}
                    strokeLinejoin="round"
                  >
                    {room.rect.w.toFixed(2)}×{room.rect.h.toFixed(2)}
                  </text>
                )}
              </g>
            </g>
          );
        })}
      </g>

      {/* Subtle architectural zone lines (open transition between hall & living/kitchen) */}
      <g pointerEvents="none">
        {floor.zoneLines.map((line, i) => (
          <line
            key={i}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke="#94A3B8"
            strokeWidth={0.024}
            strokeDasharray="0.12 0.1"
          />
        ))}
      </g>

      {/* Interior load-bearing walls & partitions */}
      <g pointerEvents="none">
        {floor.interiorWalls.map((wall, idx) => (
          <rect
            key={idx}
            x={wall.x}
            y={wall.y}
            width={wall.w}
            height={wall.h}
            fill={wall.kind === 'loadbearing' ? WALL_INT_LOAD : WALL_INT_PART}
          />
        ))}
      </g>

      {/* Windows on exterior shell */}
      <g pointerEvents="none">
        {floor.windows.map((win) => renderWindow(win, outerX, outerY, outerW, outerH, wallThicknessM))}
      </g>

      {/* Doors with swing arcs (exterior door Y/X adjusted for dynamic wall thickness) */}
      <g pointerEvents="none">
        {floor.doors.map((door) => {
          let adjusted = door;
          if (door.isExterior) {
            if (door.orientation === 'h' && door.y >= innerY + innerH - 0.01) {
              adjusted = { ...door, y: innerY + innerH };
            } else if (door.orientation === 'h' && door.y <= innerY + 0.01) {
              adjusted = { ...door, y: outerY };
            } else if (door.orientation === 'v' && door.x >= innerX + innerW - 0.01) {
              adjusted = { ...door, x: innerX + innerW };
            } else if (door.orientation === 'v' && door.x <= innerX + 0.01) {
              adjusted = { ...door, x: outerX };
            }
          }
          return renderDoor(adjusted, wallThicknessM);
        })}
      </g>

      {/* Optional Phase-2 add-on terrace (independent screw piles + canopy + REAL outward glazed door + dining table) */}
      {terrace && (() => {
        const isNorth = terrace.side === 'north';
        const tx = terrace.x;
        const tw = terrace.width;
        const td = terrace.depth;
        const ty = isNorth ? outerY - td : outerY + outerH;
        const area = tw * td;
        const deckLines = [];
        for (let dy = 0.22; dy < td - 0.08; dy += 0.22) {
          deckLines.push(ty + dy);
        }
        const piles = Array.from({ length: terrace.pileCount }, (_, i) => {
          const px = tx + 0.24 + (i / (terrace.pileCount - 1)) * (tw - 0.48);
          return {
            px,
            outerPy: isNorth ? ty + 0.22 : ty + td - 0.22,
          };
        });
        const doorX = terrace.door.x;
        const doorW = terrace.door.width;
        const doorCenter = doorX + doorW / 2;
        const doorOnEast = doorCenter >= tx + tw / 2;
        const tableCenterX = doorOnEast ? tx + 1.25 : tx + tw - 1.25;
        const tableX = tableCenterX - 0.9;
        const tableY = ty + td / 2 - 0.42;
        const stepW = Math.min(1.8, tw * 0.34);
        const stepX = Math.max(tx + 0.2, Math.min(tx + tw - stepW - 0.2, doorCenter - stepW / 2));
        const stepY = isNorth ? ty - 0.28 : ty + td;

        const terraceDoor: DoorOpening = {
          id: `terrace-door-${plan.id}`,
          x: doorX,
          y: isNorth ? outerY : innerY + innerH,
          orientation: 'h',
          width: doorW,
          wallThickness: wallThicknessM,
          swing: isNorth ? 'up' : 'down',
          hinge: terrace.door.hinge,
          isExterior: true,
        };
        const labelX = doorOnEast ? tx + 1.25 : tx + tw - 1.25;

        return (
          <g key={`terrace-${plan.id}`} pointerEvents="none" data-testid="addon-terrace-outline">
            {/* Deck footprint */}
            <rect
              x={tx}
              y={ty}
              width={tw}
              height={td}
              fill="#F5EFE6"
              stroke={BLUEPRINT_ACCENT}
              strokeWidth={0.032}
              strokeDasharray="0.16 0.09"
            />
            {/* Decking board lines */}
            {deckLines.map((ly, idx) => (
              <line
                key={idx}
                x1={tx + 0.04}
                y1={ly}
                x2={tx + tw - 0.04}
                y2={ly}
                stroke="#D6C7B2"
                strokeWidth={0.014}
              />
            ))}
            {/* Independent outer screw piles */}
            {piles.map((p, idx) => (
              <g key={idx}>
                <circle cx={p.px} cy={p.outerPy} r={0.085} fill="#FFFFFF" stroke={BLUEPRINT_ACCENT} strokeWidth={0.025} />
                <circle cx={p.px} cy={p.outerPy} r={0.032} fill={BLUEPRINT_ACCENT} />
              </g>
            ))}
            {/* Outer steps aligned with the terrace door lane */}
            <rect
              x={stepX}
              y={stepY}
              width={stepW}
              height={0.28}
              fill="#EFE7DA"
              stroke={BLUEPRINT_ACCENT}
              strokeWidth={0.02}
              strokeDasharray="0.1 0.06"
            />
            <line
              x1={stepX}
              y1={stepY + 0.14}
              x2={stepX + stepW}
              y2={stepY + 0.14}
              stroke="#B6A48E"
              strokeWidth={0.015}
            />
            {/* Outdoor dining table + 2 benches (placed strictly clear of doorway) */}
            {showFurniture && (
              <g opacity={0.92}>
                <rect x={tableX + 0.12} y={tableY - 0.34} width={1.56} height={0.26} rx={0.03} fill="#E7D8C3" stroke="#7C6851" strokeWidth={0.02} />
                <rect x={tableX + 0.12} y={tableY + 0.92} width={1.56} height={0.26} rx={0.03} fill="#E7D8C3" stroke="#7C6851" strokeWidth={0.02} />
                <rect x={tableX} y={tableY} width={1.8} height={0.84} rx={0.04} fill="#FFFFFF" stroke="#5A4A3A" strokeWidth={0.026} />
              </g>
            )}
            {/* Real punched glazed exterior door from house onto terrace */}
            {renderDoor(terraceDoor, wallThicknessM)}
            {/* Clear directional threshold line & callout right at the real doorway */}
            <line
              x1={doorCenter}
              y1={isNorth ? outerY + wallThicknessM + 0.25 : innerY + innerH - 0.25}
              x2={doorCenter}
              y2={isNorth ? outerY - 1.18 : outerY + outerH + 1.18}
              stroke={BLUEPRINT_ACCENT}
              strokeWidth={0.024}
              strokeDasharray="0.08 0.06"
              opacity={0.75}
            />
            <text
              x={doorCenter}
              y={isNorth ? outerY - 1.32 : outerY + outerH + 1.32}
              textAnchor="middle"
              dominantBaseline="central"
              fill={BLUEPRINT_ACCENT}
              fontFamily="IBM Plex Mono, monospace"
              fontSize={0.135}
              fontWeight={600}
              paintOrder="stroke"
              stroke="#F5EFE6"
              strokeWidth={0.08}
            >
              ВЫХОД 90 СМ
            </text>
            {/* Terrace title & area centered over the dining zone */}
            <text
              x={labelX}
              y={ty + td / 2 - 0.12}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#1E3A5F"
              fontFamily="Manrope, sans-serif"
              fontSize={0.19}
              fontWeight={700}
              paintOrder="stroke"
              stroke="#F5EFE6"
              strokeWidth={0.09}
            >
              ТЕРРАСА (достройка)
            </text>
            <text
              x={labelX}
              y={ty + td / 2 + 0.15}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#475569"
              fontFamily="IBM Plex Mono, monospace"
              fontSize={0.145}
              fontWeight={600}
              paintOrder="stroke"
              stroke="#F5EFE6"
              strokeWidth={0.08}
            >
              {tw.toFixed(1).replace('.', ',')}×{td.toFixed(1).replace('.', ',')} м · {area.toFixed(1).replace('.', ',')} м² · {terrace.pileCount} сваи
            </text>
          </g>
        );
      })()}

      {/* Dashed porch canopy projection */}
      <g pointerEvents="none">
        {floor.doors
          .filter((d) => d.isExterior && d.id.endsWith('-front'))
          .map((d) => {
            const cw = 2.6;
            const cd = 1.48;
            const cx = d.x + d.width / 2 - cw / 2;
            const cy = innerY + innerH + wallThicknessM;
            return (
              <g key={`canopy-${d.id}`} data-testid="porch-canopy-outline">
                <rect
                  x={cx}
                  y={cy}
                  width={cw}
                  height={cd}
                  fill="rgba(241, 245, 249, 0.55)"
                  stroke={BLUEPRINT_ACCENT}
                  strokeWidth={0.028}
                  strokeDasharray="0.14 0.09"
                />
                <circle cx={cx + 0.14} cy={cy + cd - 0.14} r={0.05} fill={BLUEPRINT_ACCENT} />
                <circle cx={cx + cw - 0.14} cy={cy + cd - 0.14} r={0.05} fill={BLUEPRINT_ACCENT} />
                <text
                  x={cx + cw / 2}
                  y={cy + cd - 0.34}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={BLUEPRINT_ACCENT}
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize={0.145}
                  fontWeight={600}
                >
                  НАВЕС КРЫЛЬЦА
                </text>
              </g>
            );
          })}
      </g>

      {/* Open kitchen–living breakfast bar peninsulas with bar stools */}
      {(floor.breakfastBars ?? []).map((bb) => {
        const { x, y, w, h } = bb.rect;
        const isVert = bb.orientation === 'v';
        const seats = Math.max(1, bb.seats);
        const stools = Array.from({ length: seats }, (_, i) => {
          const t = (i + 0.5) / seats;
          if (isVert) {
            return {
              cx: bb.stoolSide === 'west' ? x - 0.2 : x + w + 0.2,
              cy: y + 0.12 + t * (h - 0.24),
            };
          }
          return {
            cx: x + 0.12 + t * (w - 0.24),
            cy: bb.stoolSide === 'north' ? y - 0.2 : y + h + 0.2,
          };
        });

        return (
          <g key={bb.id} data-testid="breakfast-bar" pointerEvents="none">
            {stools.map((s, idx) => (
              <g key={idx}>
                <circle cx={s.cx} cy={s.cy} r={0.15} fill="#FFFFFF" stroke="#475569" strokeWidth={0.024} />
                <circle cx={s.cx} cy={s.cy} r={0.08} fill="#E2E8F0" stroke="#94A3B8" strokeWidth={0.015} />
              </g>
            ))}
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              rx={0.03}
              fill="#F2EAE0"
              stroke={BLUEPRINT_ACCENT}
              strokeWidth={0.03}
            />
            {isVert && (
              <line
                x1={bb.stoolSide === 'west' ? x + 0.16 : x + w - 0.16}
                y1={y + 0.04}
                x2={bb.stoolSide === 'west' ? x + 0.16 : x + w - 0.16}
                y2={y + h - 0.04}
                stroke={BLUEPRINT_ACCENT}
                strokeWidth={0.014}
                strokeDasharray="0.07 0.05"
                opacity={0.7}
              />
            )}
            <text
              x={x + w / 2}
              y={y + h / 2}
              textAnchor="middle"
              dominantBaseline="central"
              transform={isVert ? `rotate(-90 ${x + w / 2} ${y + h / 2})` : undefined}
              fill={BLUEPRINT_ACCENT}
              fontFamily="IBM Plex Mono, monospace"
              fontSize={0.125}
              fontWeight={600}
            >
              СТОЙКА
            </text>
          </g>
        );
      })}

      {/* Exterior dimension chains */}
      {showDimensions && (
        <g pointerEvents="none" fontFamily="IBM Plex Mono, monospace" fill={DIM_COLOR}>
          {/* Top exterior total width */}
          <line x1={outerX} y1={outerY - topDimOffset} x2={outerX + outerW} y2={outerY - topDimOffset} stroke={DIM_COLOR} strokeWidth={0.022} />
          <line x1={outerX} y1={outerY - topDimOffset - 0.16} x2={outerX} y2={outerY - 0.08} stroke="#94A3B8" strokeWidth={0.015} />
          <line x1={outerX + outerW} y1={outerY - topDimOffset - 0.16} x2={outerX + outerW} y2={outerY - 0.08} stroke="#94A3B8" strokeWidth={0.015} />
          <DimTick x={outerX} y={outerY - topDimOffset} />
          <DimTick x={outerX + outerW} y={outerY - topDimOffset} />
          <text
            x={outerX + outerW / 2}
            y={outerY - topDimOffset - 0.14}
            textAnchor="middle"
            fontSize={0.23}
            fontWeight={600}
            fill="#171C22"
          >
            {formatMeters(outerW)}
          </text>

          {/* Bottom inner clear width */}
          <line x1={innerX} y1={outerY + outerH + bottomDimOffset} x2={innerX + innerW} y2={outerY + outerH + bottomDimOffset} stroke="#94A3B8" strokeWidth={0.02} />
          <line x1={innerX} y1={outerY + outerH + 0.06} x2={innerX} y2={outerY + outerH + bottomDimOffset + 0.14} stroke="#CBD5E1" strokeWidth={0.014} />
          <line x1={innerX + innerW} y1={outerY + outerH + 0.06} x2={innerX + innerW} y2={outerY + outerH + bottomDimOffset + 0.14} stroke="#CBD5E1" strokeWidth={0.014} />
          <DimTick x={innerX} y={outerY + outerH + bottomDimOffset} />
          <DimTick x={innerX + innerW} y={outerY + outerH + bottomDimOffset} />
          <text
            x={innerX + innerW / 2}
            y={outerY + outerH + bottomDimOffset + 0.26}
            textAnchor="middle"
            fontSize={0.19}
            fill="#475569"
          >
            внутри {formatMeters(innerW)}
          </text>

          {/* Left exterior total depth */}
          <line x1={outerX - leftDimOffset} y1={outerY} x2={outerX - leftDimOffset} y2={outerY + outerH} stroke={DIM_COLOR} strokeWidth={0.022} />
          <line x1={outerX - leftDimOffset - 0.16} y1={outerY} x2={outerX - 0.08} y2={outerY} stroke="#94A3B8" strokeWidth={0.015} />
          <line x1={outerX - leftDimOffset - 0.16} y1={outerY + outerH} x2={outerX - 0.08} y2={outerY + outerH} stroke="#94A3B8" strokeWidth={0.015} />
          <DimTick x={outerX - leftDimOffset} y={outerY} />
          <DimTick x={outerX - leftDimOffset} y={outerY + outerH} />
          <text
            x={outerX - leftDimOffset - 0.18}
            y={outerY + outerH / 2}
            textAnchor="middle"
            fontSize={0.23}
            fontWeight={600}
            fill="#171C22"
            transform={`rotate(-90 ${outerX - leftDimOffset - 0.18} ${outerY + outerH / 2})`}
          >
            {formatMeters(outerH)}
          </text>

          {/* Right inner clear depth */}
          <line x1={outerX + outerW + rightDimOffset} y1={innerY} x2={outerX + outerW + rightDimOffset} y2={innerY + innerH} stroke="#94A3B8" strokeWidth={0.02} />
          <line x1={outerX + outerW + 0.06} y1={innerY} x2={outerX + outerW + rightDimOffset + 0.14} y2={innerY} stroke="#CBD5E1" strokeWidth={0.014} />
          <line x1={outerX + outerW + 0.06} y1={innerY + innerH} x2={outerX + outerW + rightDimOffset + 0.14} y2={innerY + innerH} stroke="#CBD5E1" strokeWidth={0.014} />
          <DimTick x={outerX + outerW + rightDimOffset} y={innerY} />
          <DimTick x={outerX + outerW + rightDimOffset} y={innerY + innerH} />
          <text
            x={outerX + outerW + rightDimOffset + 0.26}
            y={innerY + innerH / 2}
            textAnchor="middle"
            fontSize={0.19}
            fill="#475569"
            transform={`rotate(90 ${outerX + outerW + rightDimOffset + 0.26} ${innerY + innerH / 2})`}
          >
            внутри {formatMeters(innerH)}
          </text>

          {/* Subtle facade cardinal markers */}
          <text
            x={outerX + outerW / 2}
            y={hasNorthTerrace ? outerY - terraceDepth - 0.44 : outerY - 0.24}
            textAnchor="middle"
            fontSize={0.16}
            fill="#94A3B8"
          >
            СЕВЕР (тихий фасад)
          </text>
          <text
            x={outerX + outerW / 2}
            y={hasSouthOutwardDoor || hasSouthTerrace ? outerY + outerH + bottomDimOffset + 0.56 : outerY + outerH + 0.28}
            textAnchor="middle"
            fontSize={0.16}
            fill="#94A3B8"
          >
            ЮГ (вход / светлый фасад)
          </text>
        </g>
      )}

      {/* Wall thickness callouts when enabled */}
      {showWallSpecs && (
        <g pointerEvents="none" fontFamily="IBM Plex Mono, monospace" fontSize={0.17}>
          <rect
            x={outerX + outerW - 2.45}
            y={hasNorthTerrace ? outerY - terraceDepth - 0.44 : outerY - 0.44}
            width={2.45}
            height={0.3}
            rx={0.04}
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth={0.015}
          />
          <text
            x={outerX + outerW - 1.22}
            y={hasNorthTerrace ? outerY - terraceDepth - 0.28 : outerY - 0.28}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#1B4D7E"
            fontWeight={600}
          >
            каркас {Math.round(wallThicknessM * 1000)} мм
          </text>

          {/* Interior load-bearing frame wall caption (dynamic position, horizontal or vertical) */}
          {(() => {
            const lb = floor.interiorWalls.find((w) => w.kind === 'loadbearing');
            if (!lb) return null;
            const isVertical = lb.h > lb.w;
            if (isVertical) {
              return (
                <text
                  x={lb.x + lb.w / 2}
                  y={lb.y + lb.h / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#1B4D7E"
                  fontSize={0.125}
                  fontWeight={600}
                  paintOrder="stroke"
                  stroke="#FFFFFF"
                  strokeWidth={0.09}
                  transform={`rotate(-90 ${lb.x + lb.w / 2} ${lb.y + lb.h / 2})`}
                >
                  каркас 120 мм
                </text>
              );
            }
            return (
              <text
                x={innerX + 0.16}
                y={lb.y + lb.h / 2}
                dominantBaseline="central"
                fill="#FFFFFF"
                fontSize={0.11}
                fontWeight={600}
              >
                каркас 120 мм
              </text>
            );
          })()}
        </g>
      )}

      {/* Crisp minimal compass rose (top-right corner) */}
      <g
        transform={`translate(${outerX + outerW + 0.72}, ${hasNorthTerrace ? outerY - topDimOffset + 0.16 : outerY - 0.52})`}
        pointerEvents="none"
      >
        <circle cx={0} cy={0} r={0.28} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={0.02} />
        <path d="M 0 -0.2 L 0.08 0.08 L 0 0.02 L -0.08 0.08 Z" fill={BLUEPRINT_ACCENT} />
        <text x={0} y={-0.36} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize={0.16} fontWeight={600} fill="#171C22">
          С
        </text>
      </g>
    </svg>
  );
}
