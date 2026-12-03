import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui";
import {
  formatContractMoney,
  formatPbmContractRateSummary,
} from "@/features/jobs/utils/create-order-modal-utils";
import type { OrderClientContractBannerProps } from "@/types/jobs/jobTypes";

export const OrderClientContractBanner = ({
  contractInfo,
  selectedService,
  activityType,
  tonnage,
  isPbm,
  isCustoms,
  isRkbm,
  isFenderMooring,
}: OrderClientContractBannerProps) => (
  <div className="mx-4 mb-4 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
    <div className="flex items-center gap-2">
      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
      <div className="space-y-0.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <strong>Kontrak Terdaftar:</strong> {contractInfo.customerName}
          {contractInfo.endCustomer && (
            <Badge variant="neutral" size="sm">
              End Customer: {contractInfo.endCustomer}
            </Badge>
          )}
          {contractInfo.contractNo && (
            <Badge variant="success" size="sm" className="font-mono">
              No: {contractInfo.contractNo}
            </Badge>
          )}
          <span className="text-emerald-700 font-semibold">
            [{contractInfo.service || selectedService} •{" "}
            {contractInfo.location || "Muara Berau"}]
          </span>
        </div>
        <div className="text-[11px] text-emerald-800">
          Masa Berlaku:{" "}
          <span className="font-medium">
            {contractInfo.startDate || "Awal"} s/d{" "}
            {contractInfo.isPermanent
              ? "Selamanya"
              : contractInfo.endDate || "Selesai"}
          </span>
          {isPbm && (
            <span>
              {" "}
              • Tarif PBM:{" "}
              <strong>
                {formatPbmContractRateSummary(
                  contractInfo,
                  activityType,
                  tonnage,
                )}
              </strong>
            </span>
          )}
          {isCustoms && (
            <span>
              {" "}
              • Tarif Kepabeanan:{" "}
              <strong>
                {formatContractMoney(
                  contractInfo.kepabeananFee,
                  contractInfo.currency,
                )}
              </strong>
              {contractInfo.cooFee ? (
                <span>
                  {" "}
                  • COO:{" "}
                  <strong>
                    {formatContractMoney(
                      contractInfo.cooFee,
                      contractInfo.currency,
                    )}
                  </strong>
                </span>
              ) : null}
            </span>
          )}
          {isRkbm && (
            <span>
              {" "}
              • Bongkar:{" "}
              <strong>
                {formatContractMoney(
                  contractInfo.rkbmBongkarFee,
                  contractInfo.currency,
                )}
              </strong>{" "}
              • Muat:{" "}
              <strong>
                {formatContractMoney(
                  contractInfo.rkbmMuatPublicFee ?? 350000,
                  contractInfo.currency,
                )}
              </strong>
            </span>
          )}
          {isFenderMooring && (
            <span>
              {" "}
              • Fender:{" "}
              <strong>
                {formatContractMoney(contractInfo.fenderFee)}
              </strong>{" "}
              • Mooring:{" "}
              <strong>{formatContractMoney(contractInfo.mooringFee)}</strong>
            </span>
          )}
        </div>
      </div>
    </div>
    <Badge variant="success" size="sm" className="font-mono">
      {contractInfo.location || "Muara Berau"}
    </Badge>
  </div>
);
