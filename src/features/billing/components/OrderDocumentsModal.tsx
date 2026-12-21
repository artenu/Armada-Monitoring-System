import { FolderOpen } from "lucide-react";
import { Modal } from "@/components/ui";
import { OrderDocumentsList } from "@/features/operational/components/OrderDocumentsList";
import type { OrderItem } from "@/types";

interface OrderDocumentsModalProps {
  order: OrderItem;
  onClose: () => void;
}

/** Dokumen yang diunggah Operasional, dibuka Finance dari Job Finance (hanya baca) */
export const OrderDocumentsModal = ({
  order,
  onClose,
}: OrderDocumentsModalProps) => (
  <Modal
    isOpen={true}
    onClose={onClose}
    icon={FolderOpen}
    title="Dokumen Operasional"
    description={`${order.id} • ${order.customer}`}
    maxWidth="2xl">
    <div className="overflow-y-auto p-4">
      <OrderDocumentsList order={order} />
    </div>
  </Modal>
);
