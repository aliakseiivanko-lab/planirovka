import {
  HOUSE_PLANS,
  PLAN_ORDER,
  SLIDING_INTERIOR_IMAGE,
  formatArea,
  formatMeters,
  getPlanMetrics,
} from '../data/plans';
import type { PlanVariantId, WallSystemId } from '../types/plan';
import { ImageWithFallback } from './ImageWithFallback';

interface ComparisonSectionProps {
  activeVariant: PlanVariantId;
  wallSystemId: WallSystemId;
  onSelectVariant: (id: PlanVariantId) => void;
}

export function ComparisonSection({
  activeVariant,
  wallSystemId,
  onSelectVariant,
}: ComparisonSectionProps) {
  const metricsByPlan = PLAN_ORDER.reduce(
    (acc, id) => {
      acc[id] = getPlanMetrics(HOUSE_PLANS[id], wallSystemId);
      return acc;
    },
    {} as Record<PlanVariantId, ReturnType<typeof getPlanMetrics>>
  );

  const area1 = (id: PlanVariantId, cat: 'kitchen' | 'bath' | 'boiler' | 'bedroom') => {
    const r = HOUSE_PLANS[id].floors.flatMap((f) => f.rooms).find((rm) => rm.category === cat);
    return r ? (r.rect.w * r.rect.h).toFixed(1).replace('.', ',') : '—';
  };

  const rows: Array<{
    label: string;
    values: Record<PlanVariantId, string>;
    mono?: boolean;
  }> = [
    {
      label: 'Площадь по наружным стенам',
      values: {
        single: formatArea(metricsByPlan.single.totalExteriorArea),
        double: formatArea(metricsByPlan.double.totalExteriorArea),
        single_split: formatArea(metricsByPlan.single_split.totalExteriorArea),
        double_master_down: formatArea(metricsByPlan.double_master_down.totalExteriorArea),
      },
      mono: true,
    },
    {
      label: 'Наружные габариты (коробка)',
      values: {
        single: `${formatMeters(metricsByPlan.single.exteriorW)} × ${formatMeters(metricsByPlan.single.exteriorH)}`,
        double: `${formatMeters(metricsByPlan.double.exteriorW)} × ${formatMeters(metricsByPlan.double.exteriorH)}`,
        single_split: `${formatMeters(metricsByPlan.single_split.exteriorW)} × ${formatMeters(metricsByPlan.single_split.exteriorH)}`,
        double_master_down: `${formatMeters(metricsByPlan.double_master_down.exteriorW)} × ${formatMeters(metricsByPlan.double_master_down.exteriorH)}`,
      },
      mono: true,
    },
    {
      label: 'Чистая площадь внутри',
      values: {
        single: formatArea(metricsByPlan.single.totalNetArea),
        double: formatArea(metricsByPlan.double.totalNetArea),
        single_split: formatArea(metricsByPlan.single_split.totalNetArea),
        double_master_down: formatArea(metricsByPlan.double_master_down.totalNetArea),
      },
      mono: true,
    },
    {
      label: 'Фундамент (свайное поле)',
      values: {
        single: `${HOUSE_PLANS.single.pileCount} свай (${HOUSE_PLANS.single.pileGrid})`,
        double: `${HOUSE_PLANS.double.pileCount} свай (${HOUSE_PLANS.double.pileGrid})`,
        single_split: `${HOUSE_PLANS.single_split.pileCount} свай (${HOUSE_PLANS.single_split.pileGrid})`,
        double_master_down: `${HOUSE_PLANS.double_master_down.pileCount} свай (${HOUSE_PLANS.double_master_down.pileGrid})`,
      },
      mono: true,
    },
    {
      label: 'Изоляция спальни родителей',
      values: {
        single: HOUSE_PLANS.single.masterSeparationNote,
        double: HOUSE_PLANS.double.masterSeparationNote,
        single_split: HOUSE_PLANS.single_split.masterSeparationNote,
        double_master_down: HOUSE_PLANS.double_master_down.masterSeparationNote,
      },
    },
    {
      label: 'Кухня (≤ 10 м²) / + гостиная',
      values: {
        single: `${area1('single', 'kitchen')} / ${formatArea(metricsByPlan.single.kitchenLivingCombined)}`,
        double: `${area1('double', 'kitchen')} / ${formatArea(metricsByPlan.double.kitchenLivingCombined)}`,
        single_split: `${area1('single_split', 'kitchen')} / ${formatArea(metricsByPlan.single_split.kitchenLivingCombined)}`,
        double_master_down: `${area1('double_master_down', 'kitchen')} / ${formatArea(metricsByPlan.double_master_down.kitchenLivingCombined)}`,
      },
      mono: true,
    },
    {
      label: 'Дверь в гостиную / вход в дом',
      values: {
        single: 'Обычная дверь / вход наружу',
        double: 'Тамбур-грязная зона / вход наружу',
        single_split: 'Обычная дверь / вход наружу',
        double_master_down: 'Тамбур-грязная зона / вход наружу',
      },
    },
    {
      label: 'Котельная (вход изнутри)',
      values: {
        single: `${area1('single', 'boiler')} м² · из прихожей`,
        double: `${area1('double', 'boiler')} м² · строго из прихожей`,
        single_split: `${area1('single_split', 'boiler')} м² · из прихожей`,
        double_master_down: `${area1('double_master_down', 'boiler')} м² · строго из прихожей`,
      },
    },
    {
      label: 'Спальня родителей (м²)',
      values: {
        single: `${area1('single', 'bedroom')} м² (север)`,
        double: `${area1('double', 'bedroom')} м² (2 эт.)`,
        single_split: `${area1('single_split', 'bedroom')} м² (зап. крыло)`,
        double_master_down: `${area1('double_master_down', 'bedroom')} м² (1 эт.)`,
      },
    },
    {
      label: 'Детские (м²)',
      values: {
        single: '8,5 и 9,3 м²',
        double: '10,0 и 9,0 м²',
        single_split: '9,7 и 8,0 м²',
        double_master_down: '13,9 и 13,9 м²',
      },
      mono: true,
    },
    {
      label: 'Спальня + гостевая на 1 эт.',
      values: {
        single: 'Да (оба внизу)',
        double: 'Нет (спальня на 2 эт.)',
        single_split: 'Да (оба внизу)',
        double_master_down: 'Да (12,6 + 8,5 м²)',
      },
    },
  ];

  return (
    <section id="comparison" className="scroll-mt-24 space-y-10">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[#171C22]">
          Сравнение всех четырёх проектов
        </h2>
        <p className="text-sm text-[#64748B] mt-1">
          Одноэтажные: 93,6–102,0 м² по наружным стенам · Двухэтажные: 103,6–121,3 м² внутри (125,2–145,1 м² по наружным, 15 свай)
        </p>
      </div>

      <div className="bg-white border border-[#DDE2E7] overflow-hidden print-clean">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#DDE2E7] bg-[#F8FAFC]">
                <th className="py-3.5 px-4 text-xs font-medium text-[#64748B] w-[24%]">
                  Параметр
                </th>
                {PLAN_ORDER.map((id) => {
                  const p = HOUSE_PLANS[id];
                  const isActive = activeVariant === id;
                  return (
                    <th key={id} className="py-3.5 px-4 w-[19%]">
                      <button
                        type="button"
                        onClick={() => onSelectVariant(id)}
                        className={`text-left font-semibold transition-colors ${
                          isActive
                            ? 'text-[#1B4D7E]'
                            : 'text-[#171C22] hover:text-[#1B4D7E]'
                        }`}
                      >
                        <div className="leading-tight">{p.name}</div>
                        <div className="text-xs font-normal text-[#64748B] mt-0.5">
                          {p.shortTag}
                          {isActive ? ' · выбран' : ''}
                        </div>
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-[#EEF1F4] last:border-b-0">
                  <td className="py-3 px-4 text-[#475569]">{row.label}</td>
                  {PLAN_ORDER.map((id) => (
                    <td
                      key={id}
                      className={`py-3 px-4 text-[#171C22] leading-snug ${
                        row.mono ? 'font-mono tabular-nums font-medium' : 'text-xs'
                      } ${activeVariant === id ? 'bg-[#F5F8FC]' : ''}`}
                    >
                      {row.values[id]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Architectural visual study */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <figure className="group flex flex-col">
          <div className="aspect-[16/10] w-full overflow-hidden border border-[#DDE2E7] bg-[#ECEFF3]">
            <ImageWithFallback
              src={HOUSE_PLANS.single.heroImage}
              alt={HOUSE_PLANS.single.heroImageAlt}
              fallbackTitle="Одноэтажный каркасный дом"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
          <figcaption className="mt-2.5 text-sm text-[#475569]">
            <span className="font-semibold text-[#171C22]">01. Одноэтажные (20 свай)</span> ·{' '}
            Горизонт-93 и Поляна-94 с разнесёнными крыльями
          </figcaption>
        </figure>

        <figure className="group flex flex-col">
          <div className="aspect-[16/10] w-full overflow-hidden border border-[#DDE2E7] bg-[#ECEFF3]">
            <ImageWithFallback
              src={HOUSE_PLANS.double.heroImage}
              alt={HOUSE_PLANS.double.heroImageAlt}
              fallbackTitle="Двухэтажный каркасный дом"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
          <figcaption className="mt-2.5 text-sm text-[#475569]">
            <span className="font-semibold text-[#171C22]">02. Двухэтажные (15 свай)</span> ·{' '}
            Вертикаль-95 (103,6 м² внутри) и Дуэт-94 (121,3 м² внутри)
          </figcaption>
        </figure>

        <figure className="group flex flex-col">
          <div className="aspect-[16/10] w-full overflow-hidden border border-[#DDE2E7] bg-[#ECEFF3]">
            <ImageWithFallback
              src={SLIDING_INTERIOR_IMAGE}
              alt="Единое пространство кухни и гостиной с обеденной барной стойкой"
              fallbackTitle="Кухня–гостиная с барной стойкой"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
          <figcaption className="mt-2.5 text-sm text-[#475569]">
            <span className="font-semibold text-[#171C22]">03. Кухня–гостиная</span> · Единое пространство без лишней двери с обеденной барной стойкой
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
