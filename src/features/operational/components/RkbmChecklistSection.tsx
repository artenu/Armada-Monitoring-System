import { CheckSquare } from "lucide-react";
import { Badge } from "@/components/ui";
import { Checkbox, FileUpload } from "@/components/forms";
import { buildChecklistItems } from "../utils/operational-utils";
import type { RkbmChecklistSectionProps } from "@/types";

export const RkbmChecklistSection = (props: RkbmChecklistSectionProps) => {
  const checklistItems = buildChecklistItems(props);

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
      <div className="border-l-4 border-emerald-600 px-4 py-2.5 bg-slate-50/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            3. Checklist Kelengkapan Dokumen Operasional RKBM
          </h4>
        </div>
        <Badge variant="neutral" size="sm">
          Dapat Diunggah • Tidak Mandatory (Opsional)
        </Badge>
      </div>

      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 border-t border-slate-100">
        {checklistItems.map((item) => {
          const isUploaded = Boolean(
            item.checked || item.file || item.existingFileName,
          );

          return (
            <div
              key={item.id}
              className={`p-3 rounded-xl border transition-all shadow-2xs flex flex-col justify-between ${
                isUploaded
                  ? "border-emerald-500 bg-emerald-50/25 hover:border-emerald-600"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}>
              <Checkbox
                id={item.id}
                label={item.label}
                description={item.description}
                checked={item.checked}
                disabled
                onChange={() => {}}
              />

              {/* Unggah Berkas Dokumen (Opsional / Tidak Mandatory - MOM 24 Nov Poin 4) */}
              <div
                className={`mt-2.5 pt-2 border-t ${
                  isUploaded ? "border-emerald-200/70" : "border-slate-100"
                }`}>
                <FileUpload
                  size="sm"
                  file={item.file}
                  existingFileName={item.existingFileName}
                  existingFileUrl={item.existingFileUrl}
                  previewTitle={`${item.label} — ${item.description}`}
                  highlighted={isUploaded}
                  placeholder="Unggah File (Opsional)..."
                  onFileChange={(f) => item.onFileUpload?.(f)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
