import { Badge } from "@/components/ui";
import { Radio } from "@/components/forms";
import type { JettyTypeFieldProps } from "@/types/jobs/jobTypes";

export const JettyTypeField = ({
  register,
  selectedPolJettyType,
  autoPrivateJettyMatch,
  label = "Tipe Jetty Muat (POL)",
  disabled = false,
  colorScheme,
  privateDesc,
  publicDesc,
  publicDescClass,
}: JettyTypeFieldProps) => {
  const isAmber = colorScheme === "amber";
  const borderClass = isAmber ? "border-amber-200" : "border-emerald-200";
  const labelClass = isAmber ? "text-amber-950" : "text-emerald-950";

  return (
    <div className={`space-y-2 pt-2 border-t ${borderClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className={`block text-xs font-semibold ${labelClass}`}>
          {label} <span className="text-red-500">*</span>
        </label>
        {autoPrivateJettyMatch.isAutoPrivate && (
          <Badge variant="success" size="sm">
            Auto-Private ({autoPrivateJettyMatch.entityLabel} •{" "}
            {autoPrivateJettyMatch.jettyLabel})
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <Radio
          card
          value="Private"
          checked={
            autoPrivateJettyMatch.isAutoPrivate ||
            selectedPolJettyType === "Private"
          }
          disabled={disabled}
          colorScheme={colorScheme}
          label="Jetty Private (Milik Sendiri)"
          description={privateDesc}
          descriptionClassName="text-emerald-700 font-semibold"
          {...register("polJettyType")}
        />
        <Radio
          card
          value="Public"
          checked={
            !autoPrivateJettyMatch.isAutoPrivate &&
            selectedPolJettyType === "Public"
          }
          disabled={disabled || autoPrivateJettyMatch.isAutoPrivate}
          colorScheme={colorScheme}
          label="Jetty Public (Umum)"
          description={
            autoPrivateJettyMatch.isAutoPrivate
              ? `Dinonaktifkan otomatis (End Customer ${autoPrivateJettyMatch.entityLabel} di ${autoPrivateJettyMatch.jettyLabel})`
              : publicDesc
          }
          descriptionClassName={publicDescClass}
          {...register("polJettyType")}
        />
      </div>

      {autoPrivateJettyMatch.isAutoPrivate && (
        <p className="text-[11px] text-emerald-700 font-medium">
          Opsi Jetty Private terpilih otomatis &amp; PNBP Gratis (Rp 0) karena
          End Customer <strong>{autoPrivateJettyMatch.entityLabel}</strong>{" "}
          beroperasi di <strong>{autoPrivateJettyMatch.jettyLabel}</strong>.
        </p>
      )}
    </div>
  );
};
