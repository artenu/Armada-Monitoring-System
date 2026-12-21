import type { ProcessInvoiceSummaryBannerProps } from "@/types/finance/financeTypes";
import { isPbmService } from "@/data/service-constants";

export const ProcessInvoiceSummaryBanner = ({
  order,
  tonase,
  contract,
  customerInfo,
  invoiceNo,
  invoiceDate,
  dueDate,
  invoiceTerms,
}: ProcessInvoiceSummaryBannerProps) => (
  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      <div>
        <span className="text-slate-400 block text-[10.5px]">
          Customer (Tagihan):
        </span>
        <span className="font-bold text-slate-800">
          {customerInfo?.namaLengkap || order.customer}
        </span>
        {customerInfo?.alamat && (
          <span className="text-[10.5px] text-slate-500 block mt-0.5 line-clamp-2">
            {customerInfo.alamat}
          </span>
        )}
        <span className="text-[10px] text-emerald-600 block font-semibold mt-0.5">
          ✓{" "}
          {order.contractNo || contract?.contractNo
            ? `Kontrak: ${order.contractNo || contract?.contractNo}`
            : contract?.service || order.service || "Kontrak Aktif"}
        </span>
      </div>

      <div>
        <span className="text-slate-400 block text-[10.5px]">
          Realisasi DSR:
        </span>
        <span className="font-bold text-emerald-700 font-mono">
          {tonase.toLocaleString("id-ID")} MT
        </span>
      </div>

      <div>
        <span className="text-slate-400 block text-[10.5px]">
          Lokasi / Pelabuhan:
        </span>
        <span className="font-semibold text-slate-800">
          {order.pol || "Muara Berau"}
          {!isPbmService(order.service) && order.polJettyType
            ? ` (${order.polJettyType})`
            : ""}
        </span>
      </div>
    </div>

    <div className="pt-2.5 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
      <div>
        <span className="text-slate-400 block text-[10px]">
          No. Invoice:
        </span>
        <span
          className={`font-mono font-bold ${
            invoiceNo.trim() ? "text-slate-800" : "text-slate-400 italic font-sans font-medium"
          }`}>
          {invoiceNo.trim() || "(Belum diisi)"}
        </span>
      </div>
      <div>
        <span className="text-slate-400 block text-[10px]">Tanggal Terbit:</span>
        <span className="font-medium text-slate-700">{invoiceDate}</span>
      </div>
      <div>
        <span className="text-slate-400 block text-[10px]">Jatuh Tempo:</span>
        <span className="font-medium text-slate-700">{dueDate}</span>
      </div>
      <div>
        <span className="text-slate-400 block text-[10px]">Terms:</span>
        <span className="font-semibold text-slate-700">{invoiceTerms}</span>
      </div>
    </div>
  </div>
);
