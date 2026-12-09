import { Receipt } from "lucide-react";
import { Badge } from "@/components/ui";
import { FileUpload } from "@/components/forms";
import { OperationalSectionCard } from "@/features/operational/components/atoms/OperationalSectionCard";
import type { RkbmPnbpDocsSectionProps } from "@/types/Operational/operationalTypes";

/** Dokumen PNBP RKBM (opsional, tidak memicu status Siap Ditagihkan) */
export const RkbmPnbpDocsSection = ({
  order,
  sectionNumber,
  pnbpBarangFile,
  setPnbpBarangFile,
  pnbpPbmFile,
  setPnbpPbmFile,
}: RkbmPnbpDocsSectionProps) => (
  <OperationalSectionCard
    title={`${sectionNumber}. Dokumen PNBP`}
    icon={Receipt}
    tone="blue"
    headerRight={
      <Badge variant="neutral" size="sm">
        Dapat Diunggah • Tidak Mandatory (Opsional)
      </Badge>
    }
    bodyClassName="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
    <FileUpload
      label="PNBP Jasa Barang"
      file={pnbpBarangFile}
      existingFileName={order.pnbpBarangDocName}
      existingFileUrl={order.pnbpBarangDocUrl}
      previewTitle="PNBP Jasa Barang"
      placeholder="Unggah dokumen PDF/JPG/PNG..."
      onFileChange={setPnbpBarangFile}
    />
    <FileUpload
      label="PNBP Jasa PBM"
      file={pnbpPbmFile}
      existingFileName={order.pnbpPbmDocName}
      existingFileUrl={order.pnbpPbmDocUrl}
      previewTitle="PNBP Jasa PBM"
      placeholder="Unggah dokumen PDF/JPG/PNG..."
      onFileChange={setPnbpPbmFile}
    />
  </OperationalSectionCard>
);
