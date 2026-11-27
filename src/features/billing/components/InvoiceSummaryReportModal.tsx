import { Printer, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { formatRupiah } from "@/utils/formatters";
import type { OrderItem } from "@/types";

export interface InvoiceSummaryReportModalProps {
  orders: OrderItem[];
  onClose: () => void;
}

export const InvoiceSummaryReportModal = ({
  orders,
  onClose,
}: InvoiceSummaryReportModalProps) => {
  // Pisahkan order yang belum di-invoice dan yang sudah di-invoice
  const uninvoicedOrders = orders.filter((o) => o.status === "Siap Ditagihkan");
  const invoicedOrders = orders.filter(
    (o) =>
      o.status === "Terkirim" ||
      o.status === "Diterima" ||
      o.status === "Lunas" ||
      o.status === "Menunggu Pembayaran",
  );

  // Kalkulasi total
  const totalUninvoicedCount = uninvoicedOrders.length;
  const totalUninvoicedEstimated = uninvoicedOrders.reduce((sum, o) => {
    const est =
      o.totalInvoice ||
      o.subtotalJasa ||
      (o.estimatedTonnage && o.ratePerTon
        ? o.estimatedTonnage * o.ratePerTon
        : 0);
    return sum + est;
  }, 0);

  const totalInvoicedCount = invoicedOrders.length;
  const totalInvoicedAmount = invoicedOrders.reduce(
    (sum, o) => sum + (o.totalInvoice || o.subtotalJasa || 0),
    0,
  );

  const paidOrders = invoicedOrders.filter((o) => o.status === "Lunas");
  const totalPaidAmount = paidOrders.reduce(
    (sum, o) => sum + (o.totalInvoice || o.subtotalJasa || 0),
    0,
  );

  const todayStr = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={FileText}
      title="Rangkuman Tagihan & Rekapitulasi Invoice"
      maxWidth="4xl">
      <div className="p-6 space-y-6">
        {/* Tombol Aksi di Luar Print */}
        <div className="flex justify-between items-center pb-3 border-b border-slate-200">
          <p className="text-xs text-slate-500">
            Pratinjau laporan keuangan sebelum dicetak atau diekspor ke PDF.
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Tutup
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={Printer}
              onClick={() => window.print()}>
              Cetak / Simpan PDF
            </Button>
          </div>
        </div>

        {/* Printable Section */}
        <div
          id="printable-summary-report"
          className="space-y-6 text-slate-800 bg-white">
          <style>{`
            @media print {
              body * {
                visibility: hidden;
              }
              #printable-summary-report, #printable-summary-report * {
                visibility: visible;
              }
              #printable-summary-report {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                margin: 0;
                padding: 16px;
              }
            }
          `}</style>

          {/* Kop Surat Laporan */}
          <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
            <div>
              <h2 className="text-xl font-black tracking-wider text-slate-900">
                PT GAPURA SEGARA BORNEO
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                PBM, LOGISTIK MARITIM, RKBM, FENDER & MOORING, KEPABEANAN
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Kawasan Muara Berau / Samarinda, Kalimantan Timur
              </p>
            </div>
            <div className="text-right">
              <span className="text-base font-extrabold text-slate-900 block">
                REKAPITULASI STATUS PENAGIHAN
              </span>
              <span className="text-xs text-slate-500 block mt-0.5">
                Per Tanggal: <strong>{todayStr}</strong>
              </span>
            </div>
          </div>

          {/* Kartu Ringkasan KPI */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-lg">
              <span className="text-[11px] font-bold text-amber-900 flex items-center gap-1.5 uppercase">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                Belum Di-Invoice ({totalUninvoicedCount} Order)
              </span>
              <p className="text-base font-black text-slate-900 mt-1 font-mono">
                {formatRupiah(totalUninvoicedEstimated)}
              </p>
              <span className="text-[10px] text-slate-500">
                Status Siap Ditagihkan
              </span>
            </div>

            <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-lg">
              <span className="text-[11px] font-bold text-blue-900 flex items-center gap-1.5 uppercase">
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                Sudah Terbit Invoice ({totalInvoicedCount} Order)
              </span>
              <p className="text-base font-black text-slate-900 mt-1 font-mono">
                {formatRupiah(totalInvoicedAmount)}
              </p>
              <span className="text-[10px] text-slate-500">
                Terkirim / Diterima / Menunggu
              </span>
            </div>

            <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-lg">
              <span className="text-[11px] font-bold text-emerald-900 flex items-center gap-1.5 uppercase">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Sudah Lunas ({paidOrders.length} Order)
              </span>
              <p className="text-base font-black text-slate-900 mt-1 font-mono">
                {formatRupiah(totalPaidAmount)}
              </p>
              <span className="text-[10px] text-slate-500">
                Kas Penerimaan Masuk
              </span>
            </div>
          </div>

          {/* TABEL 1: PESANAN BELUM DI-INVOICE (SIAP DITAGIHKAN) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                1. Daftar Pesanan Belum Terbit Invoice (Siap Ditagihkan)
              </h3>
              <span className="text-xs font-semibold text-slate-600">
                Total: {uninvoicedOrders.length} Pesanan
              </span>
            </div>

            <table className="w-full text-[11px] border border-slate-200 rounded-lg overflow-hidden">
              <thead className="bg-slate-100 text-slate-700 font-semibold text-left">
                <tr>
                  <th className="py-2 px-2.5 border-b border-slate-200 w-8">
                    No
                  </th>
                  <th className="py-2 px-2.5 border-b border-slate-200">
                    ID Order
                  </th>
                  <th className="py-2 px-2.5 border-b border-slate-200">
                    Customer
                  </th>
                  <th className="py-2 px-2.5 border-b border-slate-200">
                    Layanan
                  </th>
                  <th className="py-2 px-2.5 border-b border-slate-200">
                    Kapal / Tongkang
                  </th>
                  <th className="py-2 px-2.5 border-b border-slate-200 text-right">
                    Est. Nilai Tagihan
                  </th>
                  <th className="py-2 px-2.5 border-b border-slate-200 text-center">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {uninvoicedOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-4 text-center text-slate-400 italic">
                      Tidak ada pesanan yang menunggu penerbitan invoice.
                    </td>
                  </tr>
                ) : (
                  uninvoicedOrders.map((ord, idx) => {
                    const est =
                      ord.totalInvoice ||
                      ord.subtotalJasa ||
                      (ord.estimatedTonnage && ord.ratePerTon
                        ? ord.estimatedTonnage * ord.ratePerTon
                        : 0);

                    return (
                      <tr key={ord.id} className="hover:bg-slate-50/50">
                        <td className="py-1.5 px-2.5">{idx + 1}</td>
                        <td className="py-1.5 px-2.5 font-mono font-medium text-slate-900">
                          {ord.id}
                        </td>
                        <td className="py-1.5 px-2.5 font-semibold text-slate-800">
                          {ord.customer}
                        </td>
                        <td className="py-1.5 px-2.5 text-slate-600">
                          {ord.service}
                        </td>
                        <td className="py-1.5 px-2.5 text-slate-600">
                          {ord.vessel || ord.bargeNomination || "-"}
                        </td>
                        <td className="py-1.5 px-2.5 text-right font-mono font-semibold text-slate-900">
                          {formatRupiah(est)}
                        </td>
                        <td className="py-1.5 px-2.5 text-center">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                            {ord.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* TABEL 2: PESANAN SUDAH TERBIT INVOICE */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
                2. Daftar Pesanan Sudah Diterbitkan Invoice
              </h3>
              <span className="text-xs font-semibold text-slate-600">
                Total: {invoicedOrders.length} Faktur
              </span>
            </div>

            <table className="w-full text-[11px] border border-slate-200 rounded-lg overflow-hidden">
              <thead className="bg-slate-100 text-slate-700 font-semibold text-left">
                <tr>
                  <th className="py-2 px-2.5 border-b border-slate-200 w-8">
                    No
                  </th>
                  <th className="py-2 px-2.5 border-b border-slate-200">
                    No. Invoice
                  </th>
                  <th className="py-2 px-2.5 border-b border-slate-200">
                    Tgl Faktur
                  </th>
                  <th className="py-2 px-2.5 border-b border-slate-200">
                    Jatuh Tempo
                  </th>
                  <th className="py-2 px-2.5 border-b border-slate-200">
                    Customer
                  </th>
                  <th className="py-2 px-2.5 border-b border-slate-200 text-right">
                    Grand Total
                  </th>
                  <th className="py-2 px-2.5 border-b border-slate-200 text-center">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoicedOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-4 text-center text-slate-400 italic">
                      Belum ada data faktur yang diterbitkan.
                    </td>
                  </tr>
                ) : (
                  invoicedOrders.map((ord, idx) => (
                    <tr key={ord.id} className="hover:bg-slate-50/50">
                      <td className="py-1.5 px-2.5">{idx + 1}</td>
                      <td className="py-1.5 px-2.5 font-mono font-bold text-slate-900">
                        {ord.invoiceNo || ord.id}
                      </td>
                      <td className="py-1.5 px-2.5 text-slate-600">
                        {ord.invoiceDate || ord.startDate || "-"}
                      </td>
                      <td className="py-1.5 px-2.5 text-slate-600">
                        {ord.dueDate || "-"}
                      </td>
                      <td className="py-1.5 px-2.5 font-semibold text-slate-800">
                        {ord.customer}
                      </td>
                      <td className="py-1.5 px-2.5 text-right font-mono font-bold text-emerald-700">
                        {formatRupiah(
                          ord.totalInvoice || ord.subtotalJasa || 0,
                        )}
                      </td>
                      <td className="py-1.5 px-2.5 text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            ord.status === "Lunas"
                              ? "bg-emerald-100 text-emerald-800"
                              : ord.status === "Diterima"
                                ? "bg-slate-100 text-slate-800"
                                : "bg-blue-100 text-blue-800"
                          }`}>
                          {ord.status}
                        </span>
                        {ord.paymentDate && (
                          <span className="block text-[9.5px] text-emerald-700 font-mono mt-0.5">
                            Lunas: {ord.paymentDate}
                          </span>
                        )}
                        {ord.paymentNotes && (
                          <span className="block text-[9.5px] text-slate-500 italic">
                            {ord.paymentNotes}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Kolom Tanda Tangan */}
          <div className="pt-6 grid grid-cols-2 text-center text-xs">
            <div>
              <p className="text-slate-500">Dibuat Oleh,</p>
              <div className="h-16" />
              <p className="font-bold text-slate-900 border-t border-slate-300 inline-block px-8 pt-1">
                Staf Keuangan / Billing
              </p>
            </div>
            <div>
              <p className="text-slate-500">Mengetahui,</p>
              <div className="h-16" />
              <p className="font-bold text-slate-900 border-t border-slate-300 inline-block px-8 pt-1">
                Manajer Keuangan / Direktur
              </p>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
