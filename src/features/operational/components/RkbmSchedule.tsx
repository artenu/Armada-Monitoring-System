import { MapPin, Scale, Activity, Clock } from "lucide-react";
import { DateInput, Input, Select } from "@/components/forms";
import { OperationalSectionCard } from "@/features/operational/components/atoms/OperationalSectionCard";
import { resolveOperationalActionMeta } from "@/features/operational/utils/operational-utils";
import type { RkbmScheduleSectionProps } from "@/types";
import {
  isPbmService,
  isRkbmService,
  isCustomsService,
  isFenderMooringService,
} from "@/data/service-constants";

export const RkbmScheduleSection = ({
  order,
  position,
  onPositionChange,
  positionOptions,
  positionUpdatedAt = "",
  onPositionUpdatedAtChange,
  commencedDate = "",
  onCommencedDateChange,
  completedDate = "",
  onCompletedDateChange,
  etaPol,
  onEtaPolChange,
  etaPod,
  onEtaPodChange,
  operationalNotes,
  onOperationalNotesChange,
}: RkbmScheduleSectionProps) => {
  const isRkbm = isRkbmService(order.service);
  const isPbm = isPbmService(order.service);
  const isCustoms = isCustomsService(order.service);
  const isFenderMooring = isFenderMooringService(order.service);

  const sectionTitle = isRkbm
    ? "2. Posisi Armada (Datetime) & ETA"
    : isPbm
      ? "2. Jadwal Commenced & Completed (PBM)"
      : isFenderMooring
        ? "2. Jadwal Commenced & Completed (Fender & Mooring)"
        : "2. Jadwal Commenced & Completed (Kepabeanan)";

  const locationSubtitle = isRkbm
    ? "Update posisi & jam tiap pergerakan"
    : isFenderMooring
      ? `Lokasi Kerja: ${order.vessel ? `STS ${order.vessel}` : "Area STS"}`
      : `Lokasi Kerja: ${order.pol || "-"}`;

  return (
    <OperationalSectionCard
      title={sectionTitle}
      icon={MapPin}
      tone="blue"
      headerRight={
        <span className="text-[10.5px] text-blue-700 font-semibold">
          {locationSubtitle}
        </span>
      }>
      {isRkbm && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Input
            type="datetime-local"
            label="Waktu Posisi (Tanggal & Jam)"
            startIcon={Clock}
            value={positionUpdatedAt}
            onChange={(e) => onPositionUpdatedAtChange?.(e.target.value)}
          />
          <Select
            label="Posisi Terkini Armada"
            startIcon={MapPin}
            placeholder="Pilih lokasi terkini..."
            value={position}
            onValueChange={onPositionChange}
            options={[
              { label: "— Kosongkan / Belum Dipilih —", value: "" },
              ...positionOptions,
            ]}
          />
          <DateInput
            label="ETA POL (Loading)"
            value={etaPol}
            onChange={(e) => onEtaPolChange(e.target.value)}
          />
          <DateInput
            label="ETA POD (Discharge)"
            value={etaPod}
            onChange={(e) => onEtaPodChange(e.target.value)}
          />
        </div>
      )}

      {(isPbm || isCustoms || isFenderMooring) && (
        <div
          className={`grid grid-cols-1 gap-3 ${
            isFenderMooring ? "sm:grid-cols-2" : "sm:grid-cols-3"
          }`}>
          <DateInput
            label={
              isPbm
                ? "Mulai Commenced (Komen Slot)"
                : "Tanggal Mulai Commenced"
            }
            value={commencedDate}
            onChange={(e) => onCommencedDateChange?.(e.target.value)}
          />
          <DateInput
            label="Tanggal Completed"
            value={completedDate}
            onChange={(e) => onCompletedDateChange?.(e.target.value)}
          />
          {!isFenderMooring && (
            <DateInput
              label={isPbm ? "ETA Vessel" : "ETA POD (Discharge)"}
              value={etaPod}
              onChange={(e) => onEtaPodChange(e.target.value)}
            />
          )}
        </div>
      )}

      {isRkbm && Boolean(order.positionHistory?.length) && (
        <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1.5 text-xs">
          <span className="font-bold text-blue-950 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-blue-600" />
            Log Riwayat Perpindahan Lokasi RKBM:
          </span>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {order.positionHistory?.map((entry, idx) => (
              <div
                key={`${entry.position}-${idx}`}
                className="flex items-center gap-1.5">
                {idx > 0 && <span className="text-blue-400 font-bold">→</span>}
                <span className="px-2 py-0.5 rounded bg-white border border-blue-200 text-slate-800 font-medium">
                  <strong>{entry.position}</strong>{" "}
                  <span className="text-slate-400 font-mono text-[10px]">
                    ({entry.timestamp.replace("T", " ")})
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-center gap-2">
          <Scale className="w-4 h-4 text-amber-600 shrink-0" />
          <div>
            <span className="font-bold">Final DSR (MT):</span>{" "}
            <span className="text-[11px] block text-amber-700">
              Diinput pada modal {resolveOperationalActionMeta(order).modalTitle}
            </span>
            {order.finalDsr ? (
              <span className="mt-1 inline-block font-mono font-bold text-amber-800 bg-white px-2 py-0.5 rounded border border-amber-300">
                {order.finalDsr.toLocaleString("id-ID")} MT
              </span>
            ) : null}
          </div>
        </div>
        <div className="sm:col-span-2">
          <Input
            label="Keterangan Status Lapangan (KET)"
            startIcon={Activity}
            placeholder="Contoh: Menunggu antrean jetty / Sandar / Selesai muat"
            value={operationalNotes}
            onChange={(e) => onOperationalNotesChange(e.target.value)}
          />
        </div>
      </div>
    </OperationalSectionCard>
  );
};
