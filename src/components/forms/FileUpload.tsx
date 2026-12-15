import { useRef, useState } from "react";
import { Download, ExternalLink, Eye, FileText, RefreshCw, Upload, X } from "lucide-react";
import { cn } from "@/utils/cn";
import { Modal } from "@/components/ui/Modal";
import { DocumentViewer } from "@/components/ui/DocumentViewer";
import type { FileUploadProps } from "@/types/components/forms/formsTypes";

export const FileUpload = ({
  label,
  required,
  file,
  existingFileName,
  existingFileUrl,
  previewTitle,
  onFileChange,
  accept = ".pdf,.jpg,.jpeg,.png,.webp",
  placeholder = "Unggah File...",
  highlighted,
  showClear,
  size = "md",
  disabled = false,
  error,
  className,
  id,
}: FileUploadProps) => {
  const [previewState, setPreviewState] = useState<{
    url: string;
    name: string;
    isObjectUrl: boolean;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  const activeName = file ? file.name : existingFileName;
  const isUploaded = highlighted ?? Boolean(activeName);
  const canClear = !disabled && (showClear ?? Boolean(file));
  // X hanya membatalkan file yang baru dipilih; dokumen tersimpan diganti, bukan
  // dihapus. Form yang memang bisa menghapusnya mengatur sendiri lewat showClear.
  const canReplace =
    !disabled && !file && Boolean(existingFileName) && showClear === undefined;
  const canPreview = Boolean(file || (existingFileUrl && existingFileUrl.trim()));

  const handleOpenPreview = () => {
    if (file) {
      const objUrl = URL.createObjectURL(file);
      setPreviewState({ url: objUrl, name: file.name, isObjectUrl: true });
      return;
    }
    if (existingFileUrl) {
      setPreviewState({
        url: existingFileUrl,
        name: existingFileName || label || "Dokumen",
        isObjectUrl: false,
      });
    }
  };

  const handleClosePreview = () => {
    if (previewState?.isObjectUrl) {
      URL.revokeObjectURL(previewState.url);
    }
    setPreviewState(null);
  };

  return (
    <div className={cn("w-full", className)}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-slate-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="flex items-center gap-1.5">
        <label
          className={cn(
            "flex-1 min-w-0 flex items-center border border-dashed rounded-lg transition-colors",
            size === "sm"
              ? "gap-1.5 px-2.5 py-1.5 text-[11px] font-medium"
              : "gap-2 px-3 py-2 text-[11.5px] font-medium",
            disabled
              ? "cursor-not-allowed opacity-60 bg-slate-100 border-slate-200 text-slate-400"
              : "cursor-pointer",
            !disabled &&
              (isUploaded
                ? "text-emerald-700 bg-emerald-50/80 hover:bg-emerald-100/70 border-emerald-400 hover:border-emerald-500"
                : "text-slate-600 bg-slate-50 hover:bg-slate-100 border-slate-300 hover:border-emerald-500"),
            error && "border-red-400 hover:border-red-500",
          )}>
          <Upload
            className={cn(
              "shrink-0",
              size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5",
              isUploaded && !disabled ? "text-emerald-600" : "text-slate-500",
            )}
          />
          <span className="truncate">{activeName || placeholder}</span>
          <input
            ref={inputRef}
            id={id}
            type="file"
            accept={accept}
            disabled={disabled}
            className="hidden"
            onClick={(e) => {
              e.currentTarget.value = "";
            }}
            onChange={(e) => {
              onFileChange(e.target.files?.[0] || null);
            }}
          />
        </label>
        {canPreview && (
          <button
            type="button"
            onClick={handleOpenPreview}
            title="Lihat berkas yang sudah diunggah"
            className="p-1.5 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg cursor-pointer shrink-0 transition-colors">
            <Eye className={size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4"} />
          </button>
        )}
        {canReplace && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            title="Pilih file baru untuk mengganti dokumen ini"
            className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] font-semibold text-slate-600 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg cursor-pointer shrink-0 transition-colors">
            <RefreshCw className="w-3 h-3" />
            Ganti
          </button>
        )}
        {canClear && (
          <button
            type="button"
            onClick={() => onFileChange(null)}
            title={
              file && existingFileUrl
                ? "Batalkan file baru, kembali ke dokumen tersimpan"
                : "Hapus file"
            }
            className="p-1 text-slate-400 hover:text-red-500 cursor-pointer shrink-0">
            <X className={size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4"} />
          </button>
        )}
      </div>
      {error && (
        <p className="mt-1 text-[11px] text-red-600 font-semibold">{error}</p>
      )}

      {previewState && (
        <Modal
          isOpen={true}
          onClose={handleClosePreview}
          icon={FileText}
          title={previewTitle || label || "Pratinjau Dokumen"}
          description={previewState.name}
          maxWidth="4xl">
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-end gap-2">
            <a
              href={previewState.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg">
              <ExternalLink className="w-3.5 h-3.5" />
              Buka di Tab Baru
            </a>
            <a
              href={previewState.url}
              download={previewState.name}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg">
              <Download className="w-3.5 h-3.5" />
              Unduh
            </a>
          </div>
          <DocumentViewer
            url={previewState.url}
            fileName={previewState.name}
            title={`Pratinjau ${previewState.name}`}
            heightClass="min-h-[480px] h-[540px]"
          />
        </Modal>
      )}
    </div>
  );
};
