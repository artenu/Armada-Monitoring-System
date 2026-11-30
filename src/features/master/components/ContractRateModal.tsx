import { useState, useEffect, useRef, useCallback } from "react";
import {
  DollarSign,
  Plus,
  Trash2,
  MapPin,
  ArrowLeftRight,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { Input, NumberInput, Select } from "@/components/forms";
import { formatRupiah } from "@/utils/formatters";
import {
  DEFAULT_USD_IDR_RATE,
  fetchLiveUsdToIdr,
  type LiveExchangeRateResult,
} from "@/lib/exchange-rate";
import type { ContractRateModalProps } from "@/types/master/master-data";
import type { ContractLocationRate } from "@/types/finance/financeTypes";

const DEFAULT_USD_RATE = DEFAULT_USD_IDR_RATE;

const formatUsdAmount = (val: number): string =>
  `$ ${val.toLocaleString("en-US", {
    minimumFractionDigits: val % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 4,
  })}`;

interface CurrencyRateInputProps {
  label: string;
  currency?: "IDR" | "USD";
  placeholderIdr: string;
  placeholderUsd: string;
  value?: number;
  onChange: (val: number | undefined) => void;
}

const CurrencyRateInput = ({
  label,
  currency,
  placeholderIdr,
  placeholderUsd,
  value,
  onChange,
}: CurrencyRateInputProps) => {
  const unitSuffix = currency === "USD" ? "(USD)" : currency === "IDR" ? "(Rp)" : "";
  if (!currency) {
    return (
      <Input
        type="number"
        disabled
        label={label}
        placeholder="Pilih mata uang dulu"
        value=""
        onChange={() => undefined}
      />
    );
  }
  if (currency === "USD") {
    return (
      <Input
        type="number"
        step="any"
        min={0}
        label={`${label} ${unitSuffix}`}
        badgeText="USD"
        placeholder={placeholderUsd}
        value={value === undefined || Number.isNaN(value) ? "" : String(value)}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === "") {
            onChange(undefined);
            return;
          }
          const parsed = Number(raw);
          if (!Number.isNaN(parsed) && parsed >= 0) {
            onChange(parsed);
          }
        }}
        className="font-mono"
      />
    );
  }
  return (
    <NumberInput
      label={`${label} ${unitSuffix}`}
      placeholder={placeholderIdr}
      prefix="Rp"
      value={value}
      onChange={onChange}
    />
  );
};

interface ConverterEntry {
  label: string;
  value?: number;
}

