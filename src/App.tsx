import { Suspense, lazy, useMemo, useState } from 'react';
import { Eye, Layers, Printer, Ruler } from 'lucide-react';
import {
  DOUBLE_STAIR_SPEC,
  HOUSE_PLANS,
  PLAN_ORDER,
  TERRACE_SPECS,
  WALL_SYSTEMS,
  formatArea,
  formatAreaShort,
  formatMeters,
  getPlanMetrics,
} from './data/plans';
import type { PlanVariantId, RoomDef, WallSystemId } from './types/plan';
import { ComparisonSection } from './components/ComparisonSection';
import { FloorPlanSvg } from './components/FloorPlanSvg';
import { ImageWithFallback } from './components/ImageWithFallback';
import { RoomInspector } from './components/RoomInspector';
import { ScheduleTable } from './components/ScheduleTable';
import { SectionElevationSvg } from './components/SectionElevationSvg';

const House3DViewer = lazy(() =>
  import('./components/House3DViewer').then((m) => ({ default: m.House3DViewer }))
);

type FloorViewMode = '1' | '2' | 'both';

const DEFAULT_ROOM_BY_PLAN: Record<PlanVariantId, string> = {
  single: 's1-living',
  double: 'd1-living',
  single_split: 'p-master',
  double_master_down: 'u1-master',
};

