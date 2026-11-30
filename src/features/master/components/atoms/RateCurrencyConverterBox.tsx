import { ArrowLeftRight, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui";
import { NumberInput } from "@/components/forms";
import { DEFAULT_USD_IDR_RATE } from "@/lib/exchange-rate";
import { formatRupiah } from "@/utils/formatters";
import { formatContractAmount } from "@/features/master/utils/master-contract-utils";
import type { RateCurrencyConverterBoxProps } from "@/types/master/master-data";

export const RateCurrencyConverterBox = ({
  currency,
  exchangeRate,
  onExchangeRateChange,
  onRefreshLiveRate,
  isLoadingLiveRate,
  liveRateInfo,
  entries,
}: RateCurrencyConverterBoxProps) => {
  if (!currency) {
    return null;
  }

  const effectiveKurs = exchangeRate > 0 ? exchangeRate : DEFAULT_USD_IDR_RATE;
  const filledEntries = entries.filter(
    (entry) => entry.value !== undefined && !Number.isNaN(entry.value),
  );
  const isUsd = currency === "USD";

  return (
    <div
      className={`mt-2 p-2.5 rounded-lg border text-[11px] space-y-2 ${
        isUsd
          ? "bg-blue-50/70 border-blue-200 text-blue-950"
          : "bg-slate-50 border-slate-200 text-slate-800"
      }`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-bold flex items-center gap-1.5">
            <ArrowLeftRight
              className={`w-3.5 h-3.5 ${
                isUsd ? "text-blue-600" : "text-emerald-600"
              }`}
            />
            {isUsd
              ? "Konverter Otomatis ke Rupiah (USD → IDR)"
              : "Konverter Otomatis ke Dollar (IDR → USD)"}
          </span>
          {liveRateInfo && (
            <span className="text-[10px] text-slate-500 block mt-0.5">
              {isLoadingLiveRate
                ? "Mengambil kurs USD real-time..."
                : liveRateInfo.isLive
                  ? `Kurs live · ${liveRateInfo.source} (Rp ${liveRateInfo.rate.toLocaleString("id-ID")})`
                  : `${liveRateInfo.source} (gunakan input manual)`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[10.5px] text-slate-500 font-medium">
            Kurs 1 USD:
          </span>
          <div className="w-28">
            <NumberInput
              prefix="Rp"
              placeholder="16.000"
              value={exchangeRate}
              onChange={onExchangeRateChange}
              className="py-1 text-[11px]"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefreshLiveRate}
            disabled={isLoadingLiveRate}
            title="Sinkronkan kurs USD -> IDR real-time saat ini"
            className="px-2 py-1 text-[10.5px]">
            <RefreshCw
              className={`w-3 h-3 ${
                isLoadingLiveRate
                  ? "animate-spin text-blue-600"
                  : "text-slate-600"
              }`}
            />
            <span>Live</span>
          </Button>
        </div>
      </div>

      {filledEntries.length === 0 ? (
        <span className="text-[10.5px] text-slate-500 italic block">
          {isUsd
            ? "Isi nominal tarif USD di atas untuk melihat hasil konversi ke Rupiah."
            : "Isi nominal tarif Rupiah di atas untuk melihat hasil konversi ke Dollar (USD)."}
        </span>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {filledEntries.map((entry) => {
            const val = entry.value || 0;
            const convertedText = isUsd
              ? formatRupiah(Math.round(val * effectiveKurs))
              : formatContractAmount(
                  Number((val / effectiveKurs).toFixed(4)),
                  "USD",
                );
            const sourceText = isUsd
              ? formatContractAmount(val, "USD")
              : formatRupiah(val);
            return (
              <div
                key={entry.label}
                className="px-2.5 py-1.5 rounded-md bg-white border border-slate-200/80 flex flex-col">
                <span className="text-[10px] text-slate-500 font-medium">
                  {entry.label} ({sourceText})
                </span>
                <span
                  className={`font-mono font-bold text-xs ${
                    isUsd ? "text-blue-700" : "text-emerald-700"
                  }`}>
                  ≈ {convertedText}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
