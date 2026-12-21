import { Download, ExternalLink, FileText } from "lucide-react";
import { useFileUrl } from "@/lib/file-storage";
import { DocumentViewer } from "./DocumentViewer";
import { Modal } from "./Modal";

interface DocumentPreviewModalProps {
  /** URL tersimpan (/uploads/...) atau object URL berkas yang baru dipilih */
  url: string;
  fileName: string;
  title: string;
  onClose: () => void;
}

const LINK_CLASS =
  "inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg";

/** Pratinjau satu dokumen, dengan tombol buka di tab baru dan unduh */
export const DocumentPreviewModal = ({
  url,
  fileName,
  title,
  onClose,
}: DocumentPreviewModalProps) => {
  const resolved = useFileUrl(url);
  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={FileText}
      title={title}
      description={fileName}
      maxWidth="4xl">
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-end gap-2">
        <a
          href={resolved}
          target="_blank"
          rel="noreferrer"
          className={LINK_CLASS}>
          <ExternalLink className="w-3.5 h-3.5" />
          Buka di Tab Baru
        </a>
        <a href={resolved} download={fileName} className={LINK_CLASS}>
          <Download className="w-3.5 h-3.5" />
          Unduh
        </a>
      </div>
      <DocumentViewer
        url={url}
        fileName={fileName}
        title={`Pratinjau ${fileName}`}
        heightClass="min-h-[480px] h-[540px]"
      />
    </Modal>
  );
};
