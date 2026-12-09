import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui";
import type { ContractCurrencySelectorProps } from "@/types/master/master-data";

export const ContractCurrencySelector = ({
  selectedCurrency,
  onSelectCurrency,
}: ContractCurrencySelectorProps) => (
  <div className="p-2.5 bg-white border border-slate-200 rounded-xl space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <span className="font-bold text-slate-900 block text-xs">
          Mata Uang Tarif Kontrak (Wajib){" "}
          <span className="text-red-500">*</span>
        </span>
        <span className="text-[10.5px] text-slate-500 block">
          Pilih validasi mata uang Rupiah (IDR) atau Dollar (USD) untuk mengisi
          harga per MT, per Dokumen, dan Lumpsum.
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant={selectedCurrency === "IDR" ? "success" : "outline"}
          onClick={() => onSelectCurrency("IDR")}
        >
          Rp Rupiah (IDR)
        </Button>
        <Button
          type="button"
          size="sm"
          variant={selectedCurrency === "USD" ? "primary" : "outline"}
          onClick={() => onSelectCurrency("USD")}
        >
          $ Dollar (USD)
        </Button>
      </div>
    </div>

    {!selectedCurrency && (
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-red-600 bg-red-50 px-2.5 py-1.5 rounded-lg border border-red-200">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>
          Validasi wajib: pilih Rupiah (IDR) atau Dollar (USD) terlebih dahulu
          untuk membuka input tarif dan konverter otomatis.
        </span>
      </div>
    )}
  </div>
);
