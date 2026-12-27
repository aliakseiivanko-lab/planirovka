import { formatArea, formatMeters, getRoomArea, getRoomVolume } from '../data/plans';
import type { RoomDef } from '../types/plan';

const CATEGORY_LABELS: Record<RoomDef['category'], string> = {
  living: 'Жилая общая зона',
  kitchen: 'Кухонная зона',
  bedroom: 'Спальня',
  kids: 'Детская комната',
  study: 'Кабинет / гостевая',
  bath: 'Санузел / ванная',
  boiler: 'Инженерная зона',
  hall: 'Коммуникация',
  stair: 'Лестничный узел',
  storage: 'Хранение',
};

interface RoomInspectorProps {
  room: RoomDef | null;
  floorTitle: string;
  combinedKitchenLivingArea: number;
  onResetSelection: () => void;
}

export function RoomInspector({
  room,
  floorTitle,
  combinedKitchenLivingArea,
  onResetSelection,
}: RoomInspectorProps) {
  if (!room) {
    return (
      <aside className="bg-white border border-[#DDE2E7] p-6 flex flex-col justify-between">
        <div>
          <p className="text-xs font-medium text-[#64748B] tracking-wide mb-2">
            Паспорт помещения
          </p>
          <h3 className="text-lg font-semibold text-[#171C22] mb-2">
            Выберите комнату на чертеже
          </h3>
          <p className="text-sm leading-relaxed text-[#475569]">
            Нажмите на любое помещение на плане или строку в экспликации ниже, чтобы увидеть
            точные габариты, объём, окна и состав мебели.
          </p>
        </div>

        <dl className="mt-6 pt-5 border-t border-[#E6EAEE] space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-[#64748B]">Кухня–гостиная (единая зона)</dt>
            <dd className="font-mono tabular-nums font-medium text-[#171C22]">
              {formatArea(combinedKitchenLivingArea)}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[#64748B]">Зонирование</dt>
            <dd className="font-medium text-[#171C22]">Барная стойка со стульями</dd>
          </div>
        </dl>
      </aside>
    );
  }

  const area = getRoomArea(room);
  const volume = getRoomVolume(room);
  const isKitchenOrLiving = room.category === 'living' || room.category === 'kitchen';

  return (
    <aside
      className="bg-white border border-[#DDE2E7] p-6 flex flex-col"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E6EAEE]">
        <div>
          <p className="text-xs text-[#64748B] mb-1">
            {floorTitle} · {CATEGORY_LABELS[room.category]}
          </p>
          <h3 className="text-xl font-semibold text-[#171C22]">
            {room.code}. {room.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={onResetSelection}
          className="text-xs font-medium text-[#64748B] hover:text-[#171C22] whitespace-nowrap shrink-0 py-1"
        >
          Сбросить
        </button>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 py-5 border-b border-[#E6EAEE] text-sm">
        <div>
          <dt className="text-xs text-[#64748B] mb-0.5">Чистая площадь</dt>
          <dd className="font-mono tabular-nums text-lg font-semibold text-[#1B4D7E]">
            {formatArea(area)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#64748B] mb-0.5">Габариты (Ш × Г)</dt>
          <dd className="font-mono tabular-nums text-sm font-medium text-[#171C22] pt-1">
            {formatMeters(room.rect.w)} × {formatMeters(room.rect.h)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#64748B] mb-0.5">Объём помещения</dt>
          <dd className="font-mono tabular-nums font-medium text-[#171C22]">
            {volume.toFixed(1).replace('.', ',')} м³
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#64748B] mb-0.5">Высота потолка / окна</dt>
          <dd className="font-mono tabular-nums font-medium text-[#171C22]">
            {formatMeters(room.ceilingHeightM)} · {room.windowsCount}{' '}
            {room.windowsCount === 1 ? 'окно' : room.windowsCount === 0 ? 'окон' : 'окна'}
          </dd>
        </div>
      </dl>

      <div className="py-5 border-b border-[#E6EAEE]">
        <p className="text-sm leading-relaxed text-[#334155]">{room.notes}</p>
        {isKitchenOrLiving && (
          <p className="mt-3 text-xs text-[#1B4D7E] font-medium">
            Единая зона кухня + гостиная ({formatArea(combinedKitchenLivingArea)}) без лишней двери — разделена обеденной барной стойкой.
          </p>
        )}
      </div>

      <div className="pt-5">
        <h4 className="text-xs font-semibold text-[#64748B] mb-3">
          Мебель и оборудование
        </h4>
        <ul className="space-y-1.5 text-sm text-[#334155]">
          {room.equipment.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="text-[#94A3B8] select-none" aria-hidden="true">
                —
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
