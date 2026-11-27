import { Printer, FileText } from "lucide-react";
import {
  Modal,
  TableCard,
  THead,
  TBody,
  TR,
  TH,
  TD,
  Button,
} from "@/components/ui";
import { formatRupiah, angkaTerbilang } from "@/utils/formatters";
import type { InvoiceSlipModalProps } from "@/types";
import { isPbmService, isFenderMooringService } from "@/data/service-constants";
import { calculatePnbp } from "@/data/pricing-data";
import { readMasterStore } from "@/data/master-storage";

export const InvoiceSlipModal = ({ order, onClose }: InvoiceSlipModalProps) => {
  const isPbm = isPbmService(order.service);
  const isFenderMooring = isFenderMooringService(order.service);
  const isGsbEntity = isPbm || isFenderMooring;
  const tonase = order.finalDsr || order.estimatedTonnage || 0;
  const rate = order.ratePerTon || 250;
  const jasaPbm =
    order.subtotalJasa && isPbm ? order.subtotalJasa : Math.round(tonase * rate);
  const rkbmFee = order.rkbmFee || 0;
  const subtotalJasa = order.subtotalJasa || jasaPbm + rkbmFee;
  const ppn =
    order.ppnAmount !== undefined
      ? order.ppnAmount
      : Math.floor(subtotalJasa * 0.11);
  const pph23 =
    order.pph23Amount !== undefined
      ? order.pph23Amount
      : order.includePph23
        ? Math.floor(subtotalJasa * 0.02)
        : 0;
  const totalPnbp = order.totalPnbpReimbursement || 0;
  const grandTotal =
    order.totalInvoice || subtotalJasa + ppn - pph23 + totalPnbp;
  const pnbpRef = calculatePnbp(
    order.activityType || "Domestik",
    tonase,
    order.pol,
    { shipmentType: order.shipmentType },
  );
  const billedCustomerItem = (readMasterStore().customer || []).find((c) => {
    const q = order.customer.trim().toLowerCase();
    return (
      c.nama.trim().toLowerCase() === q ||
      c.kode.trim().toLowerCase() === q ||
      c.namaLengkap?.trim().toLowerCase() === q
    );
  });
  const billToName = billedCustomerItem?.namaLengkap || order.customer;
  const billToAddress =
    order.billedToAddress || billedCustomerItem?.alamat || "";
  const termsText =
    order.invoiceTerms || (isGsbEntity ? "C.O.D" : "Net 30");

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={FileText}
      title="Faktur Tagihan Resmi (Invoice Slip)"
      maxWidth="3xl">
      <div className="p-6 space-y-6">
        {/* Tombol Cetak */}
        <div className="flex justify-end gap-2 pb-2 border-b border-slate-100">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={Printer}
            onClick={() => window.print()}>
            Cetak / Print
          </Button>
        </div>

        {/* Lembar Invoice Resmi (Printable Area) */}
        <div
          className="space-y-6 text-slate-800 bg-white"
          id="printable-invoice">
          {/* Kop Surat Perusahaan */}
          <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
            <div>
              <h2 className="text-lg font-black tracking-wider text-slate-900">
                {isGsbEntity
                  ? "PT GAPURA SEGARA BORNEO"
                  : "PT ARMADA LOGISTIK INDONESIA"}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {isGsbEntity
                  ? "PERUSAHAAN BONGKAR MUAT (PBM), FENDER & MOORING"
                  : "RKBM, PENGURUSAN KEPABEANAN (PPJK) & LOGISTIK MARITIM"}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {isGsbEntity
                  ? "Jl. Sultan Alimuddin No 89 Gang Persemaian 2 Kel. Selili, Samarinda"
                  : "Gd. Grand Slipi Tower Lt. 5 Unit F, Jl. Letjend S Parman Kav 22-24, Jakarta Barat"}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xl font-black text-slate-900 tracking-tight block">
                INVOICE
              </span>
              <span className="text-xs font-mono text-emerald-700 font-bold block mt-0.5">
                {order.invoiceNo || "DRAFT-INVOICE"}
              </span>
            </div>
          </div>

          {/* Info Customer (Bill To) & Tanggal */}
          <div className="grid grid-cols-2 gap-6 text-xs">
            <div>
              <span className="text-slate-400 uppercase font-semibold text-[10px] block">
                Bill To:
              </span>
              <p className="font-bold text-slate-900 text-sm mt-0.5">
                {billToName}
              </p>
              {billToAddress && (
                <p className="text-slate-600 mt-0.5 leading-relaxed">
                  {billToAddress}
                </p>
              )}
              {(order.customerPic || billedCustomerItem?.picName) && (
                <p className="text-slate-600 mt-0.5">
                  Attn: {order.customerPic || billedCustomerItem?.picName}
                </p>
              )}
              <p className="text-slate-500 font-mono mt-0.5">
                Layanan: {order.service}
              </p>
            </div>

            <div className="space-y-1 text-right">
              <div className="flex justify-between sm:justify-end gap-3">
                <span className="text-slate-500">Invoice Date:</span>
                <span className="font-medium">
                  {order.invoiceDate || order.startDate}
                </span>
              </div>
              <div className="flex justify-between sm:justify-end gap-3">
                <span className="text-slate-500">Terms:</span>
                <span className="font-semibold text-slate-800">{termsText}</span>
              </div>
              <div className="flex justify-between sm:justify-end gap-3">
                <span className="text-slate-500">Jatuh Tempo:</span>
                <span className="font-medium text-red-600">
                  {order.dueDate || "-"}
                </span>
              </div>
              <div className="flex justify-between sm:justify-end gap-3">
                <span className="text-slate-500">No. Kontrak:</span>
                <span className="font-mono font-medium text-slate-800">
                  {order.contractNo || "-"}
                </span>
              </div>
            </div>
          </div>

          {/* Rincian Kargo Kapal */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs grid grid-cols-3 gap-3">
            <div>
              <span className="text-slate-400 block text-[10.5px]">
                Mother Vessel:
              </span>
              <span className="font-bold text-slate-800">
                {order.vessel || "-"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10.5px]">
                Armada Tongkang:
              </span>
              <span className="font-medium text-slate-800">
                {order.bargeNomination || "-"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10.5px]">
                Pelabuhan:
              </span>
              <span className="font-medium text-slate-800">
                {order.pol} → {order.pod}
              </span>
            </div>
          </div>

          {/* Tabel Perhitungan Tagihan */}
          <TableCard className="rounded-lg shadow-none">
            <table className="w-full text-xs text-left">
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
                {/* 1. Baris Jasa PBM (Kode 1001) */}
                {isPbm && Boolean(jasaPbm) && (
                  <TR className="hover:bg-transparent">
                    <TD className="py-2.5 px-3 text-slate-600">1001</TD>
                    <TD className="py-2.5 px-3 font-sans">
                      Jasa Bongkar Muat ({order.shipmentType || "Batu Bara"}) -
                      Final DSR
                      {Boolean(order.kursFinal) && (
                        <span className="block text-[10.5px] text-slate-500 font-mono">
                          Kurs $ {order.kursFinal?.toLocaleString("id-ID")} ($
                          {order.pbmUsdRatePerTon ?? 0.75}/MT)
                        </span>
                      )}
                    </TD>
                    <TD className="py-2.5 px-3 text-right">
                      {order.chargeUnit === "/Lumpsum"
                        ? "1 Paket"
                        : `${tonase.toLocaleString("id-ID")} MT`}
                    </TD>
                    <TD className="py-2.5 px-3 text-right">
                      {formatRupiah(rate)}
                    </TD>
                    <TD className="py-2.5 px-3 text-right font-semibold">
                      {formatRupiah(jasaPbm)}
                    </TD>
                  </TR>
                )}

                {Boolean(order.rkbmFee) && (() => {
                  const totalRkbmDocs =
                    order.rkbmType === "Muat & Bongkar"
                      ? (order.rkbmMuatDocQty || 1) + (order.rkbmBongkarDocQty || 1)
                      : order.rkbmType === "Bongkar"
                        ? order.rkbmBongkarDocQty || order.spotDocQty || 1
                        : order.rkbmMuatDocQty || order.spotDocQty || 1;
                  return (
                    <TR className="hover:bg-transparent">
                      <TD className="py-2.5 px-3 text-slate-600">2.009</TD>
                      <TD className="py-2.5 px-3 font-sans">
                        Fee Pengurusan Dokumen RKBM{" "}
                        {order.rkbmType ? `(${order.rkbmType})` : ""}
                      </TD>
                      <TD className="py-2.5 px-3 text-right">
                        {totalRkbmDocs} Dok
                      </TD>
                      <TD className="py-2.5 px-3 text-right">
                        {formatRupiah(
                          Math.round((order.rkbmFee || 0) / totalRkbmDocs),
                        )}
                      </TD>
                      <TD className="py-2.5 px-3 text-right font-semibold">
                        {formatRupiah(order.rkbmFee)}
                      </TD>
                    </TR>
                  );
                })()}

                {Boolean(order.pnbpBarangAmount) && (
                  <TR className="text-slate-600 hover:bg-transparent">
                    <TD className="py-2 px-3 text-slate-500">2.010</TD>
                    <TD className="py-2 px-3 font-sans italic">
                      Reimburse PNBP Jasa Barang ({order.activityType || "Domestik"})
                    </TD>
                    <TD className="py-2.5 px-3 text-right">
                      {tonase.toLocaleString("id-ID")} MT
                    </TD>
                    <TD className="py-2.5 px-3 text-right">-</TD>
                    <TD className="py-2.5 px-3 text-right">
                      {formatRupiah(order.pnbpBarangAmount)}
                    </TD>
                  </TR>
                )}

                {isPbm && Boolean(order.pnbpPengawasanAmount) && (
                  <TR className="text-slate-600 hover:bg-transparent">
                    <TD className="py-2 px-3 text-slate-500">2.010</TD>
                    <TD className="py-2 px-3 font-sans italic">
                      Reimburse PNBP Pengawasan Bongkar Muat (@ Rp{" "}
                      {pnbpRef.ratePengawasan.toLocaleString("id-ID")}/MT)
                    </TD>
                    <TD className="py-2 px-3 text-right">
                      {tonase.toLocaleString("id-ID")} MT
                    </TD>
                    <TD className="py-2 px-3 text-right">-</TD>
                    <TD className="py-2 px-3 text-right">
                      {formatRupiah(order.pnbpPengawasanAmount)}
                    </TD>
                  </TR>
                )}

                {Boolean(order.pnbpJasaPbmAmount) && (
                  <TR className="text-slate-600 hover:bg-transparent">
                    <TD className="py-2 px-3 text-slate-500">2.010</TD>
                    <TD className="py-2 px-3 font-sans italic">
                      Reimburse PNBP Jasa PBM (@ Rp{" "}
                      {pnbpRef.ratePbm.toLocaleString("id-ID")}/MT)
                    </TD>
                    <TD className="py-2 px-3 text-right">
                      {tonase.toLocaleString("id-ID")} MT
                    </TD>
                    <TD className="py-2 px-3 text-right">-</TD>
                    <TD className="py-2 px-3 text-right">
                      {formatRupiah(order.pnbpJasaPbmAmount)}
                    </TD>
                  </TR>
                )}

                {Boolean(order.pnbpAlatBeratAmount) && (
                  <TR className="text-slate-600 hover:bg-transparent">
                    <TD className="py-2 px-3 text-slate-500">2.010</TD>
                    <TD className="py-2 px-3 font-sans italic">
                      Reimburse PNBP Alat Berat
                    </TD>
                    <TD className="py-2 px-3 text-right">1 Paket</TD>
                    <TD className="py-2 px-3 text-right">-</TD>
                    <TD className="py-2 px-3 text-right">
                      {formatRupiah(order.pnbpAlatBeratAmount)}
                    </TD>
                  </TR>
                )}

                {/* Baris Jasa Kepabeanan */}
                {Boolean(order.kepabeananFee) && (
                  <TR className="hover:bg-transparent">
                    <TD className="py-2.5 px-3 text-slate-600">2.009</TD>
                    <TD className="py-2.5 px-3 font-sans">
                      Jasa Pengurusan Dokumen Kepabeanan (Customs Clearance)
                    </TD>
                    <TD className="py-2.5 px-3 text-right">1 Dokumen</TD>
                    <TD className="py-2.5 px-3 text-right">
                      {formatRupiah(order.kepabeananFee)}
                    </TD>
                    <TD className="py-2.5 px-3 text-right font-semibold">
                      {formatRupiah(order.kepabeananFee)}
                    </TD>
                  </TR>
                )}

                {/* Baris Jasa COO */}
                {Boolean(order.cooFee) && (
                  <TR className="hover:bg-transparent">
                    <TD className="py-2.5 px-3 text-slate-600">2.009</TD>
                    <TD className="py-2.5 px-3 font-sans">
                      Jasa Pengurusan Certificate of Origin (COO / SKA)
                    </TD>
                    <TD className="py-2.5 px-3 text-right">1 Dokumen</TD>
                    <TD className="py-2.5 px-3 text-right">
                      {formatRupiah(order.cooFee)}
                    </TD>
                    <TD className="py-2.5 px-3 text-right font-semibold">
                      {formatRupiah(order.cooFee)}
                    </TD>
                  </TR>
                )}

                {/* Baris Jasa Fender (Kode 1003) */}
                {isFenderMooring && Boolean(order.fenderFee) && (
                  <TR className="hover:bg-transparent">
                    <TD className="py-2.5 px-3 text-slate-600">1003</TD>
                    <TD className="py-2.5 px-3 font-sans">
                      Jasa Fender
                    </TD>
                    <TD className="py-2.5 px-3 text-right">
                      {tonase > 0 && order.chargeUnit !== "/Lumpsum"
                        ? `${tonase.toLocaleString("id-ID")} MT`
                        : "1 Paket"}
                    </TD>
                    <TD className="py-2.5 px-3 text-right">
                      {tonase > 0 &&
                      order.chargeUnit !== "/Lumpsum" &&
                      (order.fenderFee || 0) / tonase <= 5000
                        ? formatRupiah(Math.round((order.fenderFee || 0) / tonase))
                        : formatRupiah(order.fenderFee)}
                    </TD>
                    <TD className="py-2.5 px-3 text-right font-semibold">
                      {formatRupiah(order.fenderFee)}
                    </TD>
                  </TR>
                )}

                {/* Baris Jasa Mooring (Kode 1002) */}
                {isFenderMooring && Boolean(order.mooringFee) && (
                  <TR className="hover:bg-transparent">
                    <TD className="py-2.5 px-3 text-slate-600">1002</TD>
                    <TD className="py-2.5 px-3 font-sans">
                      Jasa Mooring
                    </TD>
                    <TD className="py-2.5 px-3 text-right">
                      {tonase > 0 && order.chargeUnit !== "/Lumpsum"
                        ? `${tonase.toLocaleString("id-ID")} MT`
                        : "1 Paket"}
                    </TD>
                    <TD className="py-2.5 px-3 text-right">
                      {tonase > 0 &&
                      order.chargeUnit !== "/Lumpsum" &&
                      (order.mooringFee || 0) / tonase <= 5000
                        ? formatRupiah(Math.round((order.mooringFee || 0) / tonase))
                        : formatRupiah(order.mooringFee)}
                    </TD>
                    <TD className="py-2.5 px-3 text-right font-semibold">
                      {formatRupiah(order.mooringFee)}
                    </TD>
                  </TR>
                )}

                {/* Baris Fender & Mooring Paket Gabungan */}
                {isFenderMooring &&
                  !order.fenderFee &&
                  !order.mooringFee &&
                  Boolean(order.fenderMooringFee) && (
                    <TR className="hover:bg-transparent">
                      <TD className="py-2.5 px-3 text-slate-600">1002/1003</TD>
                      <TD className="py-2.5 px-3 font-sans">
                        Jasa Fender & Mooring Kapal
                      </TD>
                      <TD className="py-2.5 px-3 text-right">1 Paket</TD>
                      <TD className="py-2.5 px-3 text-right">
                        {formatRupiah(order.fenderMooringFee)}
                      </TD>
                      <TD className="py-2.5 px-3 text-right font-semibold">
                        {formatRupiah(order.fenderMooringFee)}
                      </TD>
                    </TR>
                  )}
              </TBody>
            </table>
          </TableCard>

          {/* Rekap Total & Terbilang */}
          <div className="space-y-3">
            <div className="flex justify-end">
              {/* Di kotak rekap total bawah InvoiceSlipModal.tsx */}
              <div className="w-80 space-y-2 text-xs font-mono">
                <div className="p-2 bg-slate-50 rounded border border-slate-200 space-y-1">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal Jasa:</span>
                    <span>{formatRupiah(subtotalJasa)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>PPN 11%:</span>
                    <span>{formatRupiah(ppn)}</span>
                  </div>
                  {pph23 > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span>PPh 23 (2%):</span>
                      <span>-{formatRupiah(pph23)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-slate-800 pt-1 border-t border-slate-200">
                    <span>Total Jasa & Pajak:</span>
                    <span>{formatRupiah(subtotalJasa + ppn - pph23)}</span>
                  </div>
                </div>

                <div className="p-2 bg-blue-50/60 rounded border border-blue-200 space-y-1 text-blue-900">
                  {order.noDebitNote && (
                    <div className="flex justify-between text-[10.5px] font-bold text-blue-800 border-b border-blue-200 pb-1">
                      <span>No. Debit Note:</span>
                      <span>{order.noDebitNote}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-600">
                    <span>PNBP Barang:</span>
                    <span>{formatRupiah(order.pnbpBarangAmount || 0)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>PNBP Pengawasan:</span>
                    <span>{formatRupiah(order.pnbpPengawasanAmount || 0)}</span>
                  </div>
                  {Boolean(order.pnbpJasaPbmAmount) && (
                    <div className="flex justify-between text-slate-600">
                      <span>PNBP Jasa PBM:</span>
                      <span>{formatRupiah(order.pnbpJasaPbmAmount || 0)}</span>
                    </div>
                  )}
                  {Boolean(order.pnbpAlatBeratAmount) && (
                    <div className="flex justify-between text-slate-600">
                      <span>PNBP Alat Berat:</span>
                      <span>{formatRupiah(order.pnbpAlatBeratAmount || 0)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold pt-1 border-t border-blue-200">
                    <span>Total Reimbursement:</span>
                    <span>{formatRupiah(totalPnbp)}</span>
                  </div>
                </div>

                <div className="flex justify-between text-sm font-black text-slate-900 pt-1.5 border-t-2 border-slate-900">
                  <span>Grand Total Faktur:</span>
                  <span className="text-emerald-700">
                    {formatRupiah(grandTotal)}
                  </span>
                </div>
              </div>
            </div>

            {/* Terbilang */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs italic">
              <span className="text-slate-500 not-italic font-bold block mb-0.5">
                Terbilang:
              </span>
              <span className="text-slate-700 font-medium capitalize">
                # {angkaTerbilang(grandTotal)} Rupiah #
              </span>
            </div>

            {/* Footer Bank & Tanda Tangan Resmi (GSB / ALI) */}
            <div className="pt-4 mt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="space-y-1 text-slate-700">
                <span className="text-[10.5px] font-bold uppercase text-slate-400 block mb-1">
                  Informasi Pembayaran (Transfer Bank):
                </span>
                <div className="grid grid-cols-[95px_1fr] gap-y-0.5 font-mono text-[11px]">
                  <span className="text-slate-500 font-sans">Nama</span>
                  <span className="font-semibold">
                    : {isGsbEntity ? "PT Gapura Segara Borneo" : "PT Armada Logistik Indonesia"}
                  </span>
                  <span className="text-slate-500 font-sans">Bank</span>
                  <span>: BRI</span>
                  <span className="text-slate-500 font-sans">No. Rek</span>
                  <span className="font-bold text-slate-900">
                    : {isGsbEntity ? "05200.1000.330.562" : "03790.1001.608.303"}
                  </span>
                  <span className="text-slate-500 font-sans">Alamat Bank</span>
                  <span className="font-sans">
                    : {isGsbEntity ? "KCP Sunrise Garden Jakarta" : "KC Jakarta Daan Mogot"}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end justify-between text-center sm:pr-4">
                <span className="text-slate-500 font-medium text-[11px]">
                  Approved By
                </span>
                <div className="h-12" />
                <div className="border-t border-slate-800 pt-1 px-4">
                  <span className="font-bold text-slate-900">
                    {isGsbEntity ? "Eva Ari" : "Veronika Rettob"}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-center text-[10.5px] italic font-semibold text-slate-400 pt-2">
              Coal Logistics Solution
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
