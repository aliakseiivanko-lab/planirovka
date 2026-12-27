import { useState } from 'react';
import {
  DOUBLE_SECTION_SPEC,
  DOUBLE_STAIR_SPEC,
  TWO_STORY_ROOF_OPTIONS,
  type TwoStoryRoofId,
} from '../data/plans';

interface SectionElevationSvgProps {
  planName: string;
  exteriorLengthM: number;
}

const fmtM = (v: number) => `${v.toFixed(2).replace('.', ',')} м`;

/** Minimalist scaled human silhouette (1.78 m tall) for immediate height perception. */
function HumanFigure({ x, floorY }: { x: number; floorY: number }) {
  return (
    <g pointerEvents="none" opacity={0.55}>
      {/* Head */}
      <circle cx={x} cy={floorY - 1.66} r={0.11} fill="#64748B" />
      {/* Torso */}
      <path
        d={`M ${x - 0.14} ${floorY - 1.5} L ${x + 0.14} ${floorY - 1.5} L ${x + 0.11} ${floorY - 0.85} L ${x - 0.11} ${floorY - 0.85} Z`}
        fill="#64748B"
      />
      {/* Legs */}
      <rect x={x - 0.1} y={floorY - 0.85} width={0.075} height={0.85} fill="#64748B" />
      <rect x={x + 0.025} y={floorY - 0.85} width={0.075} height={0.85} fill="#64748B" />
    </g>
  );
}

