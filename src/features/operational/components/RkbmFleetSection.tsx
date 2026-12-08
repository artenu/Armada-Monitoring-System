import { Lock, Phone, Building2, MapPin, UserCheck } from "lucide-react";
import { Badge, ServiceBadge } from "@/components/ui";
import { Input, Select } from "@/components/forms";
import { OperationalSectionCard } from "@/features/operational/components/atoms/OperationalSectionCard";
import {
  fromFleetPairData,
  parseFleetPairs,
} from "@/features/jobs/utils/create-order-modal-utils";
import {
  isPbmService,
  isCustomsService,
  isFenderMooringService,
} from "@/data/service-constants";
import type { RkbmFleetSectionProps } from "@/types";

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
  onAddNewAgent,
}: RkbmFleetSectionProps) => {
  const isPbm = isPbmService(order.service);
  const isCustoms = isCustomsService(order.service);
  const isFenderMooring = isFenderMooringService(order.service);
  const fleetPairs =
    fromFleetPairData(order.fleetPairs) ??
    parseFleetPairs(
      order.bargeNomination,
      order.tugBoat,
      order.estimatedTonnage,
    );
  const firstFleetPair = fleetPairs[0];
  const hasMultiplePairs = fleetPairs.length > 1;

  return (
    <OperationalSectionCard
      title="1. Plotting Armada & Rute (Ditetapkan oleh Tim Sales)"
      icon={Lock}
      tone="slate"
      headerRight={<Badge variant="neutral">Terkunci (Read-Only)</Badge>}
      bodyClassName="p-0">
      <div
        className={`p-4 grid gap-3 text-xs text-start ${
          isPbm ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-4"
        }`}>
        <div>
          <span className="text-slate-400 block text-[10.5px]">
            Layanan Order:
          </span>
          <span className="mt-1 block">
            <ServiceBadge service={order.service} dot short />
          </span>
        </div>

        {!isPbm && !isFenderMooring && !hasMultiplePairs && (
          <>
            <div>
              <span className="text-slate-400 block text-[10.5px]">
                Nama Kapal / Tug Boat:
              </span>
              <span className="font-bold text-slate-800">
                {firstFleetPair?.tugBoat || order.tugBoat || "-"}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[10.5px]">
                Barge (Tongkang):
              </span>
              <span className="font-bold text-slate-800">
                {firstFleetPair?.barge || order.bargeNomination || "-"}
              </span>
            </div>
          </>
        )}

        <div>
          <span className="text-slate-400 block text-[10.5px]">
            Mother Vessel:
          </span>
          <span className="font-bold text-slate-800">
            {order.vessel || "-"}
          </span>
        </div>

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

      {!isPbm && !isFenderMooring && hasMultiplePairs && (
        <div className="px-4 pb-3 pt-1 border-t border-slate-100/80 space-y-1.5 text-xs">
          <span className="text-slate-400 block text-[10.5px]">
            Daftar Pasangan Armada ({fleetPairs.length} Set):
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {fleetPairs.map((pair, idx) => (
              <div
                key={`${pair.tugBoat}-${pair.barge}-${idx}`}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80">
                <span className="font-semibold text-slate-800 truncate">
                  #{idx + 1} {pair.tugBoat || "-"} / {pair.barge || "-"}
                </span>
                <div className="flex items-center gap-1.5 shrink-0 font-mono text-[11px] font-bold">
                  {pair.tonnage && (
                    <span className="text-slate-600">{pair.tonnage} MT</span>
                  )}
                  {pair.finalDsr !== undefined && (
                    <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      DSR:{" "}
                      {pair.finalDsr.toLocaleString("id-ID", {
                        maximumFractionDigits: 4,
                      })}{" "}
                      MT
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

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
              canAddNew={Boolean(onAddNewAgent)}
              addNewLabel="+ Tambah Agen Kapal Baru"
              onAddNew={onAddNewAgent}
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
    </OperationalSectionCard>
  );
};
