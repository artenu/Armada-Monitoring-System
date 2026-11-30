import { ExternalLink, FileText } from "lucide-react";
import { useFileUrl } from "@/lib/file-storage";
import type { UploadedInvoiceLinkProps } from "@/types/finance/financeTypes";

export const UploadedInvoiceLink = ({
  url,
  name,
}: UploadedInvoiceLinkProps) => {
  const resolved = useFileUrl(url);
  if (!resolved) {
    return null;
  }

  return (
    <a
      href={resolved}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 text-[10.5px] text-blue-600 hover:text-blue-800 hover:underline mt-1 max-w-[170px]"
      title={name || "Lihat Berkas Invoice"}>
      <FileText className="w-3 h-3 shrink-0" />
      <span className="truncate">{name || "Dokumen Invoice"}</span>
      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
    </a>
  );
};
