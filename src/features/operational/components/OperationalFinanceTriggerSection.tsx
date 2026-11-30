import { FileText, CheckCircle2, ShieldCheck } from "lucide-react";
import { FileUpload } from "@/components/forms";
import type { OrderItem } from "@/types";
import {
  isPbmService,
  isRkbmService,
  isCustomsService,
  isFenderMooringService,
} from "@/data/service-constants";

export interface OperationalFinanceTriggerSectionProps {
  order: OrderItem;
  // Berkas RKBM
  rkbmMuatFile: File | null;
  setRkbmMuatFile: (f: File | null) => void;
  rkbmBongkarFile: File | null;
  setRkbmBongkarFile: (f: File | null) => void;
  // Berkas PBM (5 Dokumen Wajib)
  sofFile: File | null;
  setSofFile: (f: File | null) => void;
  staleweightFile: File | null;
  setStaleweightFile: (f: File | null) => void;
  finalDsrFile: File | null;
  setFinalDsrFile: (f: File | null) => void;
  noDamageFile: File | null;
  setNoDamageFile: (f: File | null) => void;
  // Berkas Kepabeanan & COO
  pebFile: File | null;
  setPebFile: (f: File | null) => void;
  cooFile: File | null;
  setCooFile: (f: File | null) => void;
  fenderFile: File | null;
  setFenderFile: (f: File | null) => void;
  mooringReportFile: File | null;
  setMooringReportFile: (f: File | null) => void;
  mooringJobOrderFile: File | null;
  setMooringJobOrderFile: (f: File | null) => void;
}

