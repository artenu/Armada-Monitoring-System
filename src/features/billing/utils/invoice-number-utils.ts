import { readMasterStore } from "@/data/master-storage";

/** Cari customer di master data berdasarkan nama, kode, atau nama lengkap. */
export const findMasterCustomer = (customerName: string) => {
  const query = customerName.trim().toLowerCase();
  return (readMasterStore().customer || []).find(
    (c) =>
      c.nama.trim().toLowerCase() === query ||
      c.kode.trim().toLowerCase() === query ||
      c.namaLengkap?.trim().toLowerCase() === query,
  );
};

const pad2 = (value: number) => String(value).padStart(2, "0");

/** "2026-12-29" → "29122026"; tanggal tidak valid memakai hari ini. */
const toDdMmYyyy = (isoDate: string): string => {
  const parts = isoDate.split("-");
  if (parts.length === 3) {
    const [yyyy, mm, dd] = parts;
    return `${dd}${mm}${yyyy}`;
  }
  const now = new Date();
  return `${pad2(now.getDate())}${pad2(now.getMonth() + 1)}${now.getFullYear()}`;
};

/** Kode customer: dari master data, lalu ID kontrak, lalu kata terakhir nama. */
const resolveCustomerCode = (
  customerName: string,
  fallbackContractId?: string,
): string => {
  const kode = findMasterCustomer(customerName)?.kode;
  if (kode) {
    return kode.toUpperCase();
  }
  if (fallbackContractId) {
    return fallbackContractId.toUpperCase();
  }
  const lastWord = customerName.trim().split(/\s+/).pop();
  return (lastWord || "CUST").toUpperCase();
};

/** Format: `<3 digit urut>/<ddmmyyyy>/<kode customer>/<GSB|ALI>`. */
export const buildDefaultInvoiceNo = ({
  orderId,
  invoiceDate,
  customerName,
  contractCustomerId,
  entitySuffix,
}: {
  orderId: string;
  invoiceDate: string;
  customerName: string;
  contractCustomerId?: string;
  entitySuffix: "GSB" | "ALI";
}): string => {
  const seq = orderId.replace(/\D/g, "").slice(-3).padStart(3, "0");
  return [
    seq,
    toDdMmYyyy(invoiceDate),
    resolveCustomerCode(customerName, contractCustomerId),
    entitySuffix,
  ].join("/");
};
