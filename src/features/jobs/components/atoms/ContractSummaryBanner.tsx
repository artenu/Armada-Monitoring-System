import { FileCheck2, ShieldAlert } from "lucide-react";
import { CONTRACT_BANNER_TONE_CLASSES } from "@/features/jobs/constants/order-form-constants";
import type { ContractSummaryBannerProps } from "@/types/jobs/jobTypes";

export const ContractSummaryBanner = ({
  tone,
  contractInfo,
  summaryText,
  missingMessage,
}: ContractSummaryBannerProps) => {
  const styles = CONTRACT_BANNER_TONE_CLASSES[tone];

  return (
    <div className={`p-3 border rounded-xl text-xs ${styles.box}`}>
      {contractInfo ? (
        <div className="space-y-1">
          <span className={`font-bold flex items-center gap-1.5 ${styles.title}`}>
            <FileCheck2 className={`w-3.5 h-3.5 ${styles.icon}`} />
            Acuan Kontrak: {contractInfo.contractNo || "KONTRAK AKTIF"} (
            {contractInfo.customerName})
          </span>
          {summaryText && (
            <p className={`text-[11px] ${styles.body}`}>{summaryText}</p>
          )}
        </div>
      ) : (
        <div className={`flex items-start gap-2 ${styles.missingBox}`}>
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            {missingMessage} Pilih <strong>Spot Rate</strong> untuk mengisi
            tarif khusus pada order ini, atau daftarkan kontrak di menu Master
            Data.
          </span>
        </div>
      )}
    </div>
  );
};
