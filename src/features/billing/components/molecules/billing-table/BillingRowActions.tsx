import {
  Check,
  CheckCircle2,
  FolderOpen,
  Pencil,
  Printer,
  Undo2,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { ActionMenu, ActionTD, Button } from "@/components/ui";
import { isInRevision } from "@/data/order-status";
import {
  canReturnOrder,
  getPrimaryAction,
  isInvoiceSent,
  type BillingAction,
  type BillingPrimaryAction,
} from "@/features/billing/utils/billing-table-utils";
import type { BillingRowHandlers, OrderItem } from "@/types";
import type {
  ActionMenuItem,
  ButtonVariant,
} from "@/types/components/ui/uiTypes";

/** Tampilan tombol utama per tahap penagihan */
const PRIMARY_BUTTONS: Record<
  BillingPrimaryAction,
  { label: string; title: string; icon: LucideIcon; variant: ButtonVariant }
> = {
  invoice: {
    label: "Upload Invoice",
    title: "Buat & Upload Dokumen Invoice",
    icon: Upload,
    variant: "primary",
  },
  received: {
    label: "Diterima",
    title: "Tandai Invoice Diterima Customer",
    icon: Check,
    variant: "primary",
  },
  pay: {
    label: "Lunas",
    title: "Tandai Sudah Dibayar (Lunas)",
    icon: CheckCircle2,
    variant: "success",
  },
  print: {
    label: "Cetak",
    title: "Cetak Faktur Tagihan",
    icon: Printer,
    variant: "outline",
  },
  documents: {
    label: "Dokumen",
    title: "Lihat dokumen yang diunggah Operasional",
    icon: FolderOpen,
    variant: "outline",
  },
};

/** Isi menu "⋯": aksi yang berlaku untuk order ini, kecuali yang sudah jadi tombol utama */
const buildMenuItems = (
  order: OrderItem,
  primary: BillingPrimaryAction,
  run: Record<BillingAction, () => void>,
): ActionMenuItem[] => {
  const hasInvoice = Boolean(order.invoiceNo);

  return [
    {
      key: "invoice",
      label: "Kelola / + Invoice",
      icon: Pencil,
      hidden: isInRevision(order) || !hasInvoice,
      onSelect: run.invoice,
    },
    {
      key: "received",
      label: "Tandai Diterima",
      icon: Check,
      hidden: !isInvoiceSent(order) || primary === "received",
      onSelect: run.received,
    },
    {
      key: "pay",
      label: "Tandai Lunas",
      icon: CheckCircle2,
      hidden: !hasInvoice || order.status === "Lunas" || primary === "pay",
      onSelect: run.pay,
    },
    {
      key: "documents",
      label: "Lihat Dokumen",
      icon: FolderOpen,
      hidden: primary === "documents",
      onSelect: run.documents,
    },
    {
      key: "print",
      label: "Cetak Faktur",
      icon: Printer,
      hidden: !hasInvoice || primary === "print",
      onSelect: run.print,
    },
    {
      key: "return",
      label: "Kembalikan untuk Revisi",
      icon: Undo2,
      danger: true,
      separated: true,
      hidden: !canReturnOrder(order),
      onSelect: run.return,
    },
  ];
};

/** Kolom Aksi: satu tombol utama sesuai tahap + menu "⋯" untuk aksi lain */
export const BillingRowActions = ({
  order,
  handlers,
}: {
  order: OrderItem;
  handlers: BillingRowHandlers;
}) => {
  const run: Record<BillingAction, () => void> = {
    invoice: () => handlers.onSelectForInvoice(order),
    received: () => handlers.onMarkAsReceived(order.id),
    pay: () => handlers.onSelectForPay(order),
    print: () => handlers.onSelectForPrint(order),
    documents: () => handlers.onViewDocuments(order),
    return: () => handlers.onReturnOrder(order),
  };
  const primary = getPrimaryAction(order);
  const button = PRIMARY_BUTTONS[primary];

  return (
    <ActionTD className="group-hover/row:bg-[color-mix(in_srgb,var(--color-red-50)_50%,white)]">
      <div className="flex items-center justify-center gap-1">
        <Button
          size="sm"
          variant={button.variant}
          leftIcon={button.icon}
          onClick={run[primary]}
          title={button.title}>
          {button.label}
        </Button>
        <ActionMenu
          label={`Aksi lain untuk ${order.id}`}
          items={buildMenuItems(order, primary, run)}
        />
      </div>
    </ActionTD>
  );
};
