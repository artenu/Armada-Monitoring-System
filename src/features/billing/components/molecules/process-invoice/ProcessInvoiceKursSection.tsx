import { Button } from "@/components/ui";
import { Input } from "@/components/forms";
import { formatRupiah } from "@/utils/formatters";
import type { ProcessInvoiceKursSectionProps } from "@/types/finance/financeTypes";

export const ProcessInvoiceKursSection = ({
  pbmUsdRatePerTon,
  kursFinalInput,
  setKursFinalInput,
  kursFinal,
  isLoadingLiveKurs,
  onRefreshLiveKurs,
  jasaPbm,
  ratePerTon,
  tonase,
}: ProcessInvoiceKursSectionProps) => (
  <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-3 items-end text-xs">
    <div className="flex items-end gap-2">
      <div className="flex-1">
        <Input
          type="number"
          step="any"
          label={`Kurs Final BI / Kontrak (${pbmUsdRatePerTon} USD/MT • Opsional)`}
          placeholder="Contoh: 17962 (kosongkan jika tarif IDR)"
          value={kursFinalInput}
          onChange={(e) => setKursFinalInput(e.target.value)}
          className="font-mono"
        />
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isLoadingLiveKurs}
        onClick={onRefreshLiveKurs}
        title="Ambil kurs USD → IDR real-time saat ini">
        {isLoadingLiveKurs ? "Memuat..." : "Kurs Live"}
      </Button>
    </div>
    <div className="p-2 bg-white border border-blue-200 rounded-lg text-[11px] text-slate-600 font-mono">
      {kursFinal > 0
        ? `${tonase.toLocaleString("id-ID")} MT × Rp ${kursFinal.toLocaleString("id-ID")} × $${pbmUsdRatePerTon} = ${formatRupiah(jasaPbm)}`
        : `Acuan default IDR: ${formatRupiah(ratePerTon)}/MT`}
    </div>
  </div>
);
