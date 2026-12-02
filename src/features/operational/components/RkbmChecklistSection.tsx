import { CheckSquare } from "lucide-react";
import { Badge } from "@/components/ui";
import { Checkbox, FileUpload } from "@/components/forms";
import { OperationalSectionCard } from "@/features/operational/components/atoms/OperationalSectionCard";
import { buildChecklistItems } from "../utils/operational-utils";
import type { RkbmChecklistSectionProps } from "@/types";

export const RkbmChecklistSection = (props: RkbmChecklistSectionProps) => {
  const checklistItems = buildChecklistItems(props);

  return (
    <OperationalSectionCard
      title="3. Checklist Kelengkapan Dokumen Operasional RKBM"
      icon={CheckSquare}
      tone="emerald"
      headerRight={
        <Badge variant="neutral" size="sm">
          Dapat Diunggah • Tidak Mandatory (Opsional)
        </Badge>
      }
      bodyClassName="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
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
              onChange={() => undefined}
            />

            <div
              className={`mt-2.5 pt-2 border-t ${
                isUploaded
                  ? "border-emerald-200/70 text-emerald-200/70"
                  : "border-slate-100"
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
    </OperationalSectionCard>
  );
};
