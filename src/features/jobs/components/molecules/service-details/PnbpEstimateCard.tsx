import { Link } from "react-router-dom";
import { AlertTriangle, ExternalLink, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui";
import { useAuthStore } from "@/stores/auth-store";
import type { PnbpQuoteResponse } from "@/types/finance/financeTypes";

interface PnbpEstimateCardProps {
  quote: PnbpQuoteResponse | null;
  isLoading?: boolean;
  isError?: boolean;
  activityType?: string;
}

/**
 * Kartu Estimasi Reimbursement PNBP untuk PBM dan RKBM berdasarkan endpoint /billing/pnbp/quote.
 */
export const PnbpEstimateCard = ({
  quote,
  isLoading = false,
  isError = false,
  activityType,
}: PnbpEstimateCardProps) => {
  const userRole = useAuthStore((s) => s.user?.role);
  const canManageMasterPnbp = userRole === "admin" || userRole === "direktur";

  if (isLoading && !quote) {
    return (
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-2 text-xs text-slate-500">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400 shrink-0" />
        <span>Menghitung estimasi PNBP dari Master Data...</span>
      </div>
    );
  }

  if (isError && !quote) {
    return (
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-500">
        Estimasi PNBP otomatis belum tersedia dari server.
      </div>
    );
  }

  if (!quote || !quote.applicable) {
    return null;
  }

  return (
    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
        <span className="font-bold text-slate-700 flex items-center gap-1.5">
          <span>Estimasi Reimbursement PNBP (Kas Negara):</span>
          {isLoading && (
            <Loader2 className="w-3 h-3 animate-spin text-slate-400" />
          )}
        </span>
        {quote.free ? (
          <Badge variant="success" size="sm">
            GRATIS ({quote.freeReason || "Jetty Private / BUP"})
          </Badge>
        ) : !quote.hasMasterRate ? (
          <Badge variant="warning" size="sm">
            Tarif PNBP Belum Terdaftar
          </Badge>
        ) : (
          <Badge variant="warning" size="sm">
            Tarif Master: {quote.portName || "-"}
            {activityType ? `, ${activityType}` : ""}
          </Badge>
        )}
      </div>

      {quote.free ? (
        <p className="text-[11px] text-emerald-700 italic">
          PNBP dibebaskan ({quote.freeReason || "Jetty Private / BUP"} — Rp 0).
        </p>
      ) : !quote.hasMasterRate ? (
        <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-[11px] font-medium flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-start gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Tarif PNBP lokasi <strong>{quote.portName || "-"}</strong> belum
              terdaftar di Master Data (PNBP = Rp 0).
            </span>
          </div>
          {canManageMasterPnbp && (
            <Link
              to="/master-data/pnbp"
              className="inline-flex items-center gap-1 font-bold text-amber-900 underline hover:text-amber-950 shrink-0"
            >
              <span>Kelola Master PNBP</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-1">
          {quote.lines.map((line) => (
            <div key={line.key} className="flex justify-between text-slate-600">
              <span>
                {line.label} (
                {line.rateLabel ??
                  `@ Rp ${(line.ratePerTon || 0).toLocaleString("id-ID")}/MT`}
                ):
              </span>
              <span className="font-mono font-medium">
                Rp {(line.amount || 0).toLocaleString("id-ID")}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-between items-center pt-1.5 border-t border-slate-200 font-bold text-slate-900">
        <span>Total Reimbursement PNBP:</span>
        <span className="font-mono text-emerald-700">
          Rp {(quote.total || 0).toLocaleString("id-ID")}
        </span>
      </div>
    </div>
  );
};
