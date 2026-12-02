import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui";
import { Checkbox, Input, NumberInput } from "@/components/forms";
import {
  COO_RATE_FIELDS,
  KEPABEANAN_RATE_FIELDS,
  PBM_RATE_FIELDS,
  RKBM_BONGKAR_RATE_FIELDS,
  RKBM_MUAT_RATE_FIELDS,
} from "@/features/master/constants/master-constants";
import { CurrencyRateInput } from "@/features/master/components/atoms/CurrencyRateInput";
import { ContractRateSubBlock } from "./ContractRateSubBlock";
import type { ContractLocationRateCardProps } from "@/types/master/master-data";
import type { PbmCargoTieredRate } from "@/types/finance/financeTypes";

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

  const activeTiered = locRate.pbmCargoTiered;
  const updateTiered = (patch: Partial<PbmCargoTieredRate>) => {
    if (!activeTiered) {
      return;
    }
    onUpdateLoc({
      pbmCargoTiered: {
        ...activeTiered,
        ...patch,
      },
    });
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
        <div className="space-y-3">
          <Checkbox
            card
            colorScheme="emerald"
            checked={Boolean(locRate.pbmCargoTiered?.enabled)}
            onChange={(e) => {
              const enabled = e.target.checked;
              const prevTier = locRate.pbmCargoTiered;
              onUpdateLoc({
                pbmCargoTiered: enabled
                  ? {
                      enabled: true,
                      thresholdTon: prevTier?.thresholdTon || 30000,
                      intlAboveOrEqualUsdPerTon:
                        prevTier?.intlAboveOrEqualUsdPerTon ?? 0.75,
                      intlBelowUsdPerTon: prevTier?.intlBelowUsdPerTon ?? 0.83,
                      domestikAboveOrEqualIdrPerTon:
                        prevTier?.domestikAboveOrEqualIdrPerTon ?? 10772,
                      domestikBelowIdrPerTon:
                        prevTier?.domestikBelowIdrPerTon ?? 11900,
                    }
                  : {
                      ...(prevTier || { thresholdTon: 30000 }),
                      enabled: false,
                    },
              });
            }}
            label={
              <span className="text-xs font-bold text-emerald-950">
                Tarif Bertingkat Geared (Berdasarkan Tonase Cargo &amp;
                Internasional / Domestik)
              </span>
            }
            description="Cocok untuk kontrak seperti BUP PTB: tarif otomatis mengikuti volume kargo (< atau >= batas tonase) dan jenis kegiatan (Ekspor USD vs Domestik IDR)."
          />

          {activeTiered?.enabled ? (
            <div className="p-3 bg-emerald-50/50 border border-emerald-200 rounded-xl space-y-3">
              <div className="max-w-xs">
                <NumberInput
                  label="Batas Volume Cargo (MT)"
                  placeholder="30.000"
                  value={activeTiered.thresholdTon}
                  onChange={(val) =>
                    updateTiered({ thresholdTon: val ?? 30000 })
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-2.5 bg-blue-50/70 border border-blue-200 rounded-lg space-y-2">
                  <span className="text-[11px] font-bold text-blue-950 block">
                    Internasional (Ekspor / Impor — USD/MT)
                  </span>
                  <CurrencyRateInput
                    label={`Cargo >= ${(activeTiered.thresholdTon || 30000).toLocaleString("id-ID")} MT`}
                    currency="USD"
                    placeholderIdr="0"
                    placeholderUsd="0.75"
                    value={activeTiered.intlAboveOrEqualUsdPerTon}
                    onChange={(val) =>
                      updateTiered({ intlAboveOrEqualUsdPerTon: val })
                    }
                  />
                  <CurrencyRateInput
                    label={`Cargo < ${(activeTiered.thresholdTon || 30000).toLocaleString("id-ID")} MT`}
                    currency="USD"
                    placeholderIdr="0"
                    placeholderUsd="0.83"
                    value={activeTiered.intlBelowUsdPerTon}
                    onChange={(val) =>
                      updateTiered({ intlBelowUsdPerTon: val })
                    }
                  />
                </div>

                <div className="p-2.5 bg-white border border-emerald-200 rounded-lg space-y-2">
                  <span className="text-[11px] font-bold text-emerald-950 block">
                    Domestik / Nasional (Rupiah — Rp/MT)
                  </span>
                  <CurrencyRateInput
                    label={`Cargo >= ${(activeTiered.thresholdTon || 30000).toLocaleString("id-ID")} MT`}
                    currency="IDR"
                    placeholderIdr="10.772"
                    placeholderUsd="0"
                    value={activeTiered.domestikAboveOrEqualIdrPerTon}
                    onChange={(val) =>
                      updateTiered({ domestikAboveOrEqualIdrPerTon: val })
                    }
                  />
                  <CurrencyRateInput
                    label={`Cargo < ${(activeTiered.thresholdTon || 30000).toLocaleString("id-ID")} MT`}
                    currency="IDR"
                    placeholderIdr="11.900"
                    placeholderUsd="0"
                    value={activeTiered.domestikBelowIdrPerTon}
                    onChange={(val) =>
                      updateTiered({ domestikBelowIdrPerTon: val })
                    }
                  />
                </div>
              </div>
            </div>
          ) : (
            <ContractRateSubBlock
              {...sharedSubBlockProps}
              fields={PBM_RATE_FIELDS}
            />
          )}
        </div>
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
