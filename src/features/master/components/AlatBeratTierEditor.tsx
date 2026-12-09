import { Plus, Trash2 } from "lucide-react";
import { NumberInput } from "@/components/forms";
import { formatRupiah } from "@/utils/formatters";
import type { AlatBeratTierForm } from "@/types/master/master-data";

interface AlatBeratTierEditorProps {
  tiers: AlatBeratTierForm[];
  percent?: number;
  onChange: (next: { tiers: AlatBeratTierForm[]; percent?: number }) => void;
}

/**
 * Tabel harga sewa alat berat per rentang tonase, dasar PNBP Jasa Alat Berat (khusus PBM).
 * PNBP Jasa Alat Berat = harga sewa tier sesuai tonase order × persentase (default 20%).
 * Tonase di luar tabel memakai tier terdekat. Tabel kosong = pelabuhan ini tanpa PNBP Jasa Alat Berat.
 */
export const AlatBeratTierEditor = ({
  tiers,
  percent,
  onChange,
}: AlatBeratTierEditorProps) => {
  const updateTier = (index: number, patch: Partial<AlatBeratTierForm>) =>
    onChange({
      percent,
      tiers: tiers.map((t, i) => (i === index ? { ...t, ...patch } : t)),
    });
  const addTier = () => {
    const last = tiers[tiers.length - 1];
    const nextMin = last?.maxTon !== undefined ? last.maxTon + 1 : undefined;
    onChange({ percent, tiers: [...tiers, { minTon: nextMin }] });
  };
  const removeTier = (index: number) =>
    onChange({ percent, tiers: tiers.filter((_, i) => i !== index) });
  const pct = percent ?? 20;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <NumberInput
          label="Persentase Jasa Alat Berat"
          placeholder="20"
          suffix="%"
          helperText="PNBP Jasa Alat Berat = harga sewa tier × persentase ini."
          value={percent}
          onChange={(val) => onChange({ tiers, percent: val })}
        />
        <p className="sm:col-span-2 text-[11px] text-slate-500 self-center">
          Khusus layanan <b>Jasa PBM</b>. Tier dipilih dari tonase order; tonase
          di bawah tier pertama ikut tier pertama, di atas tier terakhir ikut
          tier terakhir. Kosongkan tabel bila pelabuhan ini tidak memungut PNBP
          Jasa Alat Berat (saat ini hanya Muara Jawa).
        </p>
      </div>

      {tiers.length > 0 && (
        <div className="space-y-2">
          <div className="hidden sm:grid grid-cols-[1fr_1fr_1.4fr_1fr_auto] gap-2 text-[10.5px] font-bold uppercase tracking-wider text-slate-500 px-0.5">
            <span>Muatan dari (MT)</span>
            <span>Sampai (MT)</span>
            <span>Harga sewa (Rp)</span>
            <span className="text-right">PNBP ({pct}%)</span>
            <span className="w-8" />
          </div>
          {tiers.map((tier, index) => (
            <div
              key={index}
              className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_1.4fr_1fr_auto] gap-2 items-center"
            >
              <NumberInput
                ariaLabel={`Tier ${index + 1} muatan dari`}
                placeholder="10.000"
                suffix="MT"
                value={tier.minTon}
                onChange={(val) => updateTier(index, { minTon: val })}
              />
              <NumberInput
                ariaLabel={`Tier ${index + 1} sampai`}
                placeholder="29.999"
                suffix="MT"
                value={tier.maxTon}
                onChange={(val) => updateTier(index, { maxTon: val })}
              />
              <NumberInput
                ariaLabel={`Tier ${index + 1} harga sewa`}
                placeholder="154.500.000"
                prefix="Rp"
                value={tier.hargaSewa}
                onChange={(val) => updateTier(index, { hargaSewa: val })}
              />
              <span className="text-right font-mono text-xs font-semibold text-slate-700">
                {tier.hargaSewa
                  ? formatRupiah(Math.round((tier.hargaSewa * pct) / 100))
                  : "-"}
              </span>
              <button
                type="button"
                onClick={() => removeTier(index)}
                aria-label={`Hapus tier ${index + 1}`}
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={addTier}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100"
      >
        <Plus className="w-3.5 h-3.5" />
        Tambah tier tonase
      </button>
    </div>
  );
};