const RateCurrencyConverterBox = ({
  currency,
  exchangeRate,
  onExchangeRateChange,
  onRefreshLiveRate,
  isLoadingLiveRate,
  liveRateInfo,
  entries,
}: {
  currency?: "IDR" | "USD";
  exchangeRate: number;
  onExchangeRateChange: (rate: number | undefined) => void;
  onRefreshLiveRate: () => void;
  isLoadingLiveRate: boolean;
  liveRateInfo: LiveExchangeRateResult | null;
  entries: ConverterEntry[];
}) => {
  if (!currency) {
    return null;
  }

  const effectiveKurs = exchangeRate > 0 ? exchangeRate : DEFAULT_USD_RATE;
  const filledEntries = entries.filter(
    (entry) => entry.value !== undefined && !Number.isNaN(entry.value),
  );
  const isUsd = currency === "USD";

  return (
    <div
      className={`mt-2 p-2.5 rounded-lg border text-[11px] space-y-2 ${
        isUsd
          ? "bg-blue-50/70 border-blue-200 text-blue-950"
          : "bg-slate-50 border-slate-200 text-slate-800"
      }`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-bold flex items-center gap-1.5">
            <ArrowLeftRight
              className={`w-3.5 h-3.5 ${isUsd ? "text-blue-600" : "text-emerald-600"}`}
            />
            {isUsd
              ? "Konverter Otomatis ke Rupiah (USD → IDR)"
              : "Konverter Otomatis ke Dollar (IDR → USD)"}
          </span>
          {liveRateInfo && (
            <span className="text-[10px] text-slate-500 block mt-0.5">
              {isLoadingLiveRate
                ? "Mengambil kurs USD real-time..."
                : liveRateInfo.isLive
                  ? `Kurs live · ${liveRateInfo.source} (Rp ${liveRateInfo.rate.toLocaleString("id-ID")})`
                  : `${liveRateInfo.source} (gunakan input manual)`}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10.5px] text-slate-500 font-medium">
            Kurs 1 USD:
          </span>
          <div className="w-28">
            <NumberInput
              prefix="Rp"
              placeholder="16.000"
              value={exchangeRate}
              onChange={onExchangeRateChange}
              className="py-1 text-[11px]"
            />
          </div>
          <button
            type="button"
            onClick={onRefreshLiveRate}
            disabled={isLoadingLiveRate}
            title="Sinkronkan kurs USD → IDR real-time saat ini"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-60 cursor-pointer">
            <RefreshCw
              className={`w-3 h-3 ${isLoadingLiveRate ? "animate-spin text-blue-600" : "text-slate-600"}`}
            />
            <span>Live</span>
          </button>
        </div>
      </div>

      {filledEntries.length === 0 ? (
        <span className="text-[10.5px] text-slate-500 italic block">
          {isUsd
            ? "Isi nominal tarif USD di atas untuk melihat hasil konversi ke Rupiah."
            : "Isi nominal tarif Rupiah di atas untuk melihat hasil konversi ke Dollar (USD)."}
        </span>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {filledEntries.map((entry) => {
            const val = entry.value || 0;
            const convertedText = isUsd
              ? formatRupiah(Math.round(val * effectiveKurs))
              : formatUsdAmount(Number((val / effectiveKurs).toFixed(4)));
            const sourceText = isUsd ? formatUsdAmount(val) : formatRupiah(val);
            return (
              <div
                key={entry.label}
                className="px-2.5 py-1.5 rounded-md bg-white border border-slate-200/80 flex flex-col">
                <span className="text-[10px] text-slate-500 font-medium">
                  {entry.label} ({sourceText})
                </span>
                <span
                  className={`font-mono font-bold text-xs ${
                    isUsd ? "text-blue-700" : "text-emerald-700"
                  }`}>
                  ≈ {convertedText}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const ContractRateModal = ({
  isOpen,
  editingContract,
  customers,
  contractForm,
  onFormChange,
  onSave,
  onClose,
}: ContractRateModalProps) => {
  const [liveRateInfo, setLiveRateInfo] =
    useState<LiveExchangeRateResult | null>(null);
  const [isLoadingLiveRate, setIsLoadingLiveRate] = useState(false);

  const latestFormRef = useRef(contractForm);
  const latestOnChangeRef = useRef(onFormChange);
  useEffect(() => {
    latestFormRef.current = contractForm;
    latestOnChangeRef.current = onFormChange;
  }, [contractForm, onFormChange]);

  const syncLiveRate = useCallback(
    async (forceRefresh = false, applyToForm = true) => {
      setIsLoadingLiveRate(true);
      try {
        const res = await fetchLiveUsdToIdr(forceRefresh);
        setLiveRateInfo(res);
        if (applyToForm && res.isLive) {
          latestOnChangeRef.current({
            ...latestFormRef.current,
            usdExchangeRate: res.rate,
          });
        }
      } finally {
        setIsLoadingLiveRate(false);
      }
    },
    [],
  );

  // Auto-detect kurs USD -> IDR real-time setiap modal dibuka (tanpa menimpa kurs tersimpan saat edit)
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    let active = true;
    const shouldAutoApply =
      !editingContract || !editingContract.usdExchangeRate;
    void fetchLiveUsdToIdr(false).then((res) => {
      if (!active) {
        return;
      }
      setLiveRateInfo(res);
      if (shouldAutoApply && res.isLive) {
        latestOnChangeRef.current({
          ...latestFormRef.current,
          usdExchangeRate: res.rate,
        });
      }
    });
    return () => {
      active = false;
    };
  }, [isOpen, editingContract]);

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
  const selectedCurrency = contractForm.currency;
  const exchangeRate = contractForm.usdExchangeRate ?? DEFAULT_USD_RATE;
  const handleExchangeRateChange = (val: number | undefined) =>
    onFormChange({ ...contractForm, usdExchangeRate: val });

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
            {/* Validasi Pilihan Mata Uang USD vs Rupiah (Wajib dipilih sebelum isi tarif) */}
            <div className="p-2.5 bg-white border border-slate-200 rounded-xl space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-slate-900 block text-xs">
                    Mata Uang Tarif Kontrak (Wajib){" "}
                    <span className="text-red-500">*</span>
                  </span>
                  <span className="text-[10.5px] text-slate-500 block">
                    Pilih validasi mata uang Rupiah (IDR) atau Dollar (USD)
                    untuk mengisi harga per MT, per Dokumen, dan Lumpsum.
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onFormChange({ ...contractForm, currency: "IDR" })
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      selectedCurrency === "IDR"
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs"
                        : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                    }`}>
                    Rp Rupiah (IDR)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onFormChange({
                        ...contractForm,
                        currency: "USD",
                        usdExchangeRate:
                          contractForm.usdExchangeRate || DEFAULT_USD_RATE,
                      })
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      selectedCurrency === "USD"
                        ? "bg-blue-600 text-white border-blue-600 shadow-2xs"
                        : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                    }`}>
                    $ Dollar (USD)
                  </button>
                </div>
              </div>
              {!selectedCurrency && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-red-600 bg-red-50 px-2.5 py-1.5 rounded-lg border border-red-200">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Validasi wajib: pilih Rupiah (IDR) atau Dollar (USD) terlebih
                    dahulu untuk membuka input tarif dan konverter otomatis.
                  </span>
                </div>
              )}
            </div>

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
                    <div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <CurrencyRateInput
                          label="Tarif per MT"
                          currency={selectedCurrency}
                          placeholderIdr="Contoh: 11000"
                          placeholderUsd="Contoh: 0.75"
                          value={locRate.pbmRatePerTon}
                          onChange={(val) => updateLoc({ pbmRatePerTon: val })}
                        />
                        <CurrencyRateInput
                          label="Tarif per Dokumen"
                          currency={selectedCurrency}
                          placeholderIdr="Contoh: 500000"
                          placeholderUsd="Contoh: 35"
                          value={locRate.pbmRatePerDoc}
                          onChange={(val) => updateLoc({ pbmRatePerDoc: val })}
                        />
                        <CurrencyRateInput
                          label="Tarif Lumpsum"
                          currency={selectedCurrency}
                          placeholderIdr="Contoh: 25000000"
                          placeholderUsd="Contoh: 1500"
                          value={locRate.pbmRateLumpsum}
                          onChange={(val) => updateLoc({ pbmRateLumpsum: val })}
                        />
                      </div>
                      <RateCurrencyConverterBox
                        currency={selectedCurrency}
                        exchangeRate={exchangeRate}
                        onExchangeRateChange={handleExchangeRateChange}
                        onRefreshLiveRate={() => void syncLiveRate(true, true)}
                        isLoadingLiveRate={isLoadingLiveRate}
                        liveRateInfo={liveRateInfo}
                        entries={[
                          { label: "Per MT", value: locRate.pbmRatePerTon },
                          { label: "Per Dokumen", value: locRate.pbmRatePerDoc },
                          { label: "Lumpsum", value: locRate.pbmRateLumpsum },
                        ]}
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
                          <CurrencyRateInput
                            label="Bongkar per MT"
                            currency={selectedCurrency}
                            placeholderIdr="Contoh: 50 (0 jika gratis)"
                            placeholderUsd="Contoh: 0.05"
                            value={locRate.rkbmBongkarPerTon}
                            onChange={(val) =>
                              updateLoc({ rkbmBongkarPerTon: val })
                            }
                          />
                          <CurrencyRateInput
                            label="Bongkar per Dokumen"
                            currency={selectedCurrency}
                            placeholderIdr="Contoh: 500000"
                            placeholderUsd="Contoh: 35"
                            value={locRate.rkbmBongkarPerDoc}
                            onChange={(val) =>
                              updateLoc({ rkbmBongkarPerDoc: val })
                            }
                          />
                          <CurrencyRateInput
                            label="Bongkar Lumpsum"
                            currency={selectedCurrency}
                            placeholderIdr="Contoh: 15000000"
                            placeholderUsd="Contoh: 950"
                            value={locRate.rkbmBongkarLumpsum}
                            onChange={(val) =>
                              updateLoc({ rkbmBongkarLumpsum: val })
                            }
                          />
                        </div>
                        <RateCurrencyConverterBox
                          currency={selectedCurrency}
                          exchangeRate={exchangeRate}
                          onExchangeRateChange={handleExchangeRateChange}
                          onRefreshLiveRate={() =>
                            void syncLiveRate(true, true)
                          }
                          isLoadingLiveRate={isLoadingLiveRate}
                          liveRateInfo={liveRateInfo}
                          entries={[
                            {
                              label: "Bongkar /MT",
                              value: locRate.rkbmBongkarPerTon,
                            },
                            {
                              label: "Bongkar /Doc",
                              value: locRate.rkbmBongkarPerDoc,
                            },
                            {
                              label: "Bongkar Lumpsum",
                              value: locRate.rkbmBongkarLumpsum,
                            },
                          ]}
                        />
                      </div>

                      <div className="p-2 bg-amber-50/40 border border-amber-200/80 rounded-lg space-y-1.5">
                        <span className="text-[11px] font-semibold text-amber-950 block">
                          Tarif RKBM Muat
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <CurrencyRateInput
                            label="Muat per MT"
                            currency={selectedCurrency}
                            placeholderIdr="Contoh: 250 (0 jika gratis)"
                            placeholderUsd="Contoh: 0.05"
                            value={locRate.rkbmMuatPerTon}
                            onChange={(val) =>
                              updateLoc({ rkbmMuatPerTon: val })
                            }
                          />
                          <CurrencyRateInput
                            label="Muat per Dokumen"
                            currency={selectedCurrency}
                            placeholderIdr="Contoh: 350000"
                            placeholderUsd="Contoh: 25"
                            value={locRate.rkbmMuatPerDoc}
                            onChange={(val) =>
                              updateLoc({ rkbmMuatPerDoc: val })
                            }
                          />
                          <CurrencyRateInput
                            label="Muat Lumpsum"
                            currency={selectedCurrency}
                            placeholderIdr="Contoh: 15000000"
                            placeholderUsd="Contoh: 950"
                            value={locRate.rkbmMuatLumpsum}
                            onChange={(val) =>
                              updateLoc({ rkbmMuatLumpsum: val })
                            }
                          />
                        </div>
                        <RateCurrencyConverterBox
                          currency={selectedCurrency}
                          exchangeRate={exchangeRate}
                          onExchangeRateChange={handleExchangeRateChange}
                          onRefreshLiveRate={() =>
                            void syncLiveRate(true, true)
                          }
                          isLoadingLiveRate={isLoadingLiveRate}
                          liveRateInfo={liveRateInfo}
                          entries={[
                            { label: "Muat /MT", value: locRate.rkbmMuatPerTon },
                            {
                              label: "Muat /Doc",
                              value: locRate.rkbmMuatPerDoc,
                            },
                            {
                              label: "Muat Lumpsum",
                              value: locRate.rkbmMuatLumpsum,
                            },
                          ]}
                        />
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
                          <CurrencyRateInput
                            label="Kepabeanan per MT"
                            currency={selectedCurrency}
                            placeholderIdr="Contoh: 100"
                            placeholderUsd="Contoh: 0.05"
                            value={locRate.kepabeananPerTon}
                            onChange={(val) =>
                              updateLoc({ kepabeananPerTon: val })
                            }
                          />
                          <CurrencyRateInput
                            label="Kepabeanan per Dokumen"
                            currency={selectedCurrency}
                            placeholderIdr="Contoh: 12000000"
                            placeholderUsd="Contoh: 750"
                            value={locRate.kepabeananFee}
                            onChange={(val) =>
                              updateLoc({ kepabeananFee: val })
                            }
                          />
                          <CurrencyRateInput
                            label="Kepabeanan Lumpsum"
                            currency={selectedCurrency}
                            placeholderIdr="Contoh: 20000000"
                            placeholderUsd="Contoh: 1250"
                            value={locRate.kepabeananLumpsum}
                            onChange={(val) =>
                              updateLoc({ kepabeananLumpsum: val })
                            }
                          />
                        </div>
                        <RateCurrencyConverterBox
                          currency={selectedCurrency}
                          exchangeRate={exchangeRate}
                          onExchangeRateChange={handleExchangeRateChange}
                          onRefreshLiveRate={() =>
                            void syncLiveRate(true, true)
                          }
                          isLoadingLiveRate={isLoadingLiveRate}
                          liveRateInfo={liveRateInfo}
                          entries={[
                            {
                              label: "Pabean /MT",
                              value: locRate.kepabeananPerTon,
                            },
                            {
                              label: "Pabean /Doc",
                              value: locRate.kepabeananFee,
                            },
                            {
                              label: "Pabean Lumpsum",
                              value: locRate.kepabeananLumpsum,
                            },
                          ]}
                        />
                      </div>

                      <div className="p-2 bg-indigo-50/40 border border-indigo-200/80 rounded-lg space-y-1.5">
                        <span className="text-[11px] font-semibold text-indigo-950 block">
                          Tarif Penerbitan COO
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <CurrencyRateInput
                            label="COO per MT"
                            currency={selectedCurrency}
                            placeholderIdr="Contoh: 50"
                            placeholderUsd="Contoh: 0.02"
                            value={locRate.cooPerTon}
                            onChange={(val) => updateLoc({ cooPerTon: val })}
                          />
                          <CurrencyRateInput
                            label="COO per Dokumen"
                            currency={selectedCurrency}
                            placeholderIdr="Contoh: 2000000"
                            placeholderUsd="Contoh: 125"
                            value={locRate.cooFee}
                            onChange={(val) => updateLoc({ cooFee: val })}
                          />
                          <CurrencyRateInput
                            label="COO Lumpsum"
                            currency={selectedCurrency}
                            placeholderIdr="Contoh: 5000000"
                            placeholderUsd="Contoh: 300"
                            value={locRate.cooLumpsum}
                            onChange={(val) => updateLoc({ cooLumpsum: val })}
                          />
                        </div>
                        <RateCurrencyConverterBox
                          currency={selectedCurrency}
                          exchangeRate={exchangeRate}
                          onExchangeRateChange={handleExchangeRateChange}
                          onRefreshLiveRate={() =>
                            void syncLiveRate(true, true)
                          }
                          isLoadingLiveRate={isLoadingLiveRate}
                          liveRateInfo={liveRateInfo}
                          entries={[
                            { label: "COO /MT", value: locRate.cooPerTon },
                            { label: "COO /Doc", value: locRate.cooFee },
                            { label: "COO Lumpsum", value: locRate.cooLumpsum },
                          ]}
                        />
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