/** Exact scaled cross-section (1 unit = 1 meter) across the 6.20 m short span of the 2-story timber-frame house. */
export function SectionElevationSvg({ planName, exteriorLengthM }: SectionElevationSvgProps) {
  const [roofId, setRoofId] = useState<TwoStoryRoofId>('hip_20');
  const activeRoof =
    TWO_STORY_ROOF_OPTIONS.find((r) => r.id === roofId) ?? TWO_STORY_ROOF_OPTIONS[0];

  const S = DOUBLE_SECTION_SPEC;
  const W = S.spanWidthM; // 6.20 m
  const ov = S.eaveOverhangM; // 0.55 m
  const wallT = 0.25;
  const innerL = wallT; // 0.25
  const innerR = W - wallT; // 5.95
  const spineX = 2.75; // central load-bearing wall: 2.50 m north + 0.12 m wall + 3.08 m south
  const spineW = 0.12;

  const groundY = 8.7; // z = 0.00 m sits at SVG y = 8.70 (fits up to 7.73 m ridge cleanly)
  const toY = (z: number) => groundY - z;

  const zPileTop = S.pileClearanceM; // 0.50
  const zF1Floor = zPileTop + S.lowerSlabM; // 0.80
  const zF1Ceil = zF1Floor + S.floor1CeilingM; // 3.50
  const zF2Floor = zF1Ceil + S.interFloorSlabM; // 3.78
  const zF2Ceil = zF2Floor + S.floor2CeilingM; // 6.48

  const isMansard = activeRoof.id === 'mansard_35';
  const zWallTop = isMansard ? zF2Floor + activeRoof.kneeWallM : zF2Ceil; // 5.28 for mansard, 6.48 for full 2F
  const zRidge = activeRoof.ridgeFromGroundM;
  const slopeRad = (activeRoof.pitchDeg * Math.PI) / 180;
  const eaveDrop = ov * Math.tan(slopeRad);
  const zEaveTip = zWallTop - eaveDrop;

  // For mansard low-zone highlight (< 2.00 m headroom)
  const lowZoneW = activeRoof.lowZonePerWallM;
  const z200 = zF2Floor + 2.0;

  // Timber joist end-grain squares across inter-floor slab
  const joistXs: number[] = [];
  for (let x = innerL + 0.2; x < innerR - 0.1; x += 0.4) {
    if (x < spineX - 0.05 || x > spineX + spineW + 0.05) {
      joistXs.push(Number(x.toFixed(2)));
    }
  }

  // Right-side elevation markers
  const elevMarks = [
    { z: 0, label: '0,00', sub: 'земля' },
    { z: zF1Floor, label: `+${fmtM(zF1Floor).replace(' м', '')}`, sub: 'пол 1 эт.' },
    { z: zF1Ceil, label: `+${fmtM(zF1Ceil).replace(' м', '')}`, sub: 'пот. 1 эт.' },
    { z: zF2Floor, label: `+${fmtM(zF2Floor).replace(' м', '')}`, sub: 'пол 2 эт.' },
    { z: zWallTop, label: `+${fmtM(zWallTop).replace(' м', '')}`, sub: isMansard ? 'аттик' : 'пот. 2 эт.' },
    { z: zRidge, label: `+${fmtM(zRidge).replace(' м', '')}`, sub: 'конёк' },
  ];

  // Aspect ratio calculation for narrow end and long facade
  const longRatio = (exteriorLengthM / zRidge).toFixed(2).replace('.', ',');
  const shortRatio = (zRidge / (W + 2 * ov)).toFixed(2).replace('.', ',');

  return (
    <section
      id="section-cutaway"
      aria-labelledby="section-cutaway-title"
      className="max-w-[1360px] mx-auto px-5 md:px-8 py-6 scroll-mt-20"
    >
      <div className="bg-white border border-[#DDE2E7]">
        {/* Header & roof selector */}
        <div className="p-5 md:p-6 border-b border-[#DDE2E7] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2
              id="section-cutaway-title"
              className="text-xl font-semibold tracking-tight text-[#171C22]"
            >
              Разрез по высотам и крыше — {planName} (по ширине 6,20 м)
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Честный каркасный пирог: сваи 0,50 м, перекрытие 0,28 м ({S.joistSpec}), потолки {fmtM(S.floor1CeilingM)} / {fmtM(S.floor2CeilingM)} — полный 2-й этаж без скосов
            </p>
          </div>

          <div
            role="group"
            aria-label="Вариант крыши для проверки высоты"
            className="inline-flex flex-wrap p-0.5 bg-[#F1F5F9] border border-[#E2E8F0] shrink-0"
          >
            {TWO_STORY_ROOF_OPTIONS.map((opt) => {
              const active = opt.id === roofId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRoofId(opt.id)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? opt.id === 'mansard_35'
                        ? 'bg-white text-[#9F1239] shadow-sm'
                        : 'bg-white text-[#1B4D7E] shadow-sm'
                      : 'text-[#475569] hover:text-[#171C22]'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body: scaled SVG + readout */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-4 sm:p-6 blueprint-grid border-b lg:border-b-0 lg:border-r border-[#DDE2E7]">
            <svg
              viewBox="-2.35 0.1 11.65 9.55"
              className="w-full h-auto max-h-[450px] block mx-auto"
              role="img"
              aria-label={`Архитектурный разрез двухэтажного дома ${planName}: ${activeRoof.label}, конёк ${fmtM(zRidge)} от земли`}
            >
              <defs>
                <pattern id="groundHatch" width="0.28" height="0.28" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="0.28" stroke="#CBD5E1" strokeWidth="0.03" />
                </pattern>
                <pattern id="lowZoneHatch" width="0.2" height="0.2" patternTransform="rotate(-45)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="0.2" stroke="#DC2626" strokeWidth="0.025" opacity="0.45" />
                </pattern>
              </defs>

              {/* Ground line & soil band (stops cleanly before right elevation ruler) */}
              <rect x={-1.1} y={groundY} width={8.05} height={0.42} fill="url(#groundHatch)" />
              <line x1={-1.1} y1={groundY} x2={6.95} y2={groundY} stroke="#475569" strokeWidth={0.04} />

              {/* Screw piles (3 lines across 6.20 m) */}
              {[0.12, spineX + spineW / 2, W - 0.12].map((px) => (
                <g key={px}>
                  <rect x={px - 0.065} y={toY(zPileTop)} width={0.13} height={zPileTop} fill="#475569" />
                  <line x1={px - 0.11} y1={toY(zPileTop) + 0.02} x2={px + 0.11} y2={toY(zPileTop) + 0.02} stroke="#1E293B" strokeWidth={0.04} />
                  <rect x={px - 0.1} y={groundY} width={0.2} height={0.24} fill="#64748B" opacity={0.4} />
                </g>
              ))}

              {/* Lower insulated floor slab (+0.50 .. +0.80) */}
              <rect x={0} y={toY(zF1Floor)} width={W} height={S.lowerSlabM} fill="#334155" />
              <rect x={0.08} y={toY(zF1Floor) + 0.06} width={W - 0.16} height={S.lowerSlabM - 0.12} fill="#CBD5E1" opacity={0.55} />

              {/* Floor 1 interior space */}
              <rect x={innerL} y={toY(zF1Ceil)} width={innerR - innerL} height={S.floor1CeilingM} fill="#F8FAFC" />

              {/* Floor 1 outer walls (timber_250) */}
              <rect x={0} y={toY(zF1Ceil)} width={wallT} height={S.floor1CeilingM} fill="#222B35" />
              <rect x={innerR} y={toY(zF1Ceil)} width={wallT} height={S.floor1CeilingM} fill="#222B35" />
              {/* Central load-bearing wall */}
              <rect x={spineX} y={toY(zF1Ceil)} width={spineW} height={S.floor1CeilingM} fill="#334155" />

              {/* Windows on F1 cut */}
              <rect x={0.06} y={toY(zF1Floor + 2.1)} width={0.13} height={1.25} fill="#93C5FD" stroke="#1D4ED8" strokeWidth={0.02} />
              <rect x={innerR + 0.06} y={toY(zF1Floor + 2.1)} width={0.13} height={1.25} fill="#93C5FD" stroke="#1D4ED8" strokeWidth={0.02} />

              {/* Inter-floor acoustic slab (+3.40 .. +3.68, real 0.28 m) */}
              <rect x={0} y={toY(zF2Floor)} width={W} height={S.interFloorSlabM} fill="#1E293B" />
              <rect x={innerL} y={toY(zF2Floor) + 0.04} width={innerR - innerL} height={S.interFloorSlabM - 0.08} fill="#E2E8F0" />
              {joistXs.map((jx) => (
                <rect
                  key={jx}
                  x={jx - 0.025}
                  y={toY(zF2Floor) + 0.045}
                  width={0.05}
                  height={0.19}
                  fill="#64748B"
                />
              ))}

              {/* Floor 2 interior volume */}
              {isMansard ? (
                <>
                  <polygon
                    points={`${innerL},${toY(zF2Floor)} ${innerR},${toY(zF2Floor)} ${innerR},${toY(zWallTop)} ${W / 2},${toY(zRidge - 0.2)} ${innerL},${toY(zWallTop)}`}
                    fill="#F8FAFC"
                  />
                  {/* Dead zones < 2.00 m along outer walls */}
                  <polygon
                    points={`${innerL},${toY(zF2Floor)} ${innerL + lowZoneW},${toY(zF2Floor)} ${innerL + lowZoneW},${toY(z200)} ${innerL},${toY(zWallTop)}`}
                    fill="url(#lowZoneHatch)"
                    stroke="#DC2626"
                    strokeWidth={0.025}
                    strokeDasharray="0.08 0.06"
                  />
                  <polygon
                    points={`${innerR - lowZoneW},${toY(zF2Floor)} ${innerR},${toY(zF2Floor)} ${innerR},${toY(zWallTop)} ${innerR - lowZoneW},${toY(z200)}`}
                    fill="url(#lowZoneHatch)"
                    stroke="#DC2626"
                    strokeWidth={0.025}
                    strokeDasharray="0.08 0.06"
                  />
                  {/* Reference dashed line for 2.00 m height */}
                  <line x1={innerL} y1={toY(z200)} x2={innerR} y2={toY(z200)} stroke="#DC2626" strokeWidth={0.02} strokeDasharray="0.1 0.08" opacity={0.65} />
                  <text x={W / 2} y={toY(z200) - 0.07} textAnchor="middle" fontSize={0.19} fill="#991B1B" fontFamily="IBM Plex Mono, monospace">
                    2,00 м (скос по 0,71 м у стен)
                  </text>
                  {/* Low knee walls */}
                  <rect x={0} y={toY(zWallTop)} width={wallT} height={activeRoof.kneeWallM} fill="#222B35" />
                  <rect x={innerR} y={toY(zWallTop)} width={wallT} height={activeRoof.kneeWallM} fill="#222B35" />
                </>
              ) : (
                <>
                  {/* Full flat Floor 2 */}
                  <rect x={innerL} y={toY(zF2Ceil)} width={innerR - innerL} height={S.floor2CeilingM} fill="#F8FAFC" />
                  {/* Cold ventilated attic space */}
                  <polygon
                    points={`${0},${toY(zF2Ceil)} ${W},${toY(zF2Ceil)} ${W / 2},${toY(zRidge)}`}
                    fill="#E2E8F0"
                    opacity={0.55}
                  />
                  {/* Attic ceiling slab / insulation zone */}
                  <rect x={0} y={toY(zF2Ceil + 0.22)} width={W} height={0.22} fill="#FEF3C7" stroke="#D97706" strokeWidth={0.02} opacity={0.75} />
                  <text x={W / 2} y={toY(zF2Ceil + 0.57)} textAnchor="middle" fontSize={0.17} fontWeight={600} fill="#334155" fontFamily="Manrope, sans-serif">
                    холодный чердак
                  </text>
                  <text x={W / 2} y={toY(zF2Ceil + 0.35)} textAnchor="middle" fontSize={0.15} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
                    утепл. 250–300 мм
                  </text>
                  {/* Full-height outer walls */}
                  <rect x={0} y={toY(zF2Ceil)} width={wallT} height={S.floor2CeilingM} fill="#222B35" />
                  <rect x={innerR} y={toY(zF2Ceil)} width={wallT} height={S.floor2CeilingM} fill="#222B35" />
                  {/* Central partition */}
                  <rect x={spineX} y={toY(zF2Ceil)} width={spineW} height={S.floor2CeilingM} fill="#334155" />
                  {/* Windows on F2 cut */}
                  <rect x={0.06} y={toY(zF2Floor + 2.05)} width={0.13} height={1.2} fill="#93C5FD" stroke="#1D4ED8" strokeWidth={0.02} />
                  <rect x={innerR + 0.06} y={toY(zF2Floor + 2.05)} width={0.13} height={1.2} fill="#93C5FD" stroke="#1D4ED8" strokeWidth={0.02} />
                </>
              )}

              {/* Roof profile */}
              <polygon
                points={`${-ov},${toY(zEaveTip)} ${W / 2},${toY(zRidge + 0.14)} ${W + ov},${toY(zEaveTip)} ${W + ov},${toY(zEaveTip - 0.14)} ${W / 2},${toY(zRidge)} ${-ov},${toY(zEaveTip - 0.14)}`}
                fill={isMansard ? '#991B1B' : '#1B4D7E'}
              />

              {/* Pitch callout */}
              <text
                x={W * 0.25}
                y={toY((zWallTop + zRidge) / 2) - 0.24}
                textAnchor="middle"
                fontSize={0.22}
                fontWeight={600}
                fill={isMansard ? '#991B1B' : '#1B4D7E'}
                fontFamily="IBM Plex Mono, monospace"
              >
                {activeRoof.pitchDeg}°
              </text>

              {/* Human silhouettes for instant scale feel */}
              <HumanFigure x={0.85} floorY={toY(zF1Floor)} />
              <HumanFigure x={5.22} floorY={toY(zF1Floor)} />
              <HumanFigure x={isMansard ? 0.85 : 1.05} floorY={toY(zF2Floor)} />
              <HumanFigure x={4.45} floorY={toY(zF2Floor)} />

              {/* Interior room height labels */}
              <text x={1.5} y={toY(zF1Floor + 2.25)} textAnchor="middle" fontSize={0.24} fontWeight={600} fill="#171C22" fontFamily="IBM Plex Mono, monospace">
                {fmtM(S.floor1CeilingM)}
              </text>
              <text x={4.4} y={toY(zF1Floor + 2.25)} textAnchor="middle" fontSize={0.24} fontWeight={600} fill="#171C22" fontFamily="IBM Plex Mono, monospace">
                {fmtM(S.floor1CeilingM)}
              </text>
              <text
                x={1.9}
                y={toY(zF1Floor + 0.26)}
                textAnchor="middle"
                fontSize={0.18}
                fill="#475569"
                fontFamily="IBM Plex Mono, monospace"
              >
                пролёт 2,50 м
              </text>
              <text
                x={4.02}
                y={toY(zF1Floor + 0.26)}
                textAnchor="middle"
                fontSize={0.18}
                fill="#475569"
                fontFamily="IBM Plex Mono, monospace"
              >
                пролёт 3,08 м
              </text>

              {/* F2 ceiling height / stair headroom indicator */}
              {!isMansard ? (
                <>
                  <text x={1.5} y={toY(zF2Floor + 2.25)} textAnchor="middle" fontSize={0.24} fontWeight={600} fill="#171C22" fontFamily="IBM Plex Mono, monospace">
                    {fmtM(S.floor2CeilingM)}
                  </text>
                  <text x={4.4} y={toY(zF2Floor + 2.25)} textAnchor="middle" fontSize={0.22} fontWeight={600} fill="#1B4D7E" fontFamily="IBM Plex Mono, monospace">
                    проход ≥ {fmtM(S.minStairHeadroomM)}
                  </text>
                </>
              ) : (
                <>
                  <text x={0.61} y={toY(zF2Floor + 0.14)} textAnchor="middle" fontSize={0.15} fontWeight={600} fill="#991B1B" fontFamily="IBM Plex Mono, monospace">
                    −0,71 м
                  </text>
                  <text x={W - 0.61} y={toY(zF2Floor + 0.14)} textAnchor="middle" fontSize={0.15} fontWeight={600} fill="#991B1B" fontFamily="IBM Plex Mono, monospace">
                    −0,71 м
                  </text>
                </>
              )}

              {/* Slab thickness callout on inner-left margin */}
              <line x1={-0.18} y1={toY(zF1Ceil)} x2={0} y2={toY(zF1Ceil)} stroke="#64748B" strokeWidth={0.025} />
              <line x1={-0.18} y1={toY(zF2Floor)} x2={0} y2={toY(zF2Floor)} stroke="#64748B" strokeWidth={0.025} />
              <line x1={-0.12} y1={toY(zF1Ceil)} x2={-0.12} y2={toY(zF2Floor)} stroke="#64748B" strokeWidth={0.025} />
              <text x={-0.25} y={toY(zF1Ceil + S.interFloorSlabM / 2) + 0.04} textAnchor="end" fontSize={0.2} fill="#1E293B" fontWeight={600} fontFamily="IBM Plex Mono, monospace">
                0,28 м
              </text>
              <text x={-0.25} y={toY(zF1Ceil + S.interFloorSlabM / 2) + 0.27} textAnchor="end" fontSize={0.15} fill="#64748B" fontFamily="Manrope, sans-serif">
                перекрытие
              </text>

              {/* Left overall floor-to-floor marker (well clear of slab label) */}
              <line x1={-1.35} y1={toY(zF1Floor)} x2={-1.35} y2={toY(zF2Floor)} stroke="#1B4D7E" strokeWidth={0.028} />
              <line x1={-1.48} y1={toY(zF1Floor)} x2={-1.22} y2={toY(zF1Floor)} stroke="#1B4D7E" strokeWidth={0.028} />
              <line x1={-1.48} y1={toY(zF2Floor)} x2={-1.22} y2={toY(zF2Floor)} stroke="#1B4D7E" strokeWidth={0.028} />
              <text x={-1.45} y={toY((zF1Floor + zF2Floor) / 2) + 0.05} textAnchor="end" fontSize={0.2} fontWeight={600} fill="#1B4D7E" fontFamily="IBM Plex Mono, monospace">
                {fmtM(S.floorToFloorM)}
              </text>
              <text x={-1.45} y={toY((zF1Floor + zF2Floor) / 2) + 0.27} textAnchor="end" fontSize={0.14} fill="#64748B" fontFamily="Manrope, sans-serif">
                шаг этажа
              </text>

              {/* Right elevation ruler */}
              <line x1={7.28} y1={toY(0)} x2={7.28} y2={toY(zRidge)} stroke="#94A3B8" strokeWidth={0.025} />
              {elevMarks.map((m) => (
                <g key={m.sub}>
                  <line x1={7.16} y1={toY(m.z)} x2={7.4} y2={toY(m.z)} stroke={m.z === zRidge ? (isMansard ? '#991B1B' : '#1B4D7E') : '#475569'} strokeWidth={0.03} />
                  <text
                    x={7.5}
                    y={toY(m.z) + 0.06}
                    fontSize={m.z === zRidge ? 0.21 : 0.18}
                    fontWeight={m.z === zRidge ? 700 : 500}
                    fill={m.z === zRidge ? (isMansard ? '#991B1B' : '#1B4D7E') : '#171C22'}
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {m.label}
                  </text>
                  <text x={8.42} y={toY(m.z) + 0.06} fontSize={0.15} fill="#64748B" fontFamily="Manrope, sans-serif">
                    {m.sub}
                  </text>
                </g>
              ))}

              {/* Bottom width dimension line */}
              <line x1={0} y1={groundY + 0.65} x2={W} y2={groundY + 0.65} stroke="#171C22" strokeWidth={0.025} />
              <line x1={0} y1={groundY + 0.52} x2={0} y2={groundY + 0.78} stroke="#171C22" strokeWidth={0.025} />
              <line x1={W} y1={groundY + 0.52} x2={W} y2={groundY + 0.78} stroke="#171C22" strokeWidth={0.025} />
              <text x={W / 2} y={groundY + 0.58} textAnchor="middle" fontSize={0.22} fontWeight={600} fill="#171C22" fontFamily="IBM Plex Mono, monospace">
                {fmtM(W)} (коробка) · со свесами {fmtM(W + 2 * ov)}
              </text>
            </svg>
          </div>

          {/* Right engineering readout */}
          <div className="lg:col-span-5 p-5 md:p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-[#E6EAEE]">
                <h3 className="text-sm font-semibold text-[#171C22]">
                  {activeRoof.label}
                </h3>
                <span
                  className={`font-mono tabular-nums text-xs font-semibold whitespace-nowrap ${
                    isMansard ? 'text-[#9F1239]' : 'text-[#1B4D7E]'
                  }`}
                >
                  {activeRoof.recommended ? 'Рекомендуется' : isMansard ? 'Не выгодно' : 'Альтернатива'}
                </span>
              </div>

              <dl className="divide-y divide-[#EEF1F4] text-sm mt-1">
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#64748B]">Высота в коньке (от земли)</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#171C22]">
                    {fmtM(zRidge)}
                  </dd>
                </div>
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#64748B]">От пола 1-го этажа до конька</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#171C22]">
                    {fmtM(activeRoof.ridgeFromFloorM)}
                  </dd>
                </div>
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#64748B]">Чистые потолки (1 / 2 эт.)</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#171C22]">
                    {isMansard ? `${fmtM(S.floor1CeilingM).replace(' м', '')} / скос 1,50–2,80 м` : `${fmtM(S.floor1CeilingM).replace(' м', '')} / ${fmtM(S.floor2CeilingM)}`}
                  </dd>
                </div>
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#64748B]">Перекрытие (акустика)</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#171C22]">
                    0,28 м (лаги 50×200)
                  </dd>
                </div>
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#64748B]">Лестница (от пола до пола {fmtM(S.floorToFloorM)})</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#171C22]">
                    {DOUBLE_STAIR_SPEC.risers} × {DOUBLE_STAIR_SPEC.riserMm} мм · Блондель {DOUBLE_STAIR_SPEC.blondelMm} мм
                  </dd>
                </div>
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#64748B]">Потеря вдоль стен (&lt; 2,00 м)</dt>
                  <dd
                    className={`font-mono tabular-nums font-semibold ${
                      isMansard ? 'text-[#9F1239]' : 'text-[#15803D]'
                    }`}
                  >
                    {isMansard ? 'по 0,71 м с 2 сторон' : '0 м (полный этаж)'}
                  </dd>
                </div>
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#64748B]">Пропорция (фасад / торец со свесом)</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#171C22]">
                    {longRatio}:1 / {shortRatio}:1
                  </dd>
                </div>
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#64748B]">Для сравнения: 1 этаж в коньке</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#64748B]">
                    {fmtM(S.referenceSingleRidgeM)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="pt-4 border-t border-[#E6EAEE] text-xs leading-relaxed text-[#475569] space-y-2">
              <p>
                <strong className="text-[#171C22]">Вывод:</strong> {activeRoof.note}
              </p>
              <p>
                Габариты коробки {fmtM(exteriorLengthM).replace(' м', '')} × 6,20 м не меняют пролёты: центральная несущая стена
                делит дом на пролёты 2,50 и 3,08 м — они с запасом перекрываются стандартной доской 50×200 мм
                (шаг 400 мм) без стальных и LVL-балок.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
