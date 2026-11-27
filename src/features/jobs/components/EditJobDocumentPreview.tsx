import { useState } from "react";
import {
  FileText,
  Upload,
  Download,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import type { UseEditJobReturn } from "@/features/jobs/hooks/useEditJob";
import { DocumentViewer } from "@/components/ui";
import { isRkbmService, isCustomsService } from "@/data/service-constants";
import { useFileUrl } from "@/lib/file-storage";

// Tombol "Buka di Tab Baru" & "Unduh" untuk berkas tersimpan
const DocumentLinks = ({ url, name }: { url?: string; name: string }) => {
  const href = useFileUrl(url);
  if (!href) {
    return null;
  }
  return (
    <>
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
        title="Buka di Tab Baru">
        <ExternalLink className="w-4 h-4" />
      </a>

      <a
        href={href}
        download={name}
        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
        title="Unduh Berkas PDF">
        <Download className="w-4 h-4" />
      </a>
    </>
  );
};

export const EditJobDocumentPreview = ({
  state,
}: {
  state: UseEditJobReturn;
}) => {
  const {
    order,
    previewUrl,
    previewName,
    replacementDocs,
    isEditable,
    handleFileChange,
  } = state;

  // State tab dokumen aktif untuk layanan RKBM
  type RkbmPreviewTab =
    | "penunjukan"
    | "permohonan"
    | "pernyataan"
    | "rkbmMuat"
    | "rkbmBongkar"
    | "skab"
    | "skb"
    | "royalty"
    | "lhv"
    | "bo"
    | "dsr";
  const [activeRkbmTab, setActiveRkbmTab] = useState<RkbmPreviewTab>(() => {
    if (order?.rkbmSuratPenunjukanDocUrl) {
      return "penunjukan";
    }
    if (order?.rkbmSuratPermohonanDocUrl) {
      return "permohonan";
    }
    if (order?.rkbmSuratPernyataanDocUrl) {
      return "pernyataan";
    }
    if (order?.rkbmMuatDocUrl || order?.rkbmDocUrl) {
      return "rkbmMuat";
    }
    if (order?.rkbmBongkarDocUrl) {
      return "rkbmBongkar";
    }
    return "penunjukan";
  });

  if (!order) {
    return null;
  }

  // Gunakan helper standar agar cocok dengan nama layanan baru
  const isRkbm = isRkbmService(order.service);
  const isCustoms = isCustomsService(order.service);

  // Tentukan file URL & nama yang aktif untuk dipratinjau (utamakan file pengganti jika baru dipilih)
  const activeDocKey = isRkbm ? activeRkbmTab : "spDoc";
  const pendingReplacement = replacementDocs[activeDocKey];
  let currentUrl = pendingReplacement?.previewUrl || previewUrl;
  let currentName = pendingReplacement?.previewName || previewName;

  if (isRkbm && !pendingReplacement) {
    const opsChecklistTabMap: Partial<
      Record<RkbmPreviewTab, { url?: string; name?: string; fallback: string }>
    > = {
      skab: {
        url: order.skabFileUrl,
        name: order.skabFileName,
        fallback: "SKAB.pdf",
      },
      skb: {
        url: order.skbFileUrl,
        name: order.skbFileName,
        fallback: "SKB.pdf",
      },
      royalty: {
        url: order.royaltyFileUrl,
        name: order.royaltyFileName,
        fallback: "Royalty_ESDM.pdf",
      },
      lhv: {
        url: order.lhvFileUrl,
        name: order.lhvFileName,
        fallback: "LHV.pdf",
      },
      bo: {
        url: order.boFileUrl,
        name: order.boFileName,
        fallback: "Booking_Order_BUP.pdf",
      },
      dsr: {
        url: order.dsrFileUrl,
        name: order.dsrFileName,
        fallback: "DSR.pdf",
      },
    };
    const opsEntry = opsChecklistTabMap[activeRkbmTab];
    if (opsEntry) {
      currentUrl = opsEntry.url || "";
      currentName = opsEntry.name || opsEntry.fallback;
    } else if (activeRkbmTab === "penunjukan") {
      currentUrl = order.rkbmSuratPenunjukanDocUrl || previewUrl;
      currentName =
        order.rkbmSuratPenunjukanDocName || "1_Surat_Penunjukan.pdf";
    } else if (activeRkbmTab === "permohonan") {
      currentUrl = order.rkbmSuratPermohonanDocUrl || "";
      currentName =
        order.rkbmSuratPermohonanDocName || "2_Surat_Permohonan.pdf";
    } else if (activeRkbmTab === "pernyataan") {
      currentUrl = order.rkbmSuratPernyataanDocUrl || "";
      currentName =
        order.rkbmSuratPernyataanDocName || "3_Surat_Pernyataan.pdf";
    } else if (activeRkbmTab === "rkbmMuat") {
      currentUrl = order.rkbmMuatDocUrl || order.rkbmDocUrl || "";
      currentName =
        order.rkbmMuatDocName || order.rkbmDocName || "SK_RKBM_Muat.pdf";
    } else if (activeRkbmTab === "rkbmBongkar") {
      currentUrl = order.rkbmBongkarDocUrl || "";
      currentName = order.rkbmBongkarDocName || "SK_RKBM_Bongkar.pdf";
    }
  }

  const headerTitle = isRkbm
    ? "Berkas Persyaratan RKBM (KSOP)"
    : isCustoms
      ? "Dokumen SI (Shipment Instructions)"
      : "Surat Penunjukan (SI / SP)";

  return (
    <>
      {/* Header Panel Preview Berkas */}
      <div className="p-3.5 sm:p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
        <div className="overflow-hidden pr-2">
          <div className="flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-red-600 shrink-0" />
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
              {headerTitle}
            </h3>
          </div>
          <p
            className="text-[10.5px] text-slate-500 truncate mt-0.5 font-mono"
            title={currentName}>
            {currentName}
          </p>
        </div>

        {/* Toolbar Aksi Preview */}
        <div className="flex items-center gap-1 shrink-0">
          <DocumentLinks url={currentUrl} name={currentName} />

          {isEditable && (
            <label className="px-2.5 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold rounded-lg cursor-pointer flex items-center gap-1 transition-colors shadow-2xs">
              <Upload className="w-3.5 h-3.5 text-red-600" />
              <span>{pendingReplacement ? "Ganti Lagi" : "Ganti"}</span>
              <input
                type="file"
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onClick={(e) => {
                  e.currentTarget.value = "";
                }}
                onChange={(e) => handleFileChange(e, activeDocKey)}
              />
            </label>
          )}
        </div>
      </div>

      {/* Selector Seluruh Dokumen RKBM */}
      {isRkbm && (
        <div className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100/90 border-b border-slate-200 text-xs overflow-x-auto">
          <span className="text-[11px] font-bold text-slate-500 shrink-0">
            Pilih Berkas:
          </span>

          <button
            type="button"
            onClick={() => setActiveRkbmTab("penunjukan")}
            className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] cursor-pointer transition-all whitespace-nowrap flex items-center gap-1 ${
              activeRkbmTab === "penunjukan"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200"
            }`}>
            <span>1. Penunjukan</span>
            {Boolean(order.rkbmSuratPenunjukanDocUrl) && (
              <span className="text-emerald-400 font-bold">✓</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveRkbmTab("permohonan")}
            className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] cursor-pointer transition-all whitespace-nowrap flex items-center gap-1 ${
              activeRkbmTab === "permohonan"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200"
            }`}>
            <span>2. Permohonan</span>
            {Boolean(order.rkbmSuratPermohonanDocUrl) && (
              <span className="text-emerald-400 font-bold">✓</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveRkbmTab("pernyataan")}
            className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] cursor-pointer transition-all whitespace-nowrap flex items-center gap-1 ${
              activeRkbmTab === "pernyataan"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200"
            }`}>
            <span>3. Pernyataan</span>
            {Boolean(order.rkbmSuratPernyataanDocUrl) && (
              <span className="text-emerald-400 font-bold">✓</span>
            )}
          </button>

          {/* Tab Tambahan jika SK RKBM sudah diterbitkan/diupload di operasional */}
          {Boolean(order.rkbmMuatDocUrl || order.rkbmDocUrl) && (
            <button
              type="button"
              onClick={() => setActiveRkbmTab("rkbmMuat")}
              className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] cursor-pointer transition-all whitespace-nowrap flex items-center gap-1 ${
                activeRkbmTab === "rkbmMuat"
                  ? "bg-emerald-800 text-white shadow-xs"
                  : "bg-white text-emerald-700 hover:bg-emerald-50 border border-emerald-300"
              }`}>
              <span>SK RKBM Muat</span>
              <span className="font-bold">✓</span>
            </button>
          )}

          {Boolean(order.rkbmBongkarDocUrl) && (
            <button
              type="button"
              onClick={() => setActiveRkbmTab("rkbmBongkar")}
              className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] cursor-pointer transition-all whitespace-nowrap flex items-center gap-1 ${
                activeRkbmTab === "rkbmBongkar"
                  ? "bg-emerald-800 text-white shadow-xs"
                  : "bg-white text-emerald-700 hover:bg-emerald-50 border border-emerald-300"
              }`}>
              <span>SK RKBM Bongkar</span>
              <span className="font-bold">✓</span>
            </button>
          )}

          {[
            { key: "skab" as const, label: "SKAB", url: order.skabFileUrl },
            { key: "skb" as const, label: "SKB", url: order.skbFileUrl },
            {
              key: "royalty" as const,
              label: "Royalty",
              url: order.royaltyFileUrl,
            },
            { key: "lhv" as const, label: "LHV", url: order.lhvFileUrl },
            { key: "bo" as const, label: "BO BUP", url: order.boFileUrl },
            { key: "dsr" as const, label: "DSR", url: order.dsrFileUrl },
          ]
            .filter((doc) => Boolean(doc.url))
            .map((doc) => (
              <button
                key={doc.key}
                type="button"
                onClick={() => setActiveRkbmTab(doc.key)}
                className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] cursor-pointer transition-all whitespace-nowrap flex items-center gap-1 ${
                  activeRkbmTab === doc.key
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "bg-white text-emerald-700 hover:bg-emerald-50 border border-emerald-300"
                }`}>
                <span>{doc.label}</span>
                <span className="font-bold">✓</span>
              </button>
            ))}
        </div>
      )}

      {/* Canvas Viewer */}
      <DocumentViewer
        url={currentUrl}
        fileName={currentName}
        title={`Pratinjau ${currentName}`}
        alt={currentName}
      />

      {/* Footer Status Verifikasi */}
      <div className="px-4 py-2.5 bg-white border-t border-slate-100 flex items-center justify-between text-[11px]">
        <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Dokumen Terverifikasi
        </span>
        <span className="text-slate-400 font-mono text-[10px]">
          Status: {order.status}
        </span>
      </div>
    </>
  );
};
