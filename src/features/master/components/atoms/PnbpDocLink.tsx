import { ExternalLink, FileText } from "lucide-react";
import { useFileUrl } from "@/lib/file-storage";
import { toast } from "@/stores/toast-store";
import type { PnbpDocLinkProps } from "@/types/master/master-data";

export const PnbpDocLink = ({ rate }: PnbpDocLinkProps) => {
  const hasRealUrl = Boolean(rate.docUrl && rate.docUrl !== "#");
  const resolvedUrl = useFileUrl(hasRealUrl ? rate.docUrl : undefined);

  if (!rate.docName) {
    return null;
  }

  return (
    <div className="mt-1">
      <a
        href={resolvedUrl || "#"}
        target="_blank"
        rel="noreferrer"
        onClick={(e) => {
          if (!resolvedUrl) {
            e.preventDefault();
            toast.info(
              `Dokumen "${rate.docName}" belum memiliki file fisik terunggah. Silakan edit tarif PNBP untuk mengunggah PDF/gambar.`,
            );
          }
        }}
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 text-[10.5px] font-medium transition-colors border border-blue-200"
      >
        <FileText className="w-3 h-3 text-blue-600 shrink-0" />
        <span className="truncate max-w-[150px]">{rate.docName}</span>
        {resolvedUrl && <ExternalLink className="w-2.5 h-2.5 shrink-0" />}
      </a>
    </div>
  );
};
