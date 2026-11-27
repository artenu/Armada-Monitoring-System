import { Plus, Trash2 } from "lucide-react";
import { Input, SearchableSelect } from "@/components/forms";
import {
  sumFleetPairTonnage,
  type FleetPair,
} from "@/features/jobs/utils/create-order-modal-utils";
import type { MasterResourceKey } from "@/types/master/master-data";

export interface CustomsTongkangTugSectionProps {
  pairs: FleetPair[];
  bargeList: string[];
  tugList: string[];
  disabled?: boolean;
  bargeError?: string;
  tugError?: string;
  tonnageError?: string;
  onAddPair: () => void;
  onRemovePair: (index: number) => void;
  onChangePair: (
    index: number,
    field: "barge" | "tugBoat" | "tonnage",
    value: string,
  ) => void;
  onAddNewMaster: (
    resource: MasterResourceKey,
    name: string,
    targetField?: string,
    onCreated?: (createdName: string) => void,
  ) => void;
}

export const CustomsTongkangTugSection = ({
  pairs,
  bargeList,
  tugList,
  disabled = false,
  bargeError,
  tugError,
  tonnageError,
  onAddPair,
  onRemovePair,
  onChangePair,
  onAddNewMaster,
}: CustomsTongkangTugSectionProps) => {
  const totalTonnage = sumFleetPairTonnage(pairs);

  return (
    <div className="pt-3 border-t border-purple-100 bg-purple-50/40 p-3 rounded-xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <label className="block text-xs font-bold text-purple-950">
              Daftar Tongkang &amp; Tug Boat{" "}
              <span className="text-red-500">*</span>
            </label>
            {totalTonnage && (
              <span className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 border border-purple-200">
                Total: {totalTonnage} MT
              </span>
            )}
          </div>
          <span className="text-[11px] text-purple-700">
            Pilih pasangan nama tug boat, nama tongkang, dan estimasi tonase dalam 1 baris sejajar.
          </span>
        </div>
        {!disabled && (
          <button
            type="button"
            onClick={onAddPair}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-purple-700 bg-purple-100 hover:bg-purple-200 border border-purple-300 rounded-lg cursor-pointer transition-colors">
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Tongkang dan Tug Boat</span>
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        {pairs.map((pair, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <SearchableSelect
                label={`Nama Tug Boat #${idx + 1}`}
                required
                disabled={disabled}
                placeholder={`Pilih Tug Boat #${idx + 1}`}
                options={tugList}
                value={pair.tugBoat}
                onValueChange={(val) => onChangePair(idx, "tugBoat", val)}
                canAddNew={!disabled}
                addNewLabel="+ Tambah Tug Boat Baru"
                onAddNew={(val) => {
                  onAddNewMaster("tug-boat", val, undefined, (createdName) => {
                    onChangePair(idx, "tugBoat", createdName);
                  });
                }}
              />
              <SearchableSelect
                label={`Nama Tongkang #${idx + 1}`}
                required
                disabled={disabled}
                placeholder={`Pilih Tongkang #${idx + 1}`}
                options={bargeList}
                value={pair.barge}
                onValueChange={(val) => onChangePair(idx, "barge", val)}
                canAddNew={!disabled}
                addNewLabel="+ Tambah Barge Baru"
                onAddNew={(val) => {
                  onAddNewMaster("barge", val, undefined, (createdName) => {
                    onChangePair(idx, "barge", createdName);
                  });
                }}
              />
              {/* Estimasi Tonase per Pasangan Tongkang & Tug Boat */}
              <Input
                label="Estimasi Tonase (MT)"
                required
                badgeText="MT"
                placeholder="Contoh: 7.500"
                disabled={disabled}
                className="font-mono font-bold"
                value={pair.tonnage ?? ""}
                error={idx === 0 ? tonnageError : undefined}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "");
                  const formatted = raw
                    ? new Intl.NumberFormat("id-ID").format(Number(raw))
                    : "";
                  onChangePair(idx, "tonnage", formatted);
                }}
              />
            </div>

            {pairs.length > 1 && !disabled && (
              <button
                type="button"
                onClick={() => onRemovePair(idx)}
                title="Hapus baris tongkang & tug boat"
                className="mt-6 p-2 text-slate-400 hover:text-red-600 cursor-pointer shrink-0">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      {(bargeError || tugError) && (
        <div className="space-y-0.5">
          {bargeError && (
            <p className="text-[11px] text-red-600 font-semibold">
              {bargeError}
            </p>
          )}
          {tugError && (
            <p className="text-[11px] text-red-600 font-semibold">{tugError}</p>
          )}
        </div>
      )}
    </div>
  );
};
