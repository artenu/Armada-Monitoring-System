import { useState } from "react";
import {
  FileText,
  Upload,
  Download,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import type { UseEditJobReturn } from "@/features/jobs/hooks/useEditJob";
import type { RkbmPreviewTab } from "@/types/jobs/jobTypes";
import { DocumentViewer, Button } from "@/components/ui";
import { isRkbmService, isCustomsService } from "@/data/service-constants";
import { useFileUrl } from "@/lib/file-storage";
import {
  buildRkbmPreviewTabs,
  getInitialRkbmPreviewTab,
  resolveEditJobPreviewDoc,
} from "@/features/jobs/utils/edit-job-doc-utils";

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

  const [activeRkbmTab, setActiveRkbmTab] = useState<RkbmPreviewTab>(() =>
    getInitialRkbmPreviewTab(order),
  );

  if (!order) {
    return null;
  }

  const isRkbm = isRkbmService(order.service);
  const isCustoms = isCustomsService(order.service);

  const { activeDocKey, currentUrl, currentName, hasReplacement } =
    resolveEditJobPreviewDoc({
      order,
      isRkbm,
      activeRkbmTab,
      replacementDocs,
      fallbackUrl: previewUrl,
      fallbackName: previewName,
    });

  const rkbmTabs = isRkbm ? buildRkbmPreviewTabs(order) : [];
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
              <span>{hasReplacement ? "Ganti Lagi" : "Ganti"}</span>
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

          {rkbmTabs.map((tab) => {
            const isActive = activeRkbmTab === tab.key;
            return (
              <Button
                key={tab.key}
                type="button"
                size="xs"
                variant={
                  isActive
                    ? tab.isOperational
                      ? "success"
                      : "secondary"
                    : "outline"
                }
                onClick={() => setActiveRkbmTab(tab.key)}
                className={`whitespace-nowrap shrink-0 ${
                  !isActive && tab.isOperational
                    ? "text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                    : ""
                }`}>
                <span>{tab.label}</span>
                {Boolean(tab.url) && <span className="font-bold">✓</span>}
              </Button>
            );
          })}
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
