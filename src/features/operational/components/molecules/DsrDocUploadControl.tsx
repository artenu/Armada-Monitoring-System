import { ExternalLink, FileText, RotateCcw, Trash2 } from "lucide-react";
import { FileUpload } from "@/components/forms";
import { useFileUrl } from "@/lib/file-storage";

interface DsrDocUploadControlProps {
  index: number;
  tugBoat?: string;
  barge?: string;
  existingDocUrl?: string;
  existingDocName?: string;
  newFile: File | null;
  markDeleted: boolean;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
  onSelectFile: (index: number, file: File | null) => void;
  onMarkDelete: (index: number) => void;
  onUndoDelete: (index: number) => void;
}

/**
 * Kontrol upload, lihat, ganti, dan hapus dokumen DSR per pasangan armada.
 */
export const DsrDocUploadControl = ({
  index,
  tugBoat,
  barge,
  existingDocUrl,
  existingDocName,
  newFile,
  markDeleted,
  disabled = false,
  label,
  placeholder,
  onSelectFile,
  onMarkDelete,
  onUndoDelete,
}: DsrDocUploadControlProps) => {
  const resolvedDocUrl = useFileUrl(existingDocUrl);
  const hasStoredDoc = Boolean(existingDocUrl?.trim());

  return (
    <div className="space-y-1.5">
      {markDeleted ? (
        <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 bg-red-50 border border-red-200 rounded-lg text-[11px] text-red-700">
          <span className="font-medium">
            Dokumen lama ({existingDocName || "Dokumen DSR"}) akan dihapus saat disimpan.
          </span>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onUndoDelete(index)}
            className="inline-flex items-center gap-1 font-semibold text-red-700 hover:text-red-900 underline cursor-pointer disabled:opacity-50">
            <RotateCcw className="w-3 h-3" />
            Batalkan
          </button>
        </div>
      ) : hasStoredDoc ? (
        <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 bg-emerald-50/70 border border-emerald-200 rounded-lg text-[11px]">
          <div className="flex items-center gap-1.5 min-w-0">
            <FileText className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <a
              href={resolvedDocUrl}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-emerald-800 hover:text-emerald-950 underline inline-flex items-center gap-1 truncate">
              <span className="truncate">
                {existingDocName || "Lihat Dokumen DSR"}
              </span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>
          {!newFile && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onMarkDelete(index)}
              className="inline-flex items-center gap-1 font-semibold text-red-600 hover:text-red-800 cursor-pointer shrink-0 disabled:opacity-50"
              title="Hapus dokumen DSR pasangan ini">
              <Trash2 className="w-3 h-3" />
              Hapus
            </button>
          )}
        </div>
      ) : null}

      <FileUpload
        label={label}
        size="sm"
        accept=".pdf,.jpg,.jpeg,.png,.webp"
        disabled={disabled}
        file={newFile}
        existingFileName={markDeleted ? undefined : existingDocName}
        existingFileUrl={markDeleted ? undefined : resolvedDocUrl}
        previewTitle={`Dokumen DSR #${index + 1} (${tugBoat || "-"} / ${barge || "-"})`}
        placeholder={
          placeholder ??
          (hasStoredDoc && !markDeleted
            ? "Pilih file untuk ganti dokumen DSR..."
            : "Unggah Dokumen DSR (PDF/JPG/PNG)...")
        }
        onFileChange={(file) => onSelectFile(index, file)}
      />
    </div>
  );
};
