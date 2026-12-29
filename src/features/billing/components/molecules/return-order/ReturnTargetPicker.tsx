import type { UseFormRegisterReturn } from "react-hook-form";
import { cn } from "@/utils/cn";
import type { ReturnTarget } from "@/types";

/** Pilihan tim beserta contoh kesalahan yang menjadi tanggung jawabnya */
const TARGET_OPTIONS: Array<{ value: ReturnTarget; hint: string }> = [
  {
    value: "Operasional",
    hint: "Dokumen, Final DSR, tanggal selesai, atau salah layanan",
  },
  {
    value: "Sales",
    hint: "Customer, End User, armada, rute, tonase, atau tarif",
  },
  {
    value: "Sales & Operasional",
    hint: "Keduanya salah: Sales memperbaiki dulu, lalu otomatis ke Operasional",
  },
];

/** Kartu radio "Siapa yang harus memperbaiki?"; opsi terakhir melebar dua kolom */
export const ReturnTargetPicker = ({
  selected,
  error,
  registration,
}: {
  selected: ReturnTarget | null;
  error?: string;
  registration: UseFormRegisterReturn<"target">;
}) => (
  <fieldset>
    <legend className="mb-1.5 text-xs font-semibold text-slate-700">
      Siapa yang harus memperbaiki? <span className="text-red-600">*</span>
    </legend>
    <div className="grid gap-2 sm:grid-cols-2">
      {TARGET_OPTIONS.map(({ value, hint }) => (
        <label
          key={value}
          className={cn(
            "last:sm:col-span-2 flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors",
            selected === value
              ? "border-red-500 bg-red-50"
              : "border-slate-200 hover:bg-slate-50",
          )}>
          <input
            type="radio"
            value={value}
            className="mt-0.5 accent-red-600"
            {...registration}
          />
          <span>
            <span className="block text-xs font-bold text-slate-900">{value}</span>
            <span className="block text-[11px] text-slate-500">{hint}</span>
          </span>
        </label>
      ))}
    </div>
    {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}
  </fieldset>
);
