import { AlertCircle, CheckCircle2, Inbox, Send, Undo2 } from "lucide-react";
import { Badge } from "@/components/ui";
import type { BillingStatusBadgeProps } from "@/types/finance/financeTypes";

export const BillingStatusBadge = ({ status }: BillingStatusBadgeProps) => {
  if (status === "Perlu Revisi") {
    return (
      <Badge variant="danger" icon={Undo2}>
        Perlu Revisi
      </Badge>
    );
  }
  if (status === "Lunas") {
    return (
      <Badge variant="success" icon={CheckCircle2}>
        Lunas
      </Badge>
    );
  }
  if (status === "Diterima") {
    return (
      <Badge variant="purple" icon={Inbox}>
        Diterima Customer
      </Badge>
    );
  }
  if (status === "Terkirim" || status === "Menunggu Pembayaran") {
    return (
      <Badge variant="info" icon={Send}>
        Terkirim (Accurate)
      </Badge>
    );
  }
  return (
    <Badge variant="warning" icon={AlertCircle}>
      Siap Ditagihkan
    </Badge>
  );
};