export default function App() {
  const [variant, setVariant] = useState<PlanVariantId>('single');
  const [floorView, setFloorView] = useState<FloorViewMode>('1');
  const [wallSystemId, setWallSystemId] = useState<WallSystemId>('timber_250');
  const [showFurniture, setShowFurniture] = useState<boolean>(true);
  const [showDimensions, setShowDimensions] = useState<boolean>(true);
  const [showWallSpecs, setShowWallSpecs] = useState<boolean>(false);
  const [showTerrace, setShowTerrace] = useState<boolean>(false);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>('s1-living');

  const plan = HOUSE_PLANS[variant];
  const terrace = TERRACE_SPECS[variant];
  const terraceArea = terrace.width * terrace.depth;
  const wallSystem = WALL_SYSTEMS[wallSystemId];
  const metrics = useMemo(() => getPlanMetrics(plan, wallSystemId), [plan, wallSystemId]);
  const isTwoStory = plan.floors.length === 2;

  const handleVariantChange = (next: PlanVariantId) => {
    setVariant(next);
    setFloorView('1');
    setSelectedRoomId(DEFAULT_ROOM_BY_PLAN[next]);
  };

  const handleSelectRoomFromSchedule = (roomId: string, level: 1 | 2) => {
    setSelectedRoomId(roomId);
    if (isTwoStory && floorView !== 'both') {
      setFloorView(String(level) as FloorViewMode);
    }
    const el = document.getElementById('plans');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const selectedRoomInfo = useMemo<{ room: RoomDef | null; floorTitle: string }>(() => {
    if (!selectedRoomId) return { room: null, floorTitle: '' };
    for (const fl of plan.floors) {
      const found = fl.rooms.find((r) => r.id === selectedRoomId);
      if (found) return { room: found, floorTitle: fl.title };
    }
    return { room: null, floorTitle: '' };
  }, [plan, selectedRoomId]);

  const visibleFloors = useMemo(() => {
    if (!isTwoStory) return [plan.floors[0]];
    if (floorView === 'both') return plan.floors;
    return [plan.floors[floorView === '2' ? 1 : 0]];
  }, [isTwoStory, plan, floorView]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F8] text-[#171C22]">
      {/* Strict 3-zone top bar */}
      <header className="sticky top-0 z-30 bg-[#F6F7F8]/95 backdrop-blur-sm border-b border-[#DDE2E7]">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-[#171C22] whitespace-nowrap shrink-0"
          >
            Линия 90
          </a>

          <nav
            aria-label="Навигация по проекту"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]"
          >
            <a href="#view-3d" className="hover:text-[#171C22] transition-colors whitespace-nowrap shrink-0">
              3D-модель
            </a>
            <a href="#plans" className="hover:text-[#171C22] transition-colors whitespace-nowrap shrink-0">
              Планировки
            </a>
            <a href="#schedule" className="hover:text-[#171C22] transition-colors whitespace-nowrap shrink-0">
              Экспликация
            </a>
            <a href="#comparison" className="hover:text-[#171C22] transition-colors whitespace-nowrap shrink-0">
              Сравнение
            </a>
            <a href="#specs" className="hover:text-[#171C22] transition-colors whitespace-nowrap shrink-0">
              Конструктив
            </a>
          </nav>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1B4D7E] hover:bg-[#153F68] transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            Печать чертежа
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section className="max-w-[1360px] mx-auto px-5 md:px-8 pt-10 pb-8 md:pt-12 md:pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#64748B] tracking-wide mb-3">
                  Каркасный дом на сваях · {plan.shortTag} · {plan.masterSeparationNote}
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-semibold tracking-tight leading-[1.12] text-[#171C22] text-balance">
                  Каркасные дома: 1 этаж 94–102 м² наруж., 2 этажа 104–121 м² внутри
                </h1>
                <p className="mt-4 text-base leading-relaxed text-[#475569] max-w-[56ch]">
                  {plan.summary}
                </p>
              </div>

              <div className="mt-8 space-y-3">
                <div
                  role="tablist"
                  aria-label="Выбор варианта дома"
                  className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#E9EDF1] border border-[#DDE2E7]"
                >
                  {PLAN_ORDER.map((id) => {
                    const p = HOUSE_PLANS[id];
                    const m = getPlanMetrics(p, wallSystemId);
                    const active = variant === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleVariantChange(id)}
                        className={`px-3 py-2 text-left transition-colors ${
                          active
                            ? 'bg-white text-[#171C22] shadow-sm'
                            : 'text-[#475569] hover:text-[#171C22]'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">
                            {p.name}
                          </span>
                          <span className="font-mono tabular-nums text-[11px] font-semibold text-[#1B4D7E] whitespace-nowrap">
                            {p.floors.length === 2
                              ? formatAreaShort(m.totalNetArea)
                              : formatAreaShort(m.totalExteriorArea)}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                          {p.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[260px] w-full overflow-hidden border border-[#DDE2E7] bg-[#ECEFF3]">
                <ImageWithFallback
                  src={plan.heroImage}
                  alt={plan.heroImageAlt}
                  fallbackTitle={plan.name}
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column tabular KPI strip */}
          <dl className="mt-8 grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[#DDE2E7] bg-white">
            <div className="p-5 border-b lg:border-b-0 border-r border-[#EEF1F4]">
              <dt className="text-xs text-[#64748B] mb-1">По наружным стенам</dt>
              <dd
                data-testid="metric-exterior-area"
                className="font-mono tabular-nums text-2xl font-semibold text-[#1B4D7E]"
              >
                {formatAreaShort(metrics.totalExteriorArea)}
              </dd>
            </div>
            <div className="p-5 border-b lg:border-b-0 lg:border-r border-[#EEF1F4]">
              <dt className="text-xs text-[#64748B] mb-1">Чистая площадь внутри</dt>
              <dd
                data-testid="metric-net-area"
                className="font-mono tabular-nums text-2xl font-semibold text-[#171C22]"
              >
                {formatAreaShort(metrics.totalNetArea)}
              </dd>
            </div>
            <div className="p-5 border-r border-[#EEF1F4]">
              <dt className="text-xs text-[#64748B] mb-1">Наружные габариты ({wallSystem.shortLabel})</dt>
              <dd
                data-testid="metric-exterior-dims"
                className="font-mono tabular-nums text-2xl font-semibold text-[#171C22]"
              >
                {metrics.exteriorW.toFixed(2).replace('.', ',')} × {metrics.exteriorH.toFixed(2).replace('.', ',')} м
              </dd>
            </div>
            <div className="p-5">
              <dt className="text-xs text-[#64748B] mb-1">Свайное поле</dt>
              <dd
                data-testid="metric-piles"
                className="font-mono tabular-nums text-2xl font-semibold text-[#171C22]"
              >
                {plan.pileCount} свай ({plan.pileGrid})
              </dd>
            </div>
          </dl>
        </section>

        {/* Interactive Three.js 3D Model Viewer for ALL 4 projects (code-split async chunk) */}
        <Suspense
          fallback={
            <section id="view-3d" className="max-w-[1360px] mx-auto px-5 md:px-8 py-6 scroll-mt-20">
              <div className="w-full h-[500px] sm:h-[560px] border border-[#DDE2E7] bg-[#E2EAF2] flex items-center justify-center text-sm text-[#475569]">
                Загрузка интерактивной 3D-модели…
              </div>
            </section>
          }
        >
          <House3DViewer
            variant={variant}
            wallSystemId={wallSystemId}
            showTerrace={showTerrace}
            onToggleTerrace={setShowTerrace}
            onSelectVariant={handleVariantChange}
          />
        </Suspense>

        {/* Interactive Blueprint Studio */}
        <section id="plans" className="max-w-[1360px] mx-auto px-5 md:px-8 py-8 scroll-mt-20">
          <div className="flex flex-col gap-4 mb-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-[#171C22]">
                  {plan.name} — планировка в масштабе
                </h2>
                <p className="text-sm text-[#64748B] mt-1">
                  {plan.roofType} · {plan.foundationNote} ·{' '}
                  <span className="whitespace-nowrap">
                    Контур {formatMeters(metrics.exteriorW)} × {formatMeters(metrics.exteriorH)}
                  </span>
                </p>
              </div>
              <div className="text-xs text-[#64748B] font-mono tabular-nums shrink-0 sm:whitespace-nowrap">
                Внутри {formatMeters(plan.innerW)} × {formatMeters(plan.innerH)} · Каркас {wallSystem.thicknessMm}&nbsp;мм / перегородки 120&nbsp;мм
              </div>
            </div>

            {/* Clean interactive toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 py-3 px-4 bg-white border border-[#DDE2E7] no-print">
              <div className="flex flex-wrap items-center gap-3">
                {/* Floor selector for 2-story plans */}
                {isTwoStory && (
                  <div
                    role="group"
                    aria-label="Этаж"
                    className="inline-flex p-0.5 bg-[#F1F5F9] border border-[#E2E8F0]"
                  >
                    {(
                      [
                        { id: '1', label: '1-й этаж' },
                        { id: '2', label: '2-й этаж' },
                        { id: 'both', label: 'Оба этажа' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setFloorView(item.id)}
                        className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          floorView === item.id
                            ? 'bg-white text-[#1B4D7E] shadow-sm'
                            : 'text-[#475569] hover:text-[#171C22]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Layer toggles */}
                <button
                  type="button"
                  onClick={() => setShowFurniture((v) => !v)}
                  aria-pressed={showFurniture}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    showFurniture
                      ? 'bg-[#F1F5F9] border-[#CBD5E1] text-[#171C22]'
                      : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#171C22]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  Мебель
                </button>

                <button
                  type="button"
                  onClick={() => setShowDimensions((v) => !v)}
                  aria-pressed={showDimensions}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    showDimensions
                      ? 'bg-[#F1F5F9] border-[#CBD5E1] text-[#171C22]'
                      : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#171C22]'
                  }`}
                >
                  <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                  Размеры
                </button>

                <button
                  type="button"
                  onClick={() => setShowWallSpecs((v) => !v)}
                  aria-pressed={showWallSpecs}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    showWallSpecs
                      ? 'bg-[#F1F5F9] border-[#CBD5E1] text-[#171C22]'
                      : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#171C22]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  Подписи стен
                </button>

                <label
                  className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer select-none ${
                    showTerrace
                      ? 'bg-[#E6EFF8] border-[#1B4D7E] text-[#1B4D7E]'
                      : 'bg-white border-[#E2E8F0] text-[#475569] hover:text-[#171C22]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={showTerrace}
                    onChange={(e) => setShowTerrace(e.target.checked)}
                    data-testid="toggle-terrace-checkbox"
                    className="w-3.5 h-3.5 accent-[#1B4D7E] cursor-pointer"
                  />
                  <span>+ Терраса ({terraceArea.toFixed(1).replace('.', ',')} м²)</span>
                </label>
              </div>

              {/* Wall thickness selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#64748B] whitespace-nowrap">Наружный каркас:</span>
                <div
                  role="group"
                  aria-label="Толщина наружных каркасных стен"
                  className="inline-flex p-0.5 bg-[#F1F5F9] border border-[#E2E8F0]"
                >
                  {(Object.keys(WALL_SYSTEMS) as WallSystemId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setWallSystemId(id)}
                      className={`px-2.5 py-1 text-xs font-mono tabular-nums font-medium transition-colors whitespace-nowrap shrink-0 ${
                        wallSystemId === id
                          ? 'bg-white text-[#171C22] shadow-sm'
                          : 'text-[#64748B] hover:text-[#171C22]'
                      }`}
                    >
                      {WALL_SYSTEMS[id].shortLabel}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Drafting Canvas + Room Passport Rail */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div
              className={`${
                isTwoStory && floorView === 'both'
                  ? 'xl:col-span-12'
                  : 'xl:col-span-8'
              } bg-white border border-[#DDE2E7] blueprint-grid p-4 sm:p-6 md:p-8 print-clean`}
            >
              <div
                className={`grid gap-8 ${
                  visibleFloors.length === 2 ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {visibleFloors.map((fl) => (
                  <div key={fl.id} className="flex flex-col">
                    <div className="flex items-baseline justify-between gap-4 pb-3 mb-4 border-b border-[#E6EAEE] lg:min-h-[58px]">
                      <div>
                        <h3 className="text-base font-semibold text-[#171C22]">
                          {fl.title}
                        </h3>
                        <p className="text-xs text-[#64748B] mt-0.5">{fl.subtitle}</p>
                      </div>
                      <span className="font-mono tabular-nums text-xs font-semibold text-[#1B4D7E] whitespace-nowrap">
                        {formatArea(
                          metrics.floorAreas.find((f) => f.level === fl.level)?.netArea ?? 0
                        )}{' '}
                        внутри
                      </span>
                    </div>

                    <div className="max-w-[660px] w-full mx-auto">
                      <FloorPlanSvg
                        plan={plan}
                        floor={fl}
                        wallThicknessM={wallSystem.thicknessM}
                        selectedRoomId={selectedRoomId}
                        onSelectRoom={setSelectedRoomId}
                        showFurniture={showFurniture}
                        showDimensions={showDimensions}
                        showWallSpecs={showWallSpecs}
                        showTerrace={showTerrace}
                        compact={visibleFloors.length === 2}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Quiet blueprint legend */}
              <div className="mt-6 pt-4 border-t border-[#E6EAEE] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#64748B]">
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-2.5 bg-[#222B35] inline-block" aria-hidden="true" />
                  Наружный каркас ({wallSystem.thicknessMm} мм)
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-2 bg-[#334155] inline-block" aria-hidden="true" />
                  Несущая каркасная (120 мм)
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-1 bg-[#475569] inline-block" aria-hidden="true" />
                  Перегородка (120 мм)
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-1 bg-[#2563EB] inline-block" aria-hidden="true" />
                  Окна
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-2.5 border border-[#1B4D7E] bg-[#F2EAE0] inline-block" aria-hidden="true" />
                  Барная стойка
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-2.5 border border-dashed border-[#1B4D7E] bg-[#F1F5F9] inline-block" aria-hidden="true" />
                  Навес крыльца
                </span>
                {showTerrace && (
                  <span className="inline-flex items-center gap-2 text-[#1B4D7E] font-medium">
                    <span className="w-4 h-2.5 border border-dashed border-[#1B4D7E] bg-[#F5EFE6] inline-block" aria-hidden="true" />
                    Терраса (опция): {terrace.note}
                  </span>
                )}
              </div>
            </div>

            <div
              className={
                isTwoStory && floorView === 'both'
                  ? 'xl:col-span-12'
                  : 'xl:col-span-4 xl:sticky xl:top-24'
              }
            >
              <RoomInspector
                room={selectedRoomInfo.room}
                floorTitle={selectedRoomInfo.floorTitle}
                combinedKitchenLivingArea={metrics.kitchenLivingCombined}
                onResetSelection={() => setSelectedRoomId(null)}
              />

              <div className="mt-5 bg-white border border-[#DDE2E7] p-6 text-sm no-print">
                <h4 className="text-xs font-semibold text-[#64748B] mb-3">
                  Особенности проекта «{plan.name}»
                </h4>
                <ul className="space-y-2 text-[#334155]">
                  {plan.advantages.map((adv) => (
                    <li key={adv} className="flex items-start gap-2">
                      <span className="text-[#1B4D7E] font-bold select-none" aria-hidden="true">+</span>
                      <span>{adv}</span>
                    </li>
                  ))}
                  {plan.tradeoffs.map((tr) => (
                    <li key={tr} className="flex items-start gap-2 text-[#64748B]">
                      <span className="select-none" aria-hidden="true">−</span>
                      <span>{tr}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Cross-section height & roof cutaway for 2-story projects */}
        {isTwoStory && (
          <SectionElevationSvg
            planName={plan.name}
            exteriorLengthM={metrics.exteriorW}
          />
        )}

        {/* Room Schedule */}
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-10">
          <ScheduleTable
            floors={plan.floors}
            selectedRoomId={selectedRoomId}
            onSelectRoom={handleSelectRoomFromSchedule}
            totalExteriorArea={metrics.totalExteriorArea}
            totalNetArea={metrics.totalNetArea}
            habitableArea={metrics.habitableArea}
            footprintArea={metrics.footprintArea}
            exteriorW={metrics.exteriorW}
            exteriorH={metrics.exteriorH}
            kitchenLivingCombined={metrics.kitchenLivingCombined}
          />
        </div>

        {/* Comparison Matrix & Visual Renders */}
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-10">
          <ComparisonSection
            activeVariant={variant}
            wallSystemId={wallSystemId}
            onSelectVariant={(id) => {
              handleVariantChange(id);
              const el = document.getElementById('plans');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          />
        </div>

        {/* Structural & Engineering Notes */}
        <section id="specs" className="max-w-[1360px] mx-auto px-5 md:px-8 py-12 border-t border-[#DDE2E7] scroll-mt-20">
          <h2 className="text-2xl font-semibold tracking-tight text-[#171C22] mb-8">
            Конструктив каркасного дома на сваях
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div>
              <h3 className="text-base font-semibold text-[#171C22] mb-2">
                01. Габариты 1F/2F и свайное поле
              </h3>
              <p className="text-sm leading-relaxed text-[#475569]">
                Одноэтажные проекты: <strong>93,6–102,0 м² по наружным стенам</strong>{' '}
                (20 свай; в «Горизонте-93» увеличены спальня, гостиная и гостевой кабинет на 2 спальных места). Двухэтажные дома —{' '}
                <strong>103,6–121,3 м² чистой площади внутри</strong> (15 свай 5×3; в «Дуэте-94» увеличена кухня-гостиная до 19,1 м², обе детские по 13,9 м² расположены на северной стороне с окнами 2,1 м, расширены ванная 1-го этажа и гостевая для двоих, на 2-м этаже — кладовая и окно 1,2 м на лестнице).
                Свайный фундамент зашит вентилируемым цоколем с продухами, а над
                входным крыльцом предусмотрен навес (котельная без лишней двери на улицу). Во всех 4 проектах можно галкой добавить достраиваемую террасу на отдельных сваях. Текущий выбор ({wallSystem.label}):{' '}
                {wallSystem.summary}
              </p>
            </div>

            <div>
              <h3 className="text-base font-semibold text-[#171C22] mb-2">
                02. Высоты, крыша и лестница
              </h3>
              <p className="text-sm leading-relaxed text-[#475569]">
                Во всех четырёх домах чистые потолки — <strong>2,70 м</strong> (полный 2-й этаж без скосов),
                реальное акустическое перекрытие — <strong>0,28 м</strong> (лаги 50×200 мм на пролётах 2,50 и 3,08 м).
                Холодная вальмовая крыша 20° даёт конёк <strong>7,61 м</strong> от земли (у мансарды 35° — 7,45 м,
                но теряется по 0,71 м вдоль стен). Лестница 1,80×2,08 м: {DOUBLE_STAIR_SPEC.risers} ступеней (
                {DOUBLE_STAIR_SPEC.riserMm}×{DOUBLE_STAIR_SPEC.treadMm} мм,{' '}
                {String(DOUBLE_STAIR_SPEC.slopeDeg).replace('.', ',')}°, Блондель {DOUBLE_STAIR_SPEC.blondelMm} мм,
                ширина марша {DOUBLE_STAIR_SPEC.flightWidthM.toFixed(2).replace('.', ',')} м, проход ≥ 2,70 м).
              </p>
            </div>

            <div>
              <h3 className="text-base font-semibold text-[#171C22] mb-2">
                03. Приватность спальни родителей
              </h3>
              <p className="text-sm leading-relaxed text-[#475569]">
                В <strong>Поляне-94</strong> (1 этаж) между родительской и детскими крыльями 5,88 м
                буфера. В <strong>Вертикали-95</strong> (2 этажа) спальня 13,8 м² отделена от детских
                шкафом-буфером 48 см, а в <strong>Дуэте-94</strong> на 1-м этаже размещены{' '}
                <strong>и спальня родителей (12,6 м²), и гостевая (8,5 м²)</strong> — дети наверху.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#DDE2E7] bg-white no-print">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#64748B]">
          <div>
            Линия 90 · 1 эт. 94–102 м² наруж., 2 эт. 104–121 м² внутри (каркас на сваях)
          </div>
          <div className="flex items-center gap-6">
            <a href="#plans" className="hover:text-[#171C22] transition-colors">Планировки</a>
            <a href="#schedule" className="hover:text-[#171C22] transition-colors">Экспликация</a>
            <a href="#comparison" className="hover:text-[#171C22] transition-colors">Сравнение</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
