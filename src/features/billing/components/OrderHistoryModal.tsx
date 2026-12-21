import { History } from "lucide-react";
import { Modal } from "@/components/ui";
import { RevisionNotice } from "@/components/shared/RevisionNotice";
import { OrderTimelineTab } from "@/features/dashboard/components/order-detail/OrderTimelineTab";
import { useOrderTimeline } from "@/features/dashboard/hooks/useOrderTimeline";
import type { OrderItem } from "@/types";

interface OrderHistoryModalProps {
  order: OrderItem;
  onClose: () => void;
}

/** Riwayat order di Job Finance: siapa melakukan apa dan kapan, termasuk pengembalian revisi */
export const OrderHistoryModal = ({
  order,
  onClose,
}: OrderHistoryModalProps) => {
  const { entries, isLoading, error } = useOrderTimeline(
    order.id,
    order.updatedAt,
  );
  return (
    <Modal
      isOpen
      onClose={onClose}
      icon={History}
      title="Riwayat Order"
      description={`${order.id} • ${order.customer}`}
      maxWidth="2xl">
      <div className="space-y-4 overflow-y-auto p-5">
        <RevisionNotice order={order} />
        <OrderTimelineTab
          order={order}
          entries={entries}
          isLoading={isLoading}
          error={error}
        />
      </div>
    </Modal>
  );
};
