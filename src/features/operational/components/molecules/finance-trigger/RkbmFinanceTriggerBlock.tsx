import { Badge } from "@/components/ui";
import { FileUpload } from "@/components/forms";
import { resolveRkbmTriggerMeta } from "@/features/operational/utils/operational-utils";
import type { OrderItem } from "@/types";

export const RkbmFinanceTriggerBlock = ({
  order,
  rkbmMuatFile,
  setRkbmMuatFile,
  rkbmBongkarFile,
  setRkbmBongkarFile,
}: {
  order: OrderItem;
  rkbmMuatFile: File | null;
  setRkbmMuatFile: (f: File | null) => void;
  rkbmBongkarFile: File | null;
  setRkbmBongkarFile: (f: File | null) => void;
}) => {
  const meta = resolveRkbmTriggerMeta(order);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between p-2.5 bg-amber-50/80 border border-amber-200 rounded-lg text-xs">
        <span className="text-amber-900 font-medium">
          Jenis RKBM (Ditetapkan Sales):{" "}
          <strong className="text-slate-900">{meta.description}</strong>
        </span>
        <Badge variant="neutral" size="sm" className="bg-white font-mono">
          {meta.rkbmType}
        </Badge>
      </div>

      <div
        className={`grid gap-3.5 ${
          meta.showMuatDoc && meta.showBongkarDoc
            ? "grid-cols-1 sm:grid-cols-2"
            : "grid-cols-1 max-w-md"
        }`}>
        {meta.showMuatDoc && (
          <FileUpload
            required
            label={
              meta.isSingleUnified
                ? "Dokumen SK RKBM Muat / Bongkar (KSOP)"
                : "Dokumen SK RKBM Muat (KSOP)"
            }
            file={rkbmMuatFile}
            existingFileName={
              order.rkbmMuatDocName ||
              order.rkbmDocName ||
              (meta.isSingleUnified ? order.rkbmBongkarDocName : undefined)
            }
            existingFileUrl={
              order.rkbmMuatDocUrl ||
              order.rkbmDocUrl ||
              (meta.isSingleUnified ? order.rkbmBongkarDocUrl : undefined)
            }
            placeholder="Unggah dokumen PDF..."
            showClear={Boolean(
              rkbmMuatFile ||
                order.rkbmMuatDocName ||
                order.rkbmDocName ||
                (meta.isSingleUnified && order.rkbmBongkarDocName),
            )}
            onFileChange={setRkbmMuatFile}
          />
        )}

        {meta.showBongkarDoc && (
          <FileUpload
            required
            label="Dokumen SK RKBM Bongkar (KSOP)"
            file={rkbmBongkarFile}
            existingFileName={order.rkbmBongkarDocName}
            existingFileUrl={order.rkbmBongkarDocUrl}
            placeholder="Unggah dokumen PDF..."
            showClear={Boolean(rkbmBongkarFile || order.rkbmBongkarDocName)}
            onFileChange={setRkbmBongkarFile}
          />
        )}
      </div>
    </div>
  );
};
