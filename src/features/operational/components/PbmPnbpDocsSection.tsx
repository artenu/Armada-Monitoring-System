import { Receipt } from "lucide-react";
import { Badge } from "@/components/ui";
import { FileUpload } from "@/components/forms";
import { OperationalSectionCard } from "@/features/operational/components/atoms/OperationalSectionCard";
import type { PbmPnbpDocsSectionProps } from "@/types/Operational/operationalTypes";

/** Dokumen PNBP PBM menurut pelabuhan (opsional, tidak memicu status Siap Ditagihkan) */
export const PbmPnbpDocsSection = ({
  order,
  sectionNumber,
  portName,
  docs,
  files,
  onFileChange,
}: PbmPnbpDocsSectionProps) => (
  <OperationalSectionCard
    title={`${sectionNumber}. Dokumen PNBP ${portName}`}
    icon={Receipt}
    tone="blue"
    headerRight={
      <Badge variant="neutral" size="sm">
        Dapat Diunggah • Tidak Mandatory (Opsional)
      </Badge>
    }
    bodyClassName="p-4 grid grid-cols-1 xl:grid-cols-2 gap-3.5">
    {docs.map((doc) => (
      <FileUpload
        key={doc.urlKey}
        label={doc.label}
        file={files[doc.urlKey] ?? null}
        existingFileName={order[doc.nameKey]}
        existingFileUrl={order[doc.urlKey]}
        previewTitle={doc.label}
        placeholder="Unggah dokumen PDF/JPG/PNG..."
        onFileChange={(file) => onFileChange(doc.urlKey, file)}
      />
    ))}
  </OperationalSectionCard>
);
