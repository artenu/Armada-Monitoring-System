import { ShieldCheck } from "lucide-react";
import type { CustomerContractRate } from "@/types/finance/financeTypes";

/** Banner "Kontrak Resmi Aktif" saat order memakai tarif kontrak */
export const ActiveContractBanner = ({
  contractInfo,
}: {
  contractInfo: CustomerContractRate;
}) => (
  <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl flex items-center justify-between text-xs text-blue-900 shadow-2xs">
    <div className="flex items-center gap-2.5">
      <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
      <div>
        <span className="font-bold block">
          Kontrak Resmi Aktif: #{contractInfo.contractNo || contractInfo.id}
        </span>
        <span className="text-[11.5px] text-blue-700">
          Customer {contractInfo.customerName}
          {contractInfo.endCustomer
            ? ` (End Customer: ${contractInfo.endCustomer})`
            : ""}
          . Tarif (Rp) otomatis mengunci dari database kontrak sesuai satuan
          tagihan yang dipilih di bawah.
        </span>
      </div>
    </div>
    <span className="font-mono font-bold text-blue-800 bg-white px-2 py-0.5 rounded border border-blue-300 text-xs">
      Contract Mode
    </span>
  </div>
);
