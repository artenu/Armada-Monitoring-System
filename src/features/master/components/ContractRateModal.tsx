import { DollarSign, Plus, MapPin } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { Input, NumberInput, Select } from "@/components/forms";
import { DEFAULT_USD_IDR_RATE } from "@/lib/exchange-rate";
import {
  CONTRACT_SCHEME_TONE_CLASSES,
  MASTER_CONTRACT_LOCATIONS,
  MASTER_CONTRACT_SERVICE_OPTIONS,
} from "@/features/master/constants/master-constants";
import { generateLocationRowId } from "@/features/master/utils/master-contract-utils";
import { useLiveUsdRateSync } from "@/features/master/hooks/useLiveUsdRateSync";
import { ContractValiditySection } from "@/features/master/components/molecules/contract-modal/ContractValiditySection";
import { ContractCurrencySelector } from "@/features/master/components/molecules/contract-modal/ContractCurrencySelector";
import { ContractLocationRateCard } from "@/features/master/components/molecules/contract-modal/ContractLocationRateCard";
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
  isSaving = false,
  saveError,
}: ContractRateModalProps) => {
  const { liveRateInfo, isLoadingLiveRate, syncLiveRate } = useLiveUsdRateSync({
    isOpen,
    editingContract,
    contractForm,
    onFormChange,
  });

  if (!isOpen) {
    return null;
  }

  const isPbm = !contractForm.service || contractForm.service === "LAYANAN PBM";
  const isRkbm = Boolean(contractForm.service?.includes("RKBM"));
  const isFenderMooring = Boolean(
    contractForm.service?.includes("FENDER") ||
    contractForm.service?.includes("MOORING"),
  );
  const isCustoms = Boolean(
    contractForm.service?.includes("KEPABEANAN") ||
    contractForm.service?.includes("COO"),
  );
  const schemeTone = isPbm ? "pbm" : isRkbm ? "rkbm" : "customs";
  const selectedCurrency = contractForm.currency;
  const exchangeRate = contractForm.usdExchangeRate ?? DEFAULT_USD_IDR_RATE;

  const customerOptions = customers.map((c) => ({
    label: c.namaLengkap
      ? `${c.nama} - ${c.namaLengkap} (${c.kode})`
      : `${c.nama} (${c.kode})`,
    value: c.nama,
  }));

  const locationRates =
    contractForm.locationRates && contractForm.locationRates.length > 0
      ? contractForm.locationRates
      : [{ id: "LOC-1", location: contractForm.location || "" }];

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
      maxWidth="2xl"
    >
      <form noValidate onSubmit={onSave} className="p-5 space-y-4 text-xs">
        {saveError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-medium text-red-700">
            {saveError}
          </div>
        )}
        <div className="p-3 bg-red-50/40 border border-red-200/80 rounded-xl space-y-2">
          <Input
            required
            label="Nomor Kontrak"
            placeholder="Contoh: CTR/GDS-PTB/XI/2026/001"
            value={contractForm.contractNo || ""}
            onChange={(e) =>
              onFormChange({ ...contractForm, contractNo: e.target.value })
            }
          />
          <span className="text-[11px] text-slate-500 block">
            Nomor kontrak wajib diisi manual sebelum menentukan tarif layanan.
          </span>
        </div>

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
              onValueChange={(name) => {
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
                ...customerOptions,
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

        <Select
          label="Layanan"
          value={contractForm.service || "LAYANAN PBM"}
          onValueChange={(nextService) => {
            const prevService = contractForm.service || "LAYANAN PBM";
            const nextEndCustomerMap = {
              ...(contractForm.endCustomerByService || {}),
              [prevService]: contractForm.endCustomer || "",
            };
            const restoredEndCustomer = nextEndCustomerMap[nextService] ?? "";
            onFormChange({
              ...contractForm,
              service: nextService,
              endCustomer: restoredEndCustomer,
              endCustomerByService: nextEndCustomerMap,
              locationRates:
                contractForm.locationRates &&
                contractForm.locationRates.length > 0
                  ? contractForm.locationRates
                  : [{ id: generateLocationRowId(), location: "" }],
            });
          }}
          options={MASTER_CONTRACT_SERVICE_OPTIONS}
        />

        <Select
          label="End Customer"
          value={contractForm.endCustomer || ""}
          onValueChange={(nextEndCustomer) => {
            const currentService = contractForm.service || "LAYANAN PBM";
            onFormChange({
              ...contractForm,
              endCustomer: nextEndCustomer,
              endCustomerByService: {
                ...(contractForm.endCustomerByService || {}),
                [currentService]: nextEndCustomer,
              },
            });
          }}
          options={[
            {
              label: "— Tidak ditentukan / Isi manual di Sales —",
              value: "",
            },
            ...customerOptions,
          ]}
        />

        <ContractValiditySection
          contractForm={contractForm}
          onFormChange={onFormChange}
        />

        {isFenderMooring ? (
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
              Catatan: Layanan Fender &amp; Mooring tidak menggunakan skema
              tarif per lokasi maupun satuan charge khusus.
            </span>
          </div>
        ) : (
          <div
            className={`p-3 border rounded-xl space-y-3 ${CONTRACT_SCHEME_TONE_CLASSES[schemeTone]}`}
          >
            {isPbm && locationRates.some((lr) => lr.pbmCargoTiered?.enabled) ? (
              <div className="p-2.5 bg-white border border-emerald-200 rounded-xl text-[11px] text-emerald-900">
                <strong>Skema Tarif Bertingkat Geared aktif:</strong> Kegiatan{" "}
                <strong>Internasional (Ekspor/Impor)</strong> otomatis memakai
                mata uang <strong>USD ($/MT)</strong> dan kegiatan{" "}
                <strong>Domestik</strong> otomatis memakai{" "}
                <strong>Rupiah (Rp/MT)</strong> berdasarkan volume kargo.
              </div>
            ) : (
              <ContractCurrencySelector
                selectedCurrency={selectedCurrency}
                onSelectCurrency={(currency) =>
                  onFormChange({
                    ...contractForm,
                    currency,
                    usdExchangeRate:
                      currency === "USD"
                        ? contractForm.usdExchangeRate || DEFAULT_USD_IDR_RATE
                        : contractForm.usdExchangeRate,
                  })
                }
              />
            )}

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
                  Isi lokasi pelabuhan dan nominal tarifnya (isi 0 jika gratis).
                  Klik Tambah Lokasi bila harga berbeda di lokasi lain.
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={Plus}
                onClick={() => {
                  const nextLoc: ContractLocationRate = {
                    id: generateLocationRowId(),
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
              >
                Tambah Lokasi
              </Button>
            </div>

            <datalist id="contract-location-options">
              {MASTER_CONTRACT_LOCATIONS.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>

            {locationRates.map((locRate, idx, list) => (
              <ContractLocationRateCard
                key={locRate.id || idx}
                index={idx}
                totalLocations={list.length}
                locRate={locRate}
                serviceFlags={{ isPbm, isRkbm, isCustoms }}
                selectedCurrency={selectedCurrency}
                exchangeRate={exchangeRate}
                onExchangeRateChange={(val) =>
                  onFormChange({ ...contractForm, usdExchangeRate: val })
                }
                onRefreshLiveRate={() => void syncLiveRate(true, true)}
                isLoadingLiveRate={isLoadingLiveRate}
                liveRateInfo={liveRateInfo}
                onUpdateLoc={(patch) =>
                  onFormChange({
                    ...contractForm,
                    locationRates: list.map((item, i) =>
                      i === idx ? { ...item, ...patch } : item,
                    ),
                  })
                }
                onRemoveLoc={() =>
                  onFormChange({
                    ...contractForm,
                    locationRates: list.filter((_, i) => i !== idx),
                  })
                }
              />
            ))}
          </div>
        )}

        <Input
          label="Catatan Kontrak / Referensi MOM"
          placeholder="Contoh: MOM 16 Nov 2026 - Muara Berau"
          value={contractForm.notes}
          onChange={(e) =>
            onFormChange({ ...contractForm, notes: e.target.value })
          }
        />

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          <Button
            variant="outline"
            type="button"
            disabled={isSaving}
            onClick={onClose}
          >
            Batal
          </Button>
          <Button variant="primary" type="submit" isLoading={isSaving}>
            Simpan Tarif Kontrak
          </Button>
        </div>
      </form>
    </Modal>
  );
};
