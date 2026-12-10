import { Calculator } from "lucide-react";
import { Input } from "@/components/forms";
import { ChargeUnitRadioGrid } from "@/features/jobs/components/atoms/ChargeUnitRadioGrid";
import type { StandardRateVolumeBlockProps } from "@/types/jobs/jobTypes";

export const StandardRateVolumeBlock = ({
  register,
  isContractRate,
  selectedChargeUnit,
  contractRateSummary,
  contractDocRateText,
}: StandardRateVolumeBlockProps) => (
  <div className="space-y-4">
    {isContractRate ? (
      <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-emerald-950">
          Basis Satuan Tagihan Kontrak:{" "}
          <strong className="font-mono">{selectedChargeUnit}</strong>
        </span>
        <span className="font-bold text-emerald-800">{contractRateSummary}</span>
      </div>
    ) : (
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-slate-700">
          Satuan Tagihan Biaya Spot (Charge Unit){" "}
          <span className="text-red-500">*</span>
        </label>
        <ChargeUnitRadioGrid
          register={register}
          fieldName="chargeUnit"
          colorScheme="emerald"
          optionSchemes={{ mt: "emerald", doc: "amber", lumpsum: "blue" }}
          docDescription="Tarif tetap/flat per pengurusan berkas"
        />
      </div>
    )}

    {!isContractRate && (
      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
        <div className="flex items-center gap-2">
          <Calculator className="w-4 h-4 text-emerald-600" />
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Parameter Perhitungan Tarif Spot ({selectedChargeUnit})
          </h4>
        </div>

        {selectedChargeUnit === "/MT" && (
          <Input
            label="Harga per Metrik Ton (Rp / MT)"
            required
            type="number"
            placeholder="Contoh: 12500"
            badgeText="Rp"
            helperText="Nominal tarif spot negosiasi per MT"
            {...register("spotRatePerTon")}
          />
        )}

        {selectedChargeUnit === "/Document" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Harga per Dokumen (Rp / Doc)"
              required
              type="number"
              placeholder="Contoh: 350000"
              badgeText="Rp"
              helperText="Tarif tetap per pengurusan dokumen"
              {...register("spotRatePerDoc")}
            />
            <Input
              label="Seberapa Banyak Dokumen (Qty Dokumen)"
              required
              type="number"
              defaultValue="1"
              placeholder="Contoh: 1, 2, atau 3"
              badgeText="Doc"
              helperText="Jumlah berkas pengurusan yang ditagihkan"
              {...register("spotDocQty")}
            />
          </div>
        )}

        {selectedChargeUnit === "/Lumpsum" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Harga Borongan Lumpsum (Rp)"
              required
              type="number"
              placeholder="Contoh: 5000000"
              badgeText="Rp"
              helperText="Tarif all-in flat untuk seluruh kegiatan"
              {...register("spotRateLumpsum")}
            />
            <Input
              label="Kuantitas Paket Lumpsum"
              required
              type="number"
              defaultValue="1"
              badgeText="Paket"
              helperText="Kuantitas borongan (tinggal beri angka 1)"
              {...register("spotLumpsumQty")}
            />
          </div>
        )}
      </div>
    )}

    {isContractRate && selectedChargeUnit === "/Document" && (
      <div className="p-3.5 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-2">
        <Input
          label="Seberapa Banyak Dokumen (Qty Dokumen)"
          required
          type="number"
          min={1}
          defaultValue="1"
          placeholder="Contoh: 1, 2, atau 3"
          badgeText="Doc"
          helperText={`Jumlah berkas yang ditagihkan × ${contractDocRateText}`}
          {...register("spotDocQty")}
        />
      </div>
    )}
  </div>
);
