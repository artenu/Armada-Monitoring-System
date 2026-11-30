import { Lock, Phone, Building2, MapPin, UserCheck } from "lucide-react";
import { Badge, ServiceBadge } from "@/components/ui";
import { Input, Select } from "@/components/forms";
import type { RkbmFleetSectionProps } from "@/types";
import { isPbmService, isCustomsService, isFenderMooringService } from "@/data/service-constants";

export const RkbmFleetSection = ({
  order,
  captainPhone,
  onCaptainPhoneChange,
  agent,
  onAgentChange,
  agentPhone,
  onAgentPhoneChange,
  agentOptions,
  mooringPic,
  onMooringPicChange,
}: RkbmFleetSectionProps) => {
  const isPbm = isPbmService(order.service);
  const isCustoms = isCustomsService(order.service);
  const isFenderMooring = isFenderMooringService(order.service);

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
      <div className="border-l-4 border-slate-700 px-4 py-2.5 bg-slate-50/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-slate-500" />
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            1. Plotting Armada & Rute (Ditetapkan oleh Tim Sales)
          </h4>
        </div>
        <Badge variant="neutral">Terkunci (Read-Only)</Badge>
      </div>

      <div
        className={`p-4 grid gap-3 border-t border-slate-100 text-xs text-start ${
          isPbm ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-4"
        }`}>
        {/* Layanan Order */}
        <div>
          <span className="text-slate-400 block text-[10.5px]">
            Layanan Order:
          </span>
          <span className="mt-1 block">
            <ServiceBadge service={order.service} dot short />
          </span>
        </div>

        {/* Tug Boat & Barge: Dihapus/disembunyikan untuk Layanan PBM dan Fender & Mooring (MOM 23 & 24 Nov 2026) */}
        {!isPbm && !isFenderMooring && (
          <>
            <div>
              <span className="text-slate-400 block text-[10.5px]">
                Nama Kapal / Tug Boat:
              </span>
              <span className="font-bold text-slate-800">
                {order.tugBoat ||
                  order.bargeNomination?.split("/")[0]?.trim() ||
                  "-"}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[10.5px]">
                Barge (Tongkang):
              </span>
              <span className="font-bold text-slate-800">
                {order.bargeNomination?.includes("/")
                  ? order.bargeNomination.split("/")[1]?.trim()
                  : order.bargeNomination || "-"}
              </span>
            </div>
          </>
        )}

        {/* Mother Vessel */}
        <div>
          <span className="text-slate-400 block text-[10.5px]">
            Mother Vessel:
          </span>
          <span className="font-bold text-slate-800">
            {order.vessel || "-"}
          </span>
        </div>

        {/* Rute / POL-POD */}
        {isPbm && (
          <div>
            <span className="text-slate-400 block text-[10.5px]">
              POL / POD:
            </span>
            <span className="font-medium text-slate-700 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400" />
              {order.pod && order.pod !== "-" && order.pod !== order.pol
                ? `${order.pol || "-"} → ${order.pod}`
                : order.pol || "-"}
            </span>
          </div>
        )}
      </div>

      {/* Input Koordinasi Lapangan:
          - PIC Kepala Tim Mooring: Tampil khusus Fender & Mooring (MOM 24 Nov 2026)
          - Agen Kapal & Kontak Agen: Tampil di semua layanan KECUALI Fender & Mooring (MOM 24 Nov Poin 7)
          - No HP Kapten: Dihapus untuk PBM dan Kepabeanan (MOM 24 & 25 Nov Poin 5) */}
      <div
        className={`p-4 pt-2 grid grid-cols-1 gap-3 border-t border-slate-100 ${
          isFenderMooring
            ? "sm:grid-cols-1 max-w-sm"
            : isPbm || isCustoms
              ? "sm:grid-cols-2"
              : "sm:grid-cols-3"
        }`}>
        {isFenderMooring ? (
          <Input
            label="PIC Kepala Tim Mooring"
            startIcon={UserCheck}
            placeholder="Contoh: Bpk. Budi / Mooring Gang 1"
            value={mooringPic || ""}
            onChange={(e) => onMooringPicChange?.(e.target.value)}
          />
        ) : (
          <>
            {!isPbm && !isCustoms && (
              <Input
                label="No. HP Kapten"
                startIcon={Phone}
                placeholder="0812-xxxx-xxxx"
                value={captainPhone}
                onChange={(e) => onCaptainPhoneChange(e.target.value)}
              />
            )}
            <Select
              label="Agen Kapal (Master Data)"
              startIcon={Building2}
              value={agent}
              onChange={(e) => onAgentChange(e.target.value)}
              options={agentOptions}
            />
            <Input
              label="Kontak Agen Kapal"
              startIcon={Phone}
              placeholder="Contoh: 0812-xxxx-xxxx (PIC Agen)"
              value={agentPhone}
              onChange={(e) => onAgentPhoneChange(e.target.value)}
            />
          </>
        )}
      </div>
    </div>
  );
};