export const OperationalFinanceTriggerSection = ({
  order,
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
  cooFile,
  setCooFile,
  mooringReportFile,
  setMooringReportFile,
  mooringJobOrderFile,
  setMooringJobOrderFile,
  staleweightFile,
}: OperationalFinanceTriggerSectionProps) => {
  const isRkbm = isRkbmService(order.service);
  const isPbm = isPbmService(order.service);
  const isCustoms = isCustomsService(order.service);
  const isFenderMooring = isFenderMooringService(order.service);

  const renderFileInput = (
    label: string,
    file: File | null,
    setFile: (f: File | null) => void,
    existingDocName?: string,
    required = true,
    existingDocUrl?: string,
  ) => (
    <FileUpload
      label={label}
      required={required}
      file={file}
      existingFileName={existingDocName}
      existingFileUrl={existingDocUrl}
      placeholder="Unggah dokumen PDF..."
      showClear={Boolean(file || existingDocName)}
      onFileChange={setFile}
    />
  );

  return (
    <div className="border border-emerald-200 rounded-xl overflow-hidden bg-white shadow-2xs">
      <div className="border-l-4 border-emerald-600 px-4 py-2.5 bg-emerald-50/70 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            4. Dokumen Kesiapan Penagihan (Finance Trigger)
          </h4>
        </div>
        <span className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          Auto-Trigger Siap Ditagihkan
        </span>
      </div>

      <div className="p-4 space-y-4 border-t border-emerald-100">
        {/* Banner Penjelasan Trigger Finance */}
        <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200/80 text-xs text-emerald-950 flex items-start gap-2.5">
          <FileText className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {isRkbm &&
              "Begitu berkas SK RKBM Muat dan/atau Bongkar resmi dari KSOP diunggah di bawah ini, status order otomatis berubah menjadi 'Siap Ditagihkan' dan diteruskan ke antrean Finance."}
            {isFenderMooring &&
              "Begitu berkas BAST Penggunaan Fender dan/atau Mooring diunggah di bawah ini, status order otomatis berubah menjadi 'Siap Ditagihkan' dan diteruskan ke antrean Finance."}
            {isPbm &&
              "Layanan Jasa PBM mensyaratkan 5 dokumen pendukung lengkap (SOF, Fender, Staleweight, Final DSR, No Damage) agar order otomatis berstatus 'Siap Ditagihkan'."}
            {isCustoms &&
              `Pengurusan Kepabeanan memerlukan dokumen PEB${order.includeCoo ? " dan COO" : ""} yang sah untuk menerbitkan status 'Siap Ditagihkan'.`}
          </p>
        </div>

        {/* 1. LAYANAN RKBM: Tampilkan Input Berkas Sesuai Pilihan Sales Order (MOM 23 Nov 2026) */}
        {isRkbm && (
          <div className="space-y-3">
            {/* Banner Indikator Jenis RKBM dari Sales Order */}
            {(() => {
              const rkbmType = order.rkbmType || "Muat / Bongkar";
              const isSingleUnified = rkbmType === "Muat / Bongkar";
              const showMuatDoc =
                isSingleUnified ||
                rkbmType === "Muat" ||
                rkbmType === "Muat & Bongkar";
              const showBongkarDoc =
                rkbmType === "Bongkar" || rkbmType === "Muat & Bongkar";

              return (
                <>
                  <div className="flex items-center justify-between p-2.5 bg-amber-50/80 border border-amber-200 rounded-lg text-xs">
                    <span className="text-amber-900 font-medium">
                      Jenis RKBM (Ditetapkan Sales):{" "}
                      <strong className="text-slate-900">
                        {rkbmType === "Muat & Bongkar"
                          ? "RKBM Muat & Bongkar (Wajib 2 Dokumen)"
                          : rkbmType === "Muat / Bongkar"
                            ? "RKBM Muat / Bongkar (Wajib 1 Dokumen)"
                            : rkbmType === "Bongkar"
                              ? "RKBM Bongkar Saja (Wajib 1 Dokumen)"
                              : "RKBM Muat Saja (Wajib 1 Dokumen)"}
                      </strong>
                    </span>
                    <span className="text-[10.5px] px-2 py-0.5 rounded font-bold font-mono bg-white text-slate-700 border border-slate-200">
                      {rkbmType}
                    </span>
                  </div>

                  {/* Form Upload Sesuai Penentuan Sales */}
                  <div
                    className={`grid gap-3.5 ${
                      showMuatDoc && showBongkarDoc
                        ? "grid-cols-1 sm:grid-cols-2"
                        : "grid-cols-1 max-w-md"
                    }`}>
                    {showMuatDoc &&
                      renderFileInput(
                        isSingleUnified
                          ? "Dokumen SK RKBM Muat / Bongkar (KSOP)"
                          : "Dokumen SK RKBM Muat (KSOP)",
                        rkbmMuatFile,
                        setRkbmMuatFile,
                        order.rkbmMuatDocName ||
                          order.rkbmDocName ||
                          (isSingleUnified ? order.rkbmBongkarDocName : undefined),
                        true,
                        order.rkbmMuatDocUrl ||
                          order.rkbmDocUrl ||
                          (isSingleUnified ? order.rkbmBongkarDocUrl : undefined),
                      )}
                    {showBongkarDoc &&
                      renderFileInput(
                        "Dokumen SK RKBM Bongkar (KSOP)",
                        rkbmBongkarFile,
                        setRkbmBongkarFile,
                        order.rkbmBongkarDocName,
                        true,
                        order.rkbmBongkarDocUrl,
                      )}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* LAYANAN JASA FENDER & MOORING: 3 Dokumen Trigger Finance (MOM 21 Nov 2026) */}
        {isFenderMooring && (
          <div className="space-y-3">
            {/* Banner Indikator Deteksi Live */}
            {(() => {
              const hasFenderDoc = Boolean(fenderFile || order.fenderDocName);
              const hasMooringReport = Boolean(
                mooringReportFile ||
                order.mooringReportDocName ||
                order.mooringDocName,
              );
              const hasMooringJobOrder = Boolean(
                mooringJobOrderFile || order.mooringJobOrderDocName,
              );
              const hasMooringDoc = hasMooringReport || hasMooringJobOrder;

              const detectedText =
                hasFenderDoc && hasMooringDoc
                  ? "Jasa Fender & Mooring (Lengkap)"
                  : hasMooringDoc
                    ? "Jasa Mooring Saja"
                    : hasFenderDoc
                      ? "Jasa Fender Saja"
                      : "Menunggu Unggah Dokumen Lapangan";

              const badgeText =
                hasFenderDoc && hasMooringDoc
                  ? "Fender & Mooring"
                  : hasMooringDoc
                    ? "Mooring"
                    : hasFenderDoc
                      ? "Fender"
                      : "Belum Ada";

              return (
                <div className="flex items-center justify-between p-2.5 bg-cyan-50/80 border border-cyan-200 rounded-lg text-xs">
                  <span className="text-cyan-900 font-medium">
                    Tipe Layanan Terdeteksi:{" "}
                    <strong className="text-slate-900">{detectedText}</strong>
                  </span>
                  <span className="text-[10.5px] px-2 py-0.5 rounded font-bold font-mono bg-white text-slate-700 border border-slate-200">
                    {badgeText}
                  </span>
                </div>
              );
            })()}

            {/* 3 Form Dokumen Terpisah Sesuai Arahan Lapangan */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {renderFileInput(
                "1. Form Mooring Report",
                mooringReportFile,
                setMooringReportFile,
                order.mooringReportDocName || order.mooringDocName,
                false,
                order.mooringReportDocUrl || order.mooringDocUrl,
              )}
              {renderFileInput(
                "2. Form Mooring Job Order",
                mooringJobOrderFile,
                setMooringJobOrderFile,
                order.mooringJobOrderDocName,
                false,
                order.mooringJobOrderDocUrl,
              )}
              <div className="sm:col-span-2">
                {renderFileInput(
                  "3. Form Proof of Service for Fender Usage",
                  fenderFile,
                  setFenderFile,
                  order.fenderDocName,
                  false,
                  order.fenderDocUrl,
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. LAYANAN JASA PBM: 5 DOKUMEN WAJIB */}
        {isPbm && (
          <div className="grid grid-cols-1 gap-3.5">
            {renderFileInput(
              "1. Statement of Fact (SOF)",
              sofFile,
              setSofFile,
              order.sofDocName,
              true,
              order.sofDocUrl,
            )}
            {renderFileInput(
              "2. Stowage Plan",
              staleweightFile,
              setStaleweightFile,
              order.staleweightDocName,
              true,
              order.staleweightDocUrl,
            )}
            {renderFileInput(
              "3. Final DSR (Dokumen Fisik)",
              finalDsrFile,
              setFinalDsrFile,
              order.finalDsrDocName,
              true,
              order.finalDsrDocUrl,
            )}
            {renderFileInput(
              "4. No Damage Report",
              noDamageFile,
              setNoDamageFile,
              order.noDamageDocName,
              true,
              order.noDamageDocUrl,
            )}
          </div>
        )}

        {/* 3. LAYANAN KEPABEANAN & COO */}
        {isCustoms && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {renderFileInput(
              "Dokumen PEB (Pemberitahuan Ekspor)",
              pebFile,
              setPebFile,
              order.pebDocName,
              true,
              order.pebDocUrl,
            )}
            {order.includeCoo &&
              renderFileInput(
                "Dokumen COO (Certificate of Origin)",
                cooFile,
                setCooFile,
                order.cooDocName,
                true,
                order.cooDocUrl,
              )}
          </div>
        )}
      </div>
    </div>
  );
};
