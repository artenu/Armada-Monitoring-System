import { FileText, CheckCircle2, ShieldCheck } from "lucide-react";
import { OperationalSectionCard } from "@/features/operational/components/atoms/OperationalSectionCard";
import { RkbmFinanceTriggerBlock } from "@/features/operational/components/molecules/finance-trigger/RkbmFinanceTriggerBlock";
import { FenderMooringFinanceTriggerBlock } from "@/features/operational/components/molecules/finance-trigger/FenderMooringFinanceTriggerBlock";
import { PbmFinanceTriggerBlock } from "@/features/operational/components/molecules/finance-trigger/PbmFinanceTriggerBlock";
import { ActualCompleteDateField } from "@/features/operational/components/molecules/finance-trigger/ActualCompleteDateField";
import { CustomsFinanceTriggerBlock } from "@/features/operational/components/molecules/finance-trigger/CustomsFinanceTriggerBlock";
import {
  isPbmService,
  isRkbmService,
  isCustomsService,
  isFenderMooringService,
} from "@/data/service-constants";
import { PBM_REQUIRED_DOC_NAMES } from "@/features/operational/utils/operational-utils";
import type { OperationalFinanceTriggerSectionProps } from "@/types/Operational/operationalTypes";

export const OperationalFinanceTriggerSection = ({
  order,
  sectionNumber = 4,
  rkbmMuatFile,
  setRkbmMuatFile,
  rkbmBongkarFile,
  setRkbmBongkarFile,
  sofFile,
  setSofFile,
  fenderFile,
  setFenderFile,
  setStaleweightFile,
  finalDsrFile,
  setFinalDsrFile,
  noDamageFile,
  setNoDamageFile,
  pebFile,
  setPebFile,
  npeFile,
  setNpeFile,
  cooFile,
  setCooFile,
  mooringReportFile,
  setMooringReportFile,
  mooringJobOrderFile,
  setMooringJobOrderFile,
  staleweightFile,
  actualCompleteDate,
}: OperationalFinanceTriggerSectionProps) => {
  const dateField = <ActualCompleteDateField {...actualCompleteDate} />;
  const isRkbm = isRkbmService(order.service);
  const isPbm = isPbmService(order.service);
  const isCustoms = isCustomsService(order.service);
  const isFenderMooring = isFenderMooringService(order.service);

  const explanationText = isRkbm
    ? "Unggah SK RKBM resmi dari KSOP, lalu isi Tanggal Selesai Aktual. Order diteruskan ke Finance setelah tombol Selesai ditekan."
    : isFenderMooring
      ? "Unggah minimal satu form Fender / Mooring, lalu isi Tanggal Selesai Aktual. Order diteruskan ke Finance setelah tombol Selesai ditekan."
      : isPbm
        ? `Layanan Jasa PBM mensyaratkan ${PBM_REQUIRED_DOC_NAMES.length} dokumen pendukung lengkap (${PBM_REQUIRED_DOC_NAMES.join(", ")}) sebelum Tanggal Selesai Aktual bisa diisi. Order diteruskan ke Finance setelah tombol Selesai ditekan.`
        : `Pengurusan Kepabeanan memerlukan dokumen PEB${
            order.includeCoo ? ", NPE, dan COO" : " dan NPE"
          } yang sudah terbit sebelum Tanggal Selesai Aktual bisa diisi. Order diteruskan ke Finance setelah tombol Selesai ditekan.`;

  return (
    <OperationalSectionCard
      title={`${sectionNumber}. Dokumen Kesiapan Penagihan (Finance Trigger)`}
      icon={ShieldCheck}
      tone="emerald"
      headerRight={
        <span className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          Syarat Siap Ditagihkan
        </span>
      }>
      <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200/80 text-xs text-emerald-950 flex items-start gap-2.5">
        <FileText className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">{explanationText}</p>
      </div>

      {isRkbm && (
        <RkbmFinanceTriggerBlock
          order={order}
          rkbmMuatFile={rkbmMuatFile}
          setRkbmMuatFile={setRkbmMuatFile}
          rkbmBongkarFile={rkbmBongkarFile}
          setRkbmBongkarFile={setRkbmBongkarFile}
          dateField={dateField}
        />
      )}

      {isFenderMooring && (
        <FenderMooringFinanceTriggerBlock
          order={order}
          fenderFile={fenderFile}
          setFenderFile={setFenderFile}
          mooringReportFile={mooringReportFile}
          setMooringReportFile={setMooringReportFile}
          mooringJobOrderFile={mooringJobOrderFile}
          setMooringJobOrderFile={setMooringJobOrderFile}
          dateField={dateField}
        />
      )}

      {isPbm && (
        <PbmFinanceTriggerBlock
          order={order}
          sofFile={sofFile}
          setSofFile={setSofFile}
          staleweightFile={staleweightFile}
          setStaleweightFile={setStaleweightFile}
          finalDsrFile={finalDsrFile}
          setFinalDsrFile={setFinalDsrFile}
          noDamageFile={noDamageFile}
          setNoDamageFile={setNoDamageFile}
          dateField={dateField}
        />
      )}

      {isCustoms && (
        <CustomsFinanceTriggerBlock
          order={order}
          pebFile={pebFile}
          setPebFile={setPebFile}
          npeFile={npeFile}
          setNpeFile={setNpeFile}
          cooFile={cooFile}
          setCooFile={setCooFile}
          dateField={dateField}
        />
      )}
    </OperationalSectionCard>
  );
};
