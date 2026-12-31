import { Table, TableCard, TBody, TD, TH, THead, TR } from "@/components/ui";
import { formatRupiah } from "@/utils/formatters";
import type { InvoiceSlipLineItem } from "@/types/finance/financeTypes";

export const InvoiceSlipLineItemsTable = ({
  items,
}: {
  items: InvoiceSlipLineItem[];
}) => (
  <TableCard className="rounded-lg shadow-none">
    <Table className="text-xs">
      <THead>
        <tr>
          <TH className="py-2 px-3">Item</TH>
          <TH className="py-2 px-3">Deskripsi Pekerjaan / Layanan</TH>
          <TH className="py-2 px-3 text-right">Volume</TH>
          <TH className="py-2 px-3 text-right">Tarif Satuan</TH>
          <TH className="py-2 px-3 text-right">Jumlah (Rp)</TH>
        </tr>
      </THead>
      <TBody className="divide-y divide-slate-100 font-mono">
        {items.map((item) => (
          <TR
            key={item.key}
            className={`hover:bg-transparent ${
              item.muted ? "text-slate-600" : ""
            }`}>
            <TD
              className={`px-3 ${
                item.muted ? "py-2 text-slate-500" : "py-2.5 text-slate-600"
              }`}>
              {item.code}
            </TD>
            <TD
              className={`px-3 font-sans whitespace-normal ${
                item.muted ? "py-2" : "py-2.5"
              } ${item.italic ? "italic" : ""}`}>
              {item.description}
              {item.subDescription && (
                <span className="block text-[10.5px] text-slate-500 font-mono">
                  {item.subDescription}
                </span>
              )}
            </TD>
            <TD className="py-2.5 px-3 text-right">{item.volumeText}</TD>
            <TD className="py-2.5 px-3 text-right">{item.unitPriceText}</TD>
            <TD
              className={`py-2.5 px-3 text-right ${
                item.muted ? "" : "font-semibold"
              }`}>
              {formatRupiah(item.amount)}
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  </TableCard>
);
