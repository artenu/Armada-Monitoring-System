import { FileCheck2, DollarSign, ShieldAlert, Calculator } from "lucide-react";
import { Input, Select, Radio, SearchableSelect } from "@/components/forms";
import type { UseCreateOrderModalReturn } from "@/features/jobs/hooks/useCreateOrderModal";
import {
  isPbmService,
  isRkbmService,
  isCustomsService,
  isFenderMooringService,
} from "@/data/service-constants";

export const OrderServiceDetailsSection = ({
  form,
}: {
  form: UseCreateOrderModalReturn;
}) => {
  const {
    register,
    errors,
    selectedService,
    selectedRateType,
    selectedActivity,
    selectedIncludeCoo,
    selectedRkbmType,
    selectedPolJettyType,
    selectedKegiatanLokasi,
    contractLocations,
    kegiatanLokasiOptions,
    contractInfo,
    autoPrivateJettyMatch,
    pnbpPreview,
    setValue,
    handleAddNewMaster,
  } = form;

  const isUsdContract = contractInfo?.currency === "USD";
  const formatContractMoney = (amount?: number) => {
    const val = amount || 0;
    return isUsdContract
      ? `$ ${val.toLocaleString("en-US", { maximumFractionDigits: 4 })}`
      : `Rp ${val.toLocaleString("id-ID")}`;
  };

  const isPbm = isPbmService(selectedService);
  const isRkbm = isRkbmService(selectedService);
  const isCustoms = isCustomsService(selectedService);
  const isFenderMooring = isFenderMooringService(selectedService);

  const renderContractLocationField = (label: string) => (
    <SearchableSelect
      label={label}
      placeholder={
        contractLocations.length > 0
          ? "Pilih lokasi kontrak atau lokasi lain..."
          : "Pilih atau cari lokasi kegiatan..."
      }
      options={kegiatanLokasiOptions}
      value={selectedKegiatanLokasi || ""}
      onValueChange={(val) =>
        setValue("kegiatanLokasi", val, { shouldValidate: true })
      }
      canAddNew
      addNewLabel="+ Tambah Lokasi Baru"
      onAddNew={(val) => {
        handleAddNewMaster("lokasi", val, "kegiatanLokasi");
      }}
      helperText={
        contractLocations.length > 0
          ? `Lokasi di kontrak customer: ${contractLocations.join(", ")}`
          : undefined
      }
    />
  );

  const renderJettyTypeField = ({
    colorScheme,
    borderClass,
    labelClass,
    privateDesc,
    publicDesc,
    publicDescClass,
  }: {
    colorScheme: "amber" | "emerald";
    borderClass: string;
    labelClass: string;
    privateDesc: string;
    publicDesc: string;
    publicDescClass: string;
  }) => (
    <div className={`space-y-2 pt-2 border-t ${borderClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className={`block text-xs font-semibold ${labelClass}`}>
          Tipe Jetty Muat (POL) <span className="text-red-500">*</span>
        </label>
        {autoPrivateJettyMatch.isAutoPrivate && (
          <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
            Auto-Private ({autoPrivateJettyMatch.entityLabel} •{" "}
            {autoPrivateJettyMatch.jettyLabel})
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <Radio
          card
          value="Private"
          checked={
            autoPrivateJettyMatch.isAutoPrivate ||
            selectedPolJettyType === "Private"
          }
          colorScheme={colorScheme}
          label="Jetty Private (Milik Sendiri)"
          description={privateDesc}
          descriptionClassName="text-emerald-700 font-semibold"
          {...register("polJettyType")}
        />
        <Radio
          card
          value="Public"
          checked={
            !autoPrivateJettyMatch.isAutoPrivate &&
            selectedPolJettyType === "Public"
          }
          disabled={autoPrivateJettyMatch.isAutoPrivate}
          colorScheme={colorScheme}
          label="Jetty Public (Umum)"
          description={
            autoPrivateJettyMatch.isAutoPrivate
              ? `Dinonaktifkan otomatis (End Customer ${autoPrivateJettyMatch.entityLabel} di ${autoPrivateJettyMatch.jettyLabel})`
              : publicDesc
          }
          descriptionClassName={publicDescClass}
          {...register("polJettyType")}
        />
      </div>
      {autoPrivateJettyMatch.isAutoPrivate && (
        <p className="text-[11px] text-emerald-700 font-medium">
          Opsi Jetty Private terpilih otomatis &amp; PNBP Gratis (Rp 0) karena
          End Customer <strong>{autoPrivateJettyMatch.entityLabel}</strong>{" "}
          beroperasi di <strong>{autoPrivateJettyMatch.jettyLabel}</strong>.
        </p>
      )}
    </div>
  );

  // 1. Khusus LAYANAN RKBM MUAT/BONGKAR
  if (isRkbm) {
    return (
      <div className="border border-amber-200 rounded-xl bg-white shadow-2xs animate-in fade-in duration-200">
        <div className="border-l-4 border-amber-500 px-4 py-2 bg-amber-50/70 flex items-center justify-between rounded-t-xl">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-amber-600" />
            <h3 className="text-xs sm:text-sm font-bold text-slate-900">
              3. Detail Layanan Pengurusan RKBM
            </h3>
          </div>
          <span className="text-[11px] text-amber-800 font-semibold bg-amber-100/60 px-2 py-0.5 rounded-md">
            Penetapan Jenis RKBM & Jetty
          </span>
        </div>
        <div className="p-4 space-y-4 border-t border-amber-100">
          {/* Pilihan Jenis RKBM: Hanya 2 opsi (RKBM Muat / Bongkar atau RKBM Muat & Bongkar) */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-amber-950">
              Jenis Pengurusan RKBM <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Radio
                card
                value="Muat / Bongkar"
                colorScheme="amber"
                label="RKBM Muat / Bongkar"
                description="Pengurusan 1 dokumen SK RKBM (Muat atau Bongkar)"
                {...register("rkbmType")}
              />
              <Radio
                card
                value="Muat & Bongkar"
                colorScheme="amber"
                label="RKBM Muat & Bongkar"
                description="Pengurusan 2 dokumen SK RKBM sekaligus (Muat & Bongkar)"
                {...register("rkbmType")}
              />
            </div>
          </div>

          {/* Tipe Jetty Muat (POL) - Tampil jika bukan Bongkar saja */}
          {selectedRkbmType !== "Bongkar" &&
            renderJettyTypeField({
              colorScheme: "amber",
              borderClass: "border-amber-100",
              labelClass: "text-amber-950",
              privateDesc: "Fee PNBP: Rp 0 (FREE)",
              publicDesc: "Fee PNBP: Rp 350.000",
              publicDescClass: "text-amber-800 font-medium",
            })}

          {/* Skema Tarif RKBM: Contract Rate vs Spot Rate & Lokasi Kontrak (MOM 24 & 25 Nov) */}
          <div className="pt-3 border-t border-amber-100 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Select
                label="Skema Tarif RKBM"
                error={errors.rateType?.message}
                {...register("rateType")}>
                <option value="Contract">
                  Contract Rate (
                  {contractInfo
                    ? contractInfo.rkbmMuatPrivateFee ||
                      contractInfo.rkbmBongkarFee
                      ? "Sesuai Kontrak Customer"
                      : "Database Kontrak"
                    : "Sesuai Database Kontrak"}
                  )
                </option>
                <option value="Spot">Spot Rate (Input Tarif Khusus)</option>
              </Select>

              {renderContractLocationField(
                "Lokasi Kegiatan RKBM (Acuan Tarif Kontrak)",
              )}
            </div>

            {/* Jika Contract Rate: Tampilkan rincian kontrak atau peringatan jika belum ada kontrak */}
            {selectedRateType !== "Spot" && (
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs">
                {contractInfo ? (
                  <div className="space-y-1">
                    <span className="font-bold text-amber-950 flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5 text-amber-600" />
                      Acuan Kontrak:{" "}
                      {contractInfo.contractNo || "KONTRAK AKTIF"} (
                      {contractInfo.customerName})
                    </span>
                    <p className="text-[11px] text-amber-800">
                      Muat Private:{" "}
                      {formatContractMoney(contractInfo.rkbmMuatPrivateFee)}/MT
                      • Muat Public:{" "}
                      {formatContractMoney(contractInfo.rkbmMuatPublicFee)} •
                      Bongkar:{" "}
                      {formatContractMoney(contractInfo.rkbmBongkarFee)}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-start gap-2 text-amber-800">
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      Customer belum memiliki master kontrak RKBM di lokasi ini.
                      Silakan gunakan <strong>Spot Rate</strong> untuk mengisi
                      tarif khusus pada order ini, atau daftarkan kontrak lokasi
                      tersebut di menu Master Data.
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Info Skema Spot Rate Aktif (Parameter tarif & satuan tagihan disentralisasi di Seksi 4 agar tidak duplikasi) */}
            {selectedRateType === "Spot" && (
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs flex items-center gap-2 text-amber-900">
                <Calculator className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Skema Spot Rate Aktif:</strong> Pilihan satuan tagihan
                  (/MT, /Document, atau /Lumpsum) dan nominal tarif RKBM{" "}
                  {selectedRkbmType || "Muat / Bongkar"} diisi pada{" "}
                  <strong>
                    Seksi 4 (Parameter Volume Kargo & Satuan Tagihan)
                  </strong>{" "}
                  di bawah.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 2. Khusus JASA PENGAWASAN KEPABEANAN & COO (Dengan Checkbox Validasi COO)
  if (isCustoms) {
    return (
      <div className="border border-purple-200 rounded-xl bg-white shadow-2xs animate-in fade-in duration-200">
        <div className="border-l-4 border-purple-600 px-4 py-2 bg-purple-50/70 flex items-center justify-between rounded-t-xl">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-purple-600" />
            <h3 className="text-xs sm:text-sm font-bold text-slate-900">
              3. Detail Layanan Kepabeanan & COO
            </h3>
          </div>
          <span className="text-[11px] text-purple-800 font-semibold bg-purple-100/60 px-2 py-0.5 rounded-md">
            Wajib Upload SI (Shipment Instructions)
          </span>
        </div>

        <div className="p-4 space-y-4 border-t border-purple-100">
          {/* Skema Tarif Contract vs Spot & Lokasi Acuan Kontrak */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Skema Tarif Kepabeanan"
              error={errors.rateType?.message}
              {...register("rateType")}>
              <option value="Contract">
                Contract Rate (
                {contractInfo?.kepabeananFee
                  ? `Rp ${contractInfo.kepabeananFee.toLocaleString("id-ID")}`
                  : contractInfo?.kepabeananPerTon
                    ? `Rp ${contractInfo.kepabeananPerTon.toLocaleString("id-ID")}/MT`
                    : "Sesuai Database Kontrak"}
                )
              </option>
              <option value="Spot">Spot Rate (Input Tarif Khusus)</option>
            </Select>

            {renderContractLocationField(
              "Lokasi Kegiatan Kepabeanan (Acuan Tarif Kontrak)",
            )}

            {/* Input Nominal Tarif Spot jika dipilih Spot Sesuai MOM 23 Nov: Input Kepabeanan & COO Terpisah */}
            {selectedRateType === "Spot" && (
              <Input
                type="number"
                label="Tarif Pengawasan Kepabeanan (Rp)"
                required
                placeholder="Contoh: 12000000"
                error={errors.kepabeananFee?.message}
                {...register("kepabeananFee")}
              />
            )}
          </div>

          {/* Jika Contract Rate: Tampilkan rincian kontrak atau peringatan jika belum ada kontrak */}
          {selectedRateType !== "Spot" && (
            <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-xl text-xs">
              {contractInfo ? (
                <div className="space-y-1">
                  <span className="font-bold text-purple-950 flex items-center gap-1.5">
                    <FileCheck2 className="w-3.5 h-3.5 text-purple-600" />
                    Acuan Kontrak: {contractInfo.contractNo ||
                      "KONTRAK AKTIF"}{" "}
                    ({contractInfo.customerName})
                  </span>
                  <p className="text-[11px] text-purple-800">
                    Tarif PPJK:{" "}
                    {formatContractMoney(contractInfo.kepabeananFee)}
                    /dokumen • Tarif COO:{" "}
                    {formatContractMoney(contractInfo.cooFee)}/dokumen
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-2 text-purple-800">
                  <ShieldAlert className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                  <span>
                    Customer belum memiliki master kontrak Kepabeanan. Anda
                    dapat memilih <strong>Spot Rate</strong> untuk mengisi tarif
                    khusus pada order ini, atau daftarkan kontrak di menu Master
                    Data.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Checkbox Validasi: Termasuk Layanan COO */}
          <div className="p-3 bg-purple-50/50 border border-purple-200 rounded-xl space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5 rounded text-purple-600 focus:ring-purple-500 w-4 h-4"
                {...register("includeCoo")}
              />
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-purple-950 block">
                  Termasuk Layanan COO (Certificate of Origin)
                </span>
                <p className="text-[11px] text-purple-700">
                  {selectedIncludeCoo
                    ? "✓ Order ini mencakup penerbitan COO (+Rp 2.000.000). Di tahap operasional wajib upload dokumen PEB dan COO."
                    : "Order ini hanya mencakup jasa Pengawasan Kepabeanan (Bea Cukai). Di tahap operasional cukup upload dokumen PEB."}
                </p>
              </div>
            </label>

            {/* Jika Spot Rate & Layanan COO dicentang, input tarif COO manual */}
            {selectedRateType === "Spot" && selectedIncludeCoo && (
              <div className="pt-2 border-t border-purple-200">
                <Input
                  type="number"
                  label="Tarif Penerbitan Dokumen COO (Rp)"
                  placeholder="Contoh: 2000000"
                  error={errors.cooFee?.message}
                  {...register("cooFee")}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. Khusus LAYANAN PBM & PNBP (Bersih Tanpa Input COO)
  if (isPbm) {
    return (
      <div className="border border-emerald-200 rounded-xl bg-white shadow-2xs animate-in fade-in duration-200">
        <div className="border-l-4 border-emerald-600 px-4 py-2 bg-emerald-50/70 flex items-center justify-between rounded-t-xl">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs sm:text-sm font-bold text-slate-900">
              3. Detail Jasa PBM & Skema Tarif
            </h3>
          </div>
          <span className="text-[11px] text-emerald-800 font-semibold bg-emerald-100/60 px-2 py-0.5 rounded-md">
            Wajib Upload Surat Penunjukan (SI)
          </span>
        </div>
        <div className="p-4 space-y-4 border-t border-emerald-100">
          {/* Skema Tarif Contract / Spot (lokasi mengacu langsung ke POL/POD di Seksi 2) */}
          <div className="max-w-sm">
            <Select
              label="Skema Tarif PBM"
              error={errors.rateType?.message}
              {...register("rateType")}>
              <option value="Contract">
                Contract Rate (
                {contractInfo?.pbmRatePerTon
                  ? `${formatContractMoney(contractInfo.pbmRatePerTon)} / MT`
                  : "Sesuai Database Kontrak"}
                )
              </option>
              <option value="Spot">Spot Rate (Input Tarif Khusus)</option>
            </Select>
          </div>

          {renderJettyTypeField({
            colorScheme: "emerald",
            borderClass: "border-emerald-100",
            labelClass: "text-emerald-950",
            privateDesc: "PNBP Otomatis Gratis (Rp 0)",
            publicDesc: "PNBP Berbayar (Sesuai Lokasi Pelabuhan)",
            publicDescClass: "text-slate-600 font-medium",
          })}

          {/* Info Skema Spot Rate Aktif (Parameter tarif & satuan tagihan disentralisasi di Seksi 4 sesuai MOM 24 Nov Poin 11) */}
          {selectedRateType === "Spot" && (
            <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs flex items-center gap-2 text-amber-900">
              <Calculator className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Skema Spot Rate Aktif:</strong> Pilihan satuan tagihan
                (/MT, /Document, atau /Lumpsum) dan nominal tarif diisi pada{" "}
                <strong>Seksi 4 (Volume Kargo & Dokumen Persyaratan)</strong> di
                bawah.
              </span>
            </div>
          )}

          {/* Jika Contract Rate: Tampilkan rincian kontrak atau peringatan jika belum ada kontrak */}
          {selectedRateType !== "Spot" && (
            <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs">
              {contractInfo ? (
                <div className="space-y-1">
                  <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                    <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                    Acuan Kontrak: {contractInfo.contractNo ||
                      "KONTRAK AKTIF"}{" "}
                    ({contractInfo.customerName})
                  </span>
                  <p className="text-[11px] text-emerald-800">
                    Tarif PBM: {formatContractMoney(contractInfo.pbmRatePerTon)}
                    /MT • Fender: Rp{" "}
                    {(contractInfo.fenderFee || 0).toLocaleString("id-ID")} •
                    Mooring: Rp{" "}
                    {(contractInfo.mooringFee || 0).toLocaleString("id-ID")}
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-2 text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Customer belum memiliki master kontrak PBM di lokasi ini.
                    Anda dapat memilih <strong>Spot Rate</strong> untuk mengisi
                    tarif khusus pada order ini, atau daftarkan kontrak di menu
                    Master Data.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Estimasi Reimbursement PNBP */}
          {pnbpPreview && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-slate-700">
                  Estimasi Reimbursement PNBP (Kas Negara):
                </span>
                {selectedPolJettyType === "Private" ||
                pnbpPreview.totalPnbp === 0 ? (
                  <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    GRATIS (Jetty Private / Bebas PNBP)
                  </span>
                ) : (
                  <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    Jetty Public ({pnbpPreview.portName})
                  </span>
                )}
              </div>
              <div className="flex justify-between text-slate-600">
                <span>
                  PNBP Barang ({selectedActivity} @ Rp {pnbpPreview.rateBarang}
                  /MT):
                </span>
                <span className="font-mono font-medium">
                  Rp {pnbpPreview.pnbpBarang.toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>
                  PNBP Pengawasan Bongkar Muat (@ Rp{" "}
                  {pnbpPreview.ratePengawasan.toLocaleString("id-ID")}/MT):
                </span>
                <span className="font-mono font-medium">
                  Rp {pnbpPreview.pnbpPengawasan.toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-slate-200 font-bold text-slate-900">
                <span>Total Reimbursement PNBP:</span>
                <span className="font-mono text-emerald-700">
                  Rp {pnbpPreview.totalPnbp.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 4. Khusus LAYANAN JASA FENDER & MOORING (Sama dengan Flow PBM sesuai MOM 23 Nov)
  if (isFenderMooring) {
    return (
      <div className="border border-cyan-200 rounded-xl bg-white shadow-2xs animate-in fade-in duration-200">
        <div className="border-l-4 border-cyan-600 px-4 py-2 bg-cyan-50/70 flex items-center justify-between rounded-t-xl">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-cyan-600" />
            <h3 className="text-xs sm:text-sm font-bold text-slate-900">
              3. Detail Layanan Fender & Mooring & Skema Tarif
            </h3>
          </div>
          <span className="text-[11px] text-cyan-800 font-semibold bg-cyan-100/60 px-2 py-0.5 rounded-md">
            Biaya Flat Fender / Mooring
          </span>
        </div>
        <div className="p-4 space-y-4 border-t border-cyan-100">
          {/* Skema Tarif Contract / Spot */}
          <div className="max-w-xs">
            <Select
              label="Skema Tarif Fender & Mooring"
              error={errors.rateType?.message}
              {...register("rateType")}>
              <option value="Contract">
                Contract Rate (
                {contractInfo
                  ? `Fender: Rp ${(contractInfo.fenderFee || 0).toLocaleString("id-ID")} | Mooring: Rp ${(contractInfo.mooringFee || 0).toLocaleString("id-ID")}`
                  : "Sesuai Database Kontrak"}
                )
              </option>
              <option value="Spot">Spot Rate (Input Tarif Khusus)</option>
            </Select>
          </div>

          {/* Jika Contract Rate: Tampilkan rincian kontrak atau peringatan jika belum ada kontrak */}
          {selectedRateType !== "Spot" && (
            <div className="p-3 bg-cyan-50/70 border border-cyan-200 rounded-xl text-xs">
              {contractInfo ? (
                <div className="space-y-1">
                  <span className="font-bold text-cyan-950 flex items-center gap-1.5">
                    <FileCheck2 className="w-3.5 h-3.5 text-cyan-600" />
                    Acuan Kontrak: {contractInfo.contractNo ||
                      "KONTRAK AKTIF"}{" "}
                    ({contractInfo.customerName})
                  </span>
                  <p className="text-[11px] text-cyan-800">
                    Tarif Fender: Rp{" "}
                    {(contractInfo.fenderFee || 0).toLocaleString("id-ID")} •
                    Tarif Mooring: Rp{" "}
                    {(contractInfo.mooringFee || 0).toLocaleString("id-ID")}
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-2 text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Customer belum memiliki master kontrak Fender & Mooring.
                    Anda dapat memilih <strong>Spot Rate</strong> untuk mengisi
                    tarif khusus pada order ini, atau daftarkan kontrak di menu
                    Master Data.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Input Spot Rate jika dipilih Spot Sesuai MOM 23 Nov */}
          {selectedRateType === "Spot" && (
            <div className="p-3 bg-cyan-50/60 border border-cyan-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                type="number"
                label="Tarif Jasa Fender (Rp)"
                placeholder="Contoh: 5000000"
                error={errors.fenderFee?.message}
                {...register("fenderFee")}
              />
              <Input
                type="number"
                label="Tarif Jasa Mooring (Rp)"
                placeholder="Contoh: 3000000"
                error={errors.mooringFee?.message}
                {...register("mooringFee")}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
};
