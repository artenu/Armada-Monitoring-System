import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui";
import { Input } from "@/components/forms";
import {
  COO_RATE_FIELDS,
  KEPABEANAN_RATE_FIELDS,
  PBM_RATE_FIELDS,
  RKBM_BONGKAR_RATE_FIELDS,
  RKBM_MUAT_RATE_FIELDS,
} from "@/features/master/constants/master-constants";
import { ContractRateSubBlock } from "./ContractRateSubBlock";
import type { ContractLocationRateCardProps } from "@/types/master/master-data";

export const ContractLocationRateCard = ({
  index,
  totalLocations,
  locRate,
  serviceFlags,
  selectedCurrency,
  exchangeRate,
  onExchangeRateChange,
  onRefreshLiveRate,
  isLoadingLiveRate,
  liveRateInfo,
  onUpdateLoc,
  onRemoveLoc,
}: ContractLocationRateCardProps) => {
  const sharedSubBlockProps = {
    currency: selectedCurrency,
    exchangeRate,
    onExchangeRateChange,
    onRefreshLiveRate,
    isLoadingLiveRate,
    liveRateInfo,
    locRate,
    onUpdateLoc,
  };

  return (
    <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2.5">
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-bold text-slate-500 shrink-0">
          Lokasi #{index + 1}
        </span>
        <div className="flex-1">
          <Input
            type="text"
            required
            list="contract-location-options"
            placeholder="Pilih atau ketik lokasi (cth: Muara Berau, Jambi, Semua Lokasi)"
            value={locRate.location}
            onChange={(e) => onUpdateLoc({ location: e.target.value })}
            className="py-1.5 font-semibold"
          />
        </div>
        {totalLocations > 1 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={Trash2}
            onClick={onRemoveLoc}
            title="Hapus lokasi"
            className="p-1.5 text-slate-400 hover:text-red-600"
          />
        )}
      </div>

      {serviceFlags.isPbm && (
        <ContractRateSubBlock
          {...sharedSubBlockProps}
          fields={PBM_RATE_FIELDS}
        />
      )}

      {serviceFlags.isRkbm && (
        <div className="space-y-2.5">
          <ContractRateSubBlock
            {...sharedSubBlockProps}
            tone="amber"
            title="Tarif RKBM Bongkar"
            fields={RKBM_BONGKAR_RATE_FIELDS}
          />
          <ContractRateSubBlock
            {...sharedSubBlockProps}
            tone="amber"
            title="Tarif RKBM Muat"
            fields={RKBM_MUAT_RATE_FIELDS}
          />
        </div>
      )}

      {serviceFlags.isCustoms && (
        <div className="space-y-2.5">
          <ContractRateSubBlock
            {...sharedSubBlockProps}
            tone="indigo"
            title="Tarif Pengawasan Kepabeanan"
            fields={KEPABEANAN_RATE_FIELDS}
          />
          <ContractRateSubBlock
            {...sharedSubBlockProps}
            tone="indigo"
            title="Tarif Penerbitan COO"
            fields={COO_RATE_FIELDS}
          />
        </div>
      )}
    </div>
  );
};
