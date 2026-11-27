import { DollarSign, Plus, Trash2, MapPin } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { Input, NumberInput, Select } from "@/components/forms";
import type { ContractRateModalProps } from "@/types/master/master-data";
import type { ContractLocationRate } from "@/types/finance/financeTypes";

export const ContractRateModal = ({
  isOpen,
  editingContract,
  customers,
  contractForm,
  onFormChange,
  onSave,
  onClose,
}: ContractRateModalProps) => {
  if (!isOpen) {
    return null;
  }

  // Poin 1 MOM 16 Nov: Default selalu fallback ke LAYANAN PBM jika falsy
  const isPbm = !contractForm.service || contractForm.service === "LAYANAN PBM";
  const isRkbm = contractForm.service?.includes("RKBM");
  const isFenderMooring =
    contractForm.service?.includes("FENDER") ||
    contractForm.service?.includes("MOORING");
  const isCustoms =
    contractForm.service?.includes("KEPABEANAN") ||
    contractForm.service?.includes("COO");

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={DollarSign}
      title={
        editingContract
          ? "Edit Tarif Kontrak Customer"
          : "Tambah Tarif Kontrak Baru"
      }
      maxWidth="2xl">
      <form onSubmit={onSave} className="p-5 space-y-4 text-xs">
        {/* Poin 3 MOM 16 Nov: Input No Kontrak Manual */}
        <div className="p-3 bg-red-50/40 border border-red-200/80 rounded-xl space-y-2">
          <Input
            required
            label="Nomor Kontrak *"
            placeholder="Contoh: CTR/GDS-PTB/XI/2026/001"
            value={contractForm.contractNo || ""}
            onChange={(e) =>
              onFormChange({
                ...contractForm,
                contractNo: e.target.value,
              })
            }
          />
          <span className="text-[11px] text-slate-500 block">
            Nomor kontrak wajib diisi manual sebelum menentukan tarif layanan.
          </span>
        </div>

        {/* Customer Info */}
        {editingContract ? (
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10.5px] text-slate-400 block font-medium">
                Customer:
              </span>
              <span className="text-sm font-bold text-slate-900 block">
                {contractForm.customerName}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10.5px] text-slate-400 block font-medium">
                Kode Customer:
              </span>
              <span className="text-xs font-mono font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                {contractForm.customerId || editingContract.customerId}
              </span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              required
              label="Customer"
              value={contractForm.customerName}
              onChange={(e) => {
                const name = e.target.value;
                const matched = customers.find(
                  (c) => c.nama === name || c.namaLengkap === name,
                );
                onFormChange({
                  ...contractForm,
                  customerName: name,
                  customerId: matched
                    ? matched.kode
                    : name.toUpperCase().slice(0, 4),
                });
              }}
              options={[
                { label: "Pilih Customer", value: "" },
                ...customers.map((c) => ({
                  label: c.namaLengkap
                    ? `${c.nama} - ${c.namaLengkap} (${c.kode})`
                    : `${c.nama} (${c.kode})`,
                  value: c.nama,
                })),
              ]}
            />

            <Input
              label="Kode Singkatan Customer"
              placeholder="Contoh: PTB / CEP"
              value={contractForm.customerId}
              onChange={(e) =>
                onFormChange({
                  ...contractForm,
                  customerId: e.target.value.toUpperCase(),
                })
              }
              className="uppercase"
            />
          </div>
        )}

        {/* End Customer (End User Default untuk Auto-Fill Job Sales - MOM 25 Nov Poin 9) */}
        <Select
          label="End Customer"
          value={contractForm.endCustomer || ""}
          onChange={(e) =>
            onFormChange({ ...contractForm, endCustomer: e.target.value })
          }
          options={[
            {
              label: "— Tidak ditentukan / Isi manual di Sales —",
              value: "Pilih End Customer",
            },
            ...customers.map((c) => ({
              label: c.namaLengkap
                ? `${c.nama} - ${c.namaLengkap} (${c.kode})`
                : `${c.nama} (${c.kode})`,
              value: c.nama,
            })),
          ]}
        />

        {/* Poin 5 MOM 16 Nov: Masa Berlaku Kontrak */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
          <span className="font-bold text-slate-800 block">
            Masa Berlaku Kontrak
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Tanggal Mulai Kontrak
              </label>
              <input
                type="date"
                required
                value={contractForm.startDate || ""}
                onChange={(e) =>
                  onFormChange({ ...contractForm, startDate: e.target.value })
                }
                className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 cursor-pointer pb-2">
                <input
                  type="checkbox"
                  checked={contractForm.isPermanent ?? true}
                  onChange={(e) =>
                    onFormChange({
                      ...contractForm,
                      isPermanent: e.target.checked,
                      endDate: e.target.checked ? "" : contractForm.endDate,
                    })
                  }
                  className="rounded border-slate-300 text-red-600 focus:ring-red-500"
                />
                <span className="text-xs font-medium text-slate-700">
                  Berlaku Selamanya (Tanpa Batas Akhir)
                </span>
              </label>

              {!contractForm.isPermanent && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Tanggal Selesai Kontrak
                  </label>
                  <input
                    type="date"
                    required={!contractForm.isPermanent}
                    value={contractForm.endDate || ""}
                    onChange={(e) =>
                      onFormChange({ ...contractForm, endDate: e.target.value })
                    }
                    className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-red-500"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Pemilihan Layanan & Satuan Tagihan */}
        <div
          className={`grid grid-cols-1 ${
            !isFenderMooring ? "sm:grid-cols-2" : ""
          } gap-3`}>
          <Select
            label="Layanan"
            value={contractForm.service || "LAYANAN PBM"}
            onChange={(e) =>
              onFormChange({
                ...contractForm,
                service: e.target.value,
                locationRates:
                  contractForm.locationRates &&
                  contractForm.locationRates.length > 0
                    ? contractForm.locationRates
                    : [{ id: `LOC-${Date.now()}`, location: "" }],
              })
            }
            options={[
              { label: "LAYANAN PBM", value: "LAYANAN PBM" },
              {
                label: "LAYANAN RKBM MUAT/BONGKAR/MUAT & BONGKAR",
                value: "LAYANAN RKBM MUAT/BONGKAR/MUAT & BONGKAR",
              },
              {
                label: "LAYANAN JASA FENDER & MOORING",
                value: "LAYANAN JASA FENDER & MOORING",
              },
              {
                label: "JASA PENGAWASAN KEPABEANAN & COO",
                value: "JASA PENGAWASAN KEPABEANAN & COO",
              },
            ]}
          />

          {!isFenderMooring && (
            <Select
              label="Satuan Tagihan Kontrak (MOM 25 Nov Poin 1)"
              value={
                contractForm.chargeUnit || contractForm.contractBasis || "/MT"
              }
              onChange={(e) =>
                onFormChange({
                  ...contractForm,
                  chargeUnit: e.target.value,
                  contractBasis: e.target.value as
                    | "/MT"
                    | "/Document"
                    | "/Lumpsum",
                })
              }
              options={[
                { label: "Per Metrik Ton (/MT) - DSR", value: "/MT" },
                {
                  label: "Per Dokumen (/Document) - Flat/Berkas",
                  value: "/Document",
                },
                {
                  label: "Borongan Tetap (/Lumpsum) - Paket",
                  value: "/Lumpsum",
                },
              ]}
            />
          )}
        </div>

        {/* Seksi Fender & Mooring (Tanpa skema per lokasi) */}
        {isFenderMooring && (
          <div className="p-3 bg-cyan-50/50 border border-cyan-200 rounded-xl space-y-3">
            <span className="font-bold text-cyan-900 block">
              Tarif Layanan Jasa Fender &amp; Mooring
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NumberInput
                label="Biaya Jasa Fender (Rp)"
                placeholder="Contoh: 5.000.000"
                prefix="Rp"
                value={contractForm.fenderFee}
                onChange={(val) =>
                  onFormChange({ ...contractForm, fenderFee: val })
                }
              />
              <NumberInput
                label="Biaya Jasa Mooring (Rp)"
                placeholder="Contoh: 3.000.000"
                prefix="Rp"
                value={contractForm.mooringFee}
                onChange={(val) =>
                  onFormChange({ ...contractForm, mooringFee: val })
                }
              />
            </div>
            <span className="text-[11px] text-slate-500 italic block">
              Catatan: Layanan Fender &amp; Mooring tidak menggunakan skema tarif
              per lokasi maupun satuan charge khusus.
            </span>
          </div>
        )}

        {/* Skema Tarif Per Lokasi Terpadu untuk PBM, RKBM, dan Kepabeanan & COO */}
        {!isFenderMooring && (
          <div
            className={`p-3 border rounded-xl space-y-3 ${
              isPbm
                ? "bg-emerald-50/40 border-emerald-200"
                : isRkbm
                  ? "bg-amber-50/40 border-amber-200"
                  : "bg-indigo-50/40 border-indigo-200"
            }`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                  <MapPin className="w-3.5 h-3.5 text-red-600" />
                  {isPbm
                    ? "Tarif Jasa PBM Berdasarkan Lokasi"
                    : isRkbm
                      ? "Tarif Dokumen RKBM Berdasarkan Lokasi"
                      : "Tarif Kepabeanan & COO Berdasarkan Lokasi"}
                </span>
                <span className="text-[11px] text-slate-600 block">
                  Isi lokasi pelabuhan dan nominal tarifnya (isi 0 jika gratis). Klik Tambah Lokasi bila harga berbeda di lokasi lain.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextLoc: ContractLocationRate = {
                    id: `LOC-${Date.now()}`,
                    location: "",
                  };
                  onFormChange({
                    ...contractForm,
                    locationRates: [
                      ...(contractForm.locationRates || []),
                      nextLoc,
                    ],
                  });
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg cursor-pointer">
                <Plus className="w-3 h-3" />
                Tambah Lokasi
              </button>
            </div>

            <datalist id="contract-location-options">
              <option value="Muara Berau" />
              <option value="Muara Jawa" />
              <option value="Jetty CEP" />
              <option value="Jetty ADP" />
              <option value="Samarinda" />
              <option value="Balikpapan" />
              <option value="Semua Lokasi" />
            </datalist>

            {(contractForm.locationRates &&
            contractForm.locationRates.length > 0
              ? contractForm.locationRates
              : [{ id: "LOC-1", location: contractForm.location || "" }]
            ).map((locRate, idx, list) => {
              const updateLoc = (patch: Partial<ContractLocationRate>) => {
                const updated = list.map((item, i) =>
                  i === idx ? { ...item, ...patch } : item,
                );
                onFormChange({ ...contractForm, locationRates: updated });
              };
              return (
                <div
                  key={locRate.id || idx}
                  className="p-3 bg-white border border-slate-200 rounded-xl space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-500 shrink-0">
                      Lokasi #{idx + 1}
                    </span>
                    <input
                      type="text"
                      required
                      list="contract-location-options"
                      placeholder="Pilih atau ketik lokasi (cth: Muara Berau, Jambi, Semua Lokasi)"
                      value={locRate.location}
                      onChange={(e) => updateLoc({ location: e.target.value })}
                      className="flex-1 text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-semibold text-slate-800"
                    />
                    {list.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          onFormChange({
                            ...contractForm,
                            locationRates: list.filter((_, i) => i !== idx),
                          })
                        }
                        title="Hapus lokasi"
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {isPbm && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <NumberInput
                        label="Tarif per MT (Rp)"
                        placeholder="Contoh: 11000"
                        prefix="Rp"
                        value={locRate.pbmRatePerTon}
                        onChange={(val) => updateLoc({ pbmRatePerTon: val })}
                      />
                      <NumberInput
                        label="Tarif per Dokumen (Rp)"
                        placeholder="Contoh: 500000"
                        prefix="Rp"
                        value={locRate.pbmRatePerDoc}
                        onChange={(val) => updateLoc({ pbmRatePerDoc: val })}
                      />
                      <NumberInput
                        label="Tarif Lumpsum (Rp)"
                        placeholder="Contoh: 25000000"
                        prefix="Rp"
                        value={locRate.pbmRateLumpsum}
                        onChange={(val) => updateLoc({ pbmRateLumpsum: val })}
                      />
                    </div>
                  )}

                  {isRkbm && (
                    <div className="space-y-2.5">
                      <div className="p-2 bg-amber-50/40 border border-amber-200/80 rounded-lg space-y-1.5">
                        <span className="text-[11px] font-semibold text-amber-950 block">
                          Tarif RKBM Bongkar
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <NumberInput
                            label="Bongkar per MT (Rp)"
                            placeholder="Contoh: 50 (0 jika gratis)"
                            prefix="Rp"
                            value={locRate.rkbmBongkarPerTon}
                            onChange={(val) =>
                              updateLoc({ rkbmBongkarPerTon: val })
                            }
                          />
                          <NumberInput
                            label="Bongkar per Dokumen (Rp)"
                            placeholder="Contoh: 500000"
                            prefix="Rp"
                            value={locRate.rkbmBongkarPerDoc}
                            onChange={(val) =>
                              updateLoc({ rkbmBongkarPerDoc: val })
                            }
                          />
                          <NumberInput
                            label="Bongkar Lumpsum (Rp)"
                            placeholder="Contoh: 15000000"
                            prefix="Rp"
                            value={locRate.rkbmBongkarLumpsum}
                            onChange={(val) =>
                              updateLoc({ rkbmBongkarLumpsum: val })
                            }
                          />
                        </div>
                      </div>

                      <div className="p-2 bg-amber-50/40 border border-amber-200/80 rounded-lg space-y-1.5">
                        <span className="text-[11px] font-semibold text-amber-950 block">
                          Tarif RKBM Muat
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <NumberInput
                            label="Muat per MT (Rp)"
                            placeholder="Contoh: 250 (0 jika gratis)"
                            prefix="Rp"
                            value={locRate.rkbmMuatPerTon}
                            onChange={(val) =>
                              updateLoc({ rkbmMuatPerTon: val })
                            }
                          />
                          <NumberInput
                            label="Muat per Dokumen (Rp)"
                            placeholder="Contoh: 350000"
                            prefix="Rp"
                            value={locRate.rkbmMuatPerDoc}
                            onChange={(val) =>
                              updateLoc({ rkbmMuatPerDoc: val })
                            }
                          />
                          <NumberInput
                            label="Muat Lumpsum (Rp)"
                            placeholder="Contoh: 15000000"
                            prefix="Rp"
                            value={locRate.rkbmMuatLumpsum}
                            onChange={(val) =>
                              updateLoc({ rkbmMuatLumpsum: val })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {isCustoms && (
                    <div className="space-y-2.5">
                      <div className="p-2 bg-indigo-50/40 border border-indigo-200/80 rounded-lg space-y-1.5">
                        <span className="text-[11px] font-semibold text-indigo-950 block">
                          Tarif Pengawasan Kepabeanan
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <NumberInput
                            label="Kepabeanan per MT (Rp)"
                            placeholder="Contoh: 100"
                            prefix="Rp"
                            value={locRate.kepabeananPerTon}
                            onChange={(val) =>
                              updateLoc({ kepabeananPerTon: val })
                            }
                          />
                          <NumberInput
                            label="Kepabeanan per Dokumen (Rp)"
                            placeholder="Contoh: 12000000"
                            prefix="Rp"
                            value={locRate.kepabeananFee}
                            onChange={(val) =>
                              updateLoc({ kepabeananFee: val })
                            }
                          />
                          <NumberInput
                            label="Kepabeanan Lumpsum (Rp)"
                            placeholder="Contoh: 20000000"
                            prefix="Rp"
                            value={locRate.kepabeananLumpsum}
                            onChange={(val) =>
                              updateLoc({ kepabeananLumpsum: val })
                            }
                          />
                        </div>
                      </div>

                      <div className="p-2 bg-indigo-50/40 border border-indigo-200/80 rounded-lg space-y-1.5">
                        <span className="text-[11px] font-semibold text-indigo-950 block">
                          Tarif Penerbitan COO
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <NumberInput
                            label="COO per MT (Rp)"
                            placeholder="Contoh: 50"
                            prefix="Rp"
                            value={locRate.cooPerTon}
                            onChange={(val) => updateLoc({ cooPerTon: val })}
                          />
                          <NumberInput
                            label="COO per Dokumen (Rp)"
                            placeholder="Contoh: 2000000"
                            prefix="Rp"
                            value={locRate.cooFee}
                            onChange={(val) => updateLoc({ cooFee: val })}
                          />
                          <NumberInput
                            label="COO Lumpsum (Rp)"
                            placeholder="Contoh: 5000000"
                            prefix="Rp"
                            value={locRate.cooLumpsum}
                            onChange={(val) => updateLoc({ cooLumpsum: val })}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Catatan (Poin 4 MOM 16 Nov: Status dihapus dari input, otomatis Aktif) */}
        <div>
          <Input
            label="Catatan Kontrak / Referensi MOM"
            placeholder="Contoh: MOM 16 Nov 2026 - Muara Berau"
            value={contractForm.notes}
            onChange={(e) =>
              onFormChange({
                ...contractForm,
                notes: e.target.value,
              })
            }
          />
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" type="submit">
            Simpan Tarif Kontrak
          </Button>
        </div>
      </form>
    </Modal>
  );
};
