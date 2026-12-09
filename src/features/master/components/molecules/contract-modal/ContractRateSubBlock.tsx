import { CurrencyRateInput } from "@/features/master/components/atoms/CurrencyRateInput";
import { RateCurrencyConverterBox } from "@/features/master/components/atoms/RateCurrencyConverterBox";
import type { ContractRateSubBlockProps } from "@/types/master/master-data";

const SUB_BLOCK_TONES = {
  amber: {
    container:
      "p-2 bg-amber-50/40 border border-amber-200/80 rounded-lg space-y-1.5",
    title: "text-[11px] font-semibold text-amber-950 block",
  },
  indigo: {
    container:
      "p-2 bg-indigo-50/40 border border-indigo-200/80 rounded-lg space-y-1.5",
    title: "text-[11px] font-semibold text-indigo-950 block",
  },
};

export const ContractRateSubBlock = ({
  title,
  tone,
  currency,
  exchangeRate,
  onExchangeRateChange,
  onRefreshLiveRate,
  isLoadingLiveRate,
  liveRateInfo,
  locRate,
  fields,
  onUpdateLoc,
}: ContractRateSubBlockProps) => {
  const toneStyles = tone ? SUB_BLOCK_TONES[tone] : null;

  const gridContent = (
    <>
      <div
        className={`grid grid-cols-1 sm:grid-cols-3 ${
          tone ? "gap-2" : "gap-2.5"
        }`}
      >
        {fields.map((def) => (
          <CurrencyRateInput
            key={def.field}
            label={def.label}
            currency={currency}
            placeholderIdr={def.placeholderIdr}
            placeholderUsd={def.placeholderUsd}
            value={locRate[def.field]}
            onChange={(val) => onUpdateLoc({ [def.field]: val })}
          />
        ))}
      </div>
      <RateCurrencyConverterBox
        currency={currency}
        exchangeRate={exchangeRate}
        onExchangeRateChange={onExchangeRateChange}
        onRefreshLiveRate={onRefreshLiveRate}
        isLoadingLiveRate={isLoadingLiveRate}
        liveRateInfo={liveRateInfo}
        entries={fields.map((def) => ({
          label: def.converterLabel,
          value: locRate[def.field],
        }))}
      />
    </>
  );

  if (!toneStyles) {
    return <div>{gridContent}</div>;
  }

  return (
    <div className={toneStyles.container}>
      {title && <span className={toneStyles.title}>{title}</span>}
      {gridContent}
    </div>
  );
};
