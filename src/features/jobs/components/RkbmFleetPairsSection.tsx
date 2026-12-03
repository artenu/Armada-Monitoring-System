import { Plus, Trash2 } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { Input, SearchableSelect } from "@/components/forms";
import { FleetTonnageSummaryRow } from "@/features/jobs/components/atoms/FleetTonnageSummaryRow";
import {
  formatIndonesianIntegerInput,
  sumFleetPairTonnage,
} from "@/features/jobs/utils/create-order-modal-utils";
import type { RkbmFleetPairsSectionProps } from "@/types/jobs/jobTypes";

/**
 * Daftar pasangan Tongkang + Tug Boat + Estimasi Tonase untuk layanan RKBM.
 * Mendukung penambahan / penghapusan baris secara dinamis.
 */
export const RkbmFleetPairsSection = ({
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
}: RkbmFleetPairsSectionProps) => {
  const totalTonnage = sumFleetPairTonnage(pairs);

  return (
    <div className="pt-3 border-t border-emerald-100 bg-emerald-50/40 p-3 rounded-xl space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <label className="block text-xs font-bold text-emerald-950">
              Daftar Tongkang &amp; Tug Boat{" "}
              <span className="text-red-500">*</span>
            </label>
            {totalTonnage && (
              <Badge variant="success" size="sm" className="font-mono">
                Total: {totalTonnage} MT
              </Badge>
            )}
          </div>
          <span className="text-[11px] text-emerald-700">
            Tambahkan satu baris untuk setiap pasangan tug boat, tongkang, dan
            estimasi tonase kargo muatan.
          </span>
        </div>
        {!disabled && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={Plus}
            onClick={onAddPair}
            className="text-emerald-700 bg-emerald-100 hover:bg-emerald-200 border-emerald-300">
            Tambah Tongkang &amp; Tug Boat
          </Button>
        )}
      </div>

      {/* Daftar Pasangan */}
      <div className="space-y-2.5">
        {pairs.map((pair, idx) => (
          <div key={idx} className="space-y-1">
            <div className="flex items-start gap-2">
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
                <Input
                  label="Estimasi Tonase Kargo (MT)"
                  required
                  badgeText="MT"
                  placeholder="Contoh: 7.500"
                  disabled={disabled}
                  className="font-mono font-bold"
                  value={pair.tonnage ?? ""}
                  error={idx === 0 ? tonnageError : undefined}
                  onChange={(e) =>
                    onChangePair(
                      idx,
                      "tonnage",
                      formatIndonesianIntegerInput(e.target.value),
                    )
                  }
                />
              </div>

              {pairs.length > 1 && !disabled && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  leftIcon={Trash2}
                  onClick={() => onRemovePair(idx)}
                  title="Hapus baris tongkang & tug boat"
                  className="mt-6 p-2 text-slate-400 hover:text-red-600 shrink-0"
                />
              )}
            </div>
            {(pair.finalDsr !== undefined || pair.position) && (
              <div className="flex flex-wrap items-center gap-3 text-[11px] pl-1">
                {pair.finalDsr !== undefined && (
                  <span className="font-mono font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded border border-emerald-200">
                    Realisasi Final DSR:{" "}
                    {pair.finalDsr.toLocaleString("id-ID", {
                      maximumFractionDigits: 4,
                    })}{" "}
                    MT
                  </span>
                )}
                {pair.position && (
                  <span className="text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 font-medium">
                    Posisi: {pair.position}
                    {pair.positionUpdatedAt
                      ? ` (${pair.positionUpdatedAt.replace("T", " ")})`
                      : ""}
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Ringkasan Total Estimasi Tonase Muatan tepat di bawah baris terakhir */}
      <FleetTonnageSummaryRow
        pairCount={pairs.length}
        totalTonnage={totalTonnage}
        showActionSpacer={pairs.length > 1 && !disabled}
        tone="emerald"
      />

      {/* Error Messages */}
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
