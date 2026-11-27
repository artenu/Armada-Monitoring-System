import { MapPin, Calendar, Scale, Activity, Clock } from "lucide-react";
import { Input, Select } from "@/components/forms";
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

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
      <div className="border-l-4 border-blue-600 px-4 py-2.5 bg-slate-50/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-blue-600" />
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            2.{" "}
            {isRkbm
              ? "Posisi Armada (Datetime) & ETA"
              : isPbm
                ? "Jadwal Commenced & Completed (PBM)"
                : isFenderMooring
                  ? "Jadwal Commenced & Completed (Fender & Mooring)"
                  : "Jadwal Commenced & Completed (Kepabeanan)"}
          </h4>
        </div>
        <span className="text-[10.5px] text-blue-700 font-semibold">
          {isRkbm
            ? "Update posisi & jam tiap pergerakan"
            : isFenderMooring
              ? `Lokasi Kerja: ${order.vessel ? "STS " + order.vessel : "Area STS"}`
              : `Lokasi Kerja: ${order.pol || "-"}`}
        </span>
      </div>

      <div className="p-4 space-y-4 border-t border-slate-100">
        {/* Posisi Terkini & Waktu (Datetime) Khusus RKBM / Non-PBM */}
        {isRkbm && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Input Datetime untuk Posisi Terkini */}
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
            <Input
              type="date"
              label="ETA POL (Loading)"
              startIcon={Calendar}
              value={etaPol}
              onChange={(e) => onEtaPolChange(e.target.value)}
            />
            <Input
              type="date"
              label="ETA POD (Discharge)"
              startIcon={Calendar}
              value={etaPod}
              onChange={(e) => onEtaPodChange(e.target.value)}
            />
          </div>
        )}

        {/* Jadwal Commenced & Completed Khusus PBM, Kepabeanan, & Fender Mooring
            MOM 25 Nov Poin 4 & 5: Take out ETA POL untuk layanan PBM dan Kepabeanan */}
        {(isPbm || isCustoms || isFenderMooring) && (
          <div
            className={`grid grid-cols-1 gap-3 ${
              isFenderMooring ? "sm:grid-cols-2" : "sm:grid-cols-3"
            }`}>
            <Input
              type="date"
              label={
                isPbm
                  ? "Mulai Commenced (Komen Slot)"
                  : "Tanggal Mulai Commenced"
              }
              startIcon={Calendar}
              value={commencedDate}
              onChange={(e) => onCommencedDateChange?.(e.target.value)}
            />
            <Input
              type="date"
              label="Tanggal Completed"
              startIcon={Calendar}
              value={completedDate}
              onChange={(e) => onCompletedDateChange?.(e.target.value)}
            />
            {!isFenderMooring && (
              <Input
                type="date"
                label={isPbm ? "ETA Vessel" : "ETA POD (Discharge)"}
                startIcon={Calendar}
                value={etaPod}
                onChange={(e) => onEtaPodChange(e.target.value)}
              />
            )}
          </div>
        )}

        {/* Log Perpindahan Lokasi Selama Pengerjaan RKBM (MOM 25 Nov Poin 7) */}
        {isRkbm && Boolean(order.positionHistory?.length) && (
          <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1.5 text-xs">
            <span className="font-bold text-blue-950 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-blue-600" />
              Log Riwayat Perpindahan Lokasi RKBM:
            </span>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              {order.positionHistory?.map((entry, idx) => (
                <div key={`${entry.position}-${idx}`} className="flex items-center gap-1.5">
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

        {/* Final DSR (dipindahkan ke modal Konfirmasi Selesai Muat/Bongkar untuk semua layanan) & Status Lapangan */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-center gap-2">
            <Scale className="w-4 h-4 text-amber-600 shrink-0" />
            <div>
              <span className="font-bold">Final DSR (MT):</span>{" "}
              <span className="text-[11px] block text-amber-700">
                Diinput pada modal Konfirmasi Selesai{" "}
                {isRkbm && order.rkbmType === "Bongkar" ? "Bongkar" : "Muat"}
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
      </div>
    </div>
  );
};
