import { formatArea, formatMeters, getFloorNetArea, getRoomArea, getRoomVolume } from '../data/plans';
import type { FloorPlanDef } from '../types/plan';

interface ScheduleTableProps {
  floors: FloorPlanDef[];
  selectedRoomId: string | null;
  onSelectRoom: (roomId: string, level: 1 | 2) => void;
  totalExteriorArea: number;
  totalNetArea: number;
  habitableArea: number;
  footprintArea: number;
  exteriorW: number;
  exteriorH: number;
  kitchenLivingCombined: number;
}

export function ScheduleTable({
  floors,
  selectedRoomId,
  onSelectRoom,
  totalExteriorArea,
  totalNetArea,
  habitableArea,
  footprintArea,
  exteriorW,
  exteriorH,
  kitchenLivingCombined,
}: ScheduleTableProps) {
  return (
    <section id="schedule" className="scroll-mt-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#171C22]">
            Экспликация помещений
          </h2>
          <p className="text-sm text-[#64748B] mt-1">
            По наружным стенам {formatArea(totalExteriorArea)} ({floors.length}{' '}
            {floors.length === 1 ? 'эт.' : 'эт. суммарно'}) · Ниже — точные чистые размеры внутри каркасных стен
          </p>
        </div>
        <div className="text-sm text-[#475569] font-mono tabular-nums sm:whitespace-nowrap">
          Контур: {formatMeters(exteriorW)} × {formatMeters(exteriorH)} · Пятно {formatArea(footprintArea)}
        </div>
      </div>

      <div className="bg-white border border-[#DDE2E7] overflow-hidden print-clean">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#DDE2E7] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                <th className="py-3 px-4 w-12">№</th>
                <th className="py-3 px-4">Помещение</th>
                <th className="py-3 px-4 hidden sm:table-cell">Тип</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Размеры, м</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Площадь, м²</th>
                <th className="py-3 px-4 text-right hidden md:table-cell whitespace-nowrap">Объём, м³</th>
              </tr>
            </thead>
            <tbody>
              {floors.map((floor) => {
                const floorNet = getFloorNetArea(floor);
                return (
                  <FloorGroup
                    key={floor.id}
                    floor={floor}
                    floorNet={floorNet}
                    showHeader={floors.length > 1}
                    selectedRoomId={selectedRoomId}
                    onSelectRoom={onSelectRoom}
                  />
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-[#CBD5E1] bg-[#F8FAFC] font-medium text-[#171C22]">
                <td className="py-3.5 px-4" colSpan={3}>
                  Итого чистая площадь внутри
                  <span className="text-[#64748B] font-normal ml-2">
                    (жилая {formatArea(habitableArea)} · кухня–гостиная вместе {formatArea(kitchenLivingCombined)})
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#64748B] hidden sm:table-cell">
                  по наружным: {formatArea(totalExteriorArea)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-base font-semibold text-[#1B4D7E] whitespace-nowrap">
                  {formatArea(totalNetArea)}
                </td>
                <td className="py-3.5 px-4 text-right hidden md:table-cell text-[#64748B]">—</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
}

interface FloorGroupProps {
  floor: FloorPlanDef;
  floorNet: number;
  showHeader: boolean;
  selectedRoomId: string | null;
  onSelectRoom: (roomId: string, level: 1 | 2) => void;
}

function FloorGroup({
  floor,
  floorNet,
  showHeader,
  selectedRoomId,
  onSelectRoom,
}: FloorGroupProps) {
  return (
    <>
      {showHeader && (
        <tr className="bg-[#F3F6F9] border-b border-[#E6EAEE]">
          <td colSpan={4} className="py-2 px-4 text-xs font-semibold text-[#1B4D7E]">
            {floor.title}
          </td>
          <td className="py-2 px-4 text-right font-mono tabular-nums text-xs font-semibold text-[#1B4D7E]">
            {formatArea(floorNet)}
          </td>
          <td className="py-2 px-4 hidden md:table-cell" />
        </tr>
      )}
      {floor.rooms.map((room) => {
        const isSelected = selectedRoomId === room.id;
        return (
          <tr
            key={room.id}
            onClick={() => onSelectRoom(room.id, floor.level)}
            className={`border-b border-[#EEF1F4] transition-colors cursor-pointer ${
              isSelected
                ? 'bg-[#EBF2F9] text-[#1B4D7E]'
                : 'hover:bg-[#F8FAFC] text-[#171C22]'
            }`}
          >
            <td className="py-3 px-4 font-mono tabular-nums text-[#64748B]">
              {room.code}
            </td>
            <td className="py-3 px-4 font-medium">
              {room.name}
            </td>
            <td className="py-3 px-4 text-[#64748B] hidden sm:table-cell whitespace-nowrap">
              {room.habitable ? 'Жилая' : 'Подсобная / тех.'}
            </td>
            <td className="py-3 px-4 text-right font-mono tabular-nums text-[#475569] whitespace-nowrap">
              {room.rect.w.toFixed(2).replace('.', ',')} × {room.rect.h.toFixed(2).replace('.', ',')}
            </td>
            <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
              {formatArea(getRoomArea(room))}
            </td>
            <td className="py-3 px-4 text-right font-mono tabular-nums text-[#64748B] hidden md:table-cell whitespace-nowrap">
              {getRoomVolume(room).toFixed(1).replace('.', ',')}
            </td>
          </tr>
        );
      })}
    </>
  );
}
