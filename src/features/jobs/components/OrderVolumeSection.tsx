import {
  FileText,
  Calculator,
  ShieldCheck,
  FileCheck2,
} from "lucide-react";
import { FileUpload, Input, Radio } from "@/components/forms";
import type { UseCreateOrderModalReturn } from "@/features/jobs/hooks/useCreateOrderModal";
import {
  isPbmService,
  isRkbmService,
  isCustomsService,
  isFenderMooringService,
} from "@/data/service-constants";

export const OrderVolumeSection = ({
  form,
}: {
  form: UseCreateOrderModalReturn;
}) => {
  const {
    register,
    errors,
    selectedService,
    spFile,
    setSpFile,
    suratPenunjukanFile,
    setSuratPenunjukanFile,
    suratPermohonanFile,
    setSuratPermohonanFile,
    suratPernyataanFile,
    setSuratPernyataanFile,
    selectedChargeUnit,
    selectedRkbmType,
    selectedRkbmMuatChargeUnit,
    selectedRkbmBongkarChargeUnit,
    contractInfo,
    selectedRateType,
  } = form;

  const isPbm = isPbmService(selectedService);
  const isRkbm = isRkbmService(selectedService);
  const isCustoms = isCustomsService(selectedService);
  const isFenderMooring = isFenderMooringService(selectedService);

  const hasContract = Boolean(contractInfo);
  const isContractRate = selectedRateType === "Contract";
  const isHybridRkbm = isRkbm && selectedRkbmType === "Muat & Bongkar";

  // Helper menampilkan teks tarif kontrak acuan berdasarkan satuan yang dipilih
  const isUsdContract = contractInfo?.currency === "USD";
  const formatContractMoney = (val?: number) => {
    const num = val || 0;
    return isUsdContract
      ? `$ ${num.toLocaleString("en-US", { maximumFractionDigits: 4 })}`
      : `Rp ${num.toLocaleString("id-ID")}`;
  };

  const formatUnitRate = (
    unit: string,
    rates: { mt?: number; doc?: number; lumpsum?: number },
  ) => {
    if (unit === "/MT") {
      return `${formatContractMoney(rates.mt)} / MT`;
    }
    if (unit === "/Document") {
      return `${formatContractMoney(rates.doc)} / Dokumen`;
    }
    if (unit === "/Lumpsum") {
      return `${formatContractMoney(rates.lumpsum)} (Borongan)`;
    }
    return `Sesuai Kontrak (${unit})`;
  };

  const getContractRateText = (unit: string) => {
    if (!contractInfo) {
      return "Sesuai Database Kontrak";
    }
    if (isPbm) {
      return formatUnitRate(unit, {
        mt: contractInfo.pbmRatePerTon ?? 11000,
        doc: contractInfo.pbmRatePerDoc ?? 500000,
        lumpsum: contractInfo.pbmRateLumpsum ?? 25000000,
      });
    }
    if (
      isRkbm &&
      (selectedRkbmType === "Muat" ||
        selectedRkbmType === "Muat / Bongkar" ||
        !selectedRkbmType)
    ) {
      return formatUnitRate(unit, {
        mt: contractInfo.rkbmMuatPerTon ?? contractInfo.rkbmBongkarPerTon ?? 250,
        doc:
          contractInfo.rkbmMuatPerDoc ??
          contractInfo.rkbmMuatPublicFee ??
          contractInfo.rkbmBongkarPerDoc ??
          contractInfo.rkbmBongkarFee ??
          350000,
        lumpsum:
          contractInfo.rkbmMuatLumpsum ??
          contractInfo.rkbmBongkarLumpsum ??
          15000000,
      });
    }
    if (isRkbm && selectedRkbmType === "Bongkar") {
      return formatUnitRate(unit, {
        mt: contractInfo.rkbmBongkarPerTon ?? 50,
        doc:
          contractInfo.rkbmBongkarPerDoc ??
          contractInfo.rkbmBongkarFee ??
          500000,
        lumpsum: contractInfo.rkbmBongkarLumpsum ?? 15000000,
      });
    }
    if (isCustoms) {
      return formatUnitRate(unit, {
        mt: contractInfo.kepabeananPerTon ?? 100,
        doc: contractInfo.kepabeananFee ?? 10000000,
        lumpsum: contractInfo.kepabeananLumpsum ?? 15000000,
      });
    }
    return `Sesuai Kontrak (${unit})`;
  };

  // Helper render tombol upload file (reuse komponen FileUpload dengan pratinjau)
  const renderFileInput = (
    label: string,
    file: File | null,
    setFile: (f: File | null) => void,
    placeholder: string,
  ) => (
    <FileUpload
      label={label}
      required
      file={file}
      placeholder={placeholder}
      onFileChange={setFile}
    />
  );

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
      <div className="border-l-4 border-slate-700 px-4 py-2 bg-slate-50/70 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-slate-700" />
          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
            4. Volume Kargo & Dokumen Persyaratan
          </h3>
        </div>
        <span className="text-[11px] text-slate-500 font-medium">
          {isPbm && "Wajib upload SI"}
          {isRkbm && "Wajib 3 Berkas KSOP"}
          {isCustoms && "Wajib upload SI (Shipment Instructions)"}
          {!isPbm && !isRkbm && "Dokumen diatur di Operasional"}
        </span>
      </div>

      <div className="p-4 space-y-4 border-t border-slate-100">
        {/* Banner Info Kontrak Aktif */}
        {isContractRate && hasContract && (
          <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl flex items-center justify-between text-xs text-blue-900 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <div>
                <span className="font-bold block">
                  Kontrak Resmi Aktif: #
                  {contractInfo?.contractNo || contractInfo?.id}
                </span>
                <span className="text-[11.5px] text-blue-700">
                  Customer {contractInfo?.customerName}. Tarif (Rp) otomatis
                  mengunci dari database kontrak sesuai satuan tagihan yang
                  dipilih di bawah.
                </span>
              </div>
            </div>
            <span className="font-mono font-bold text-blue-800 bg-white px-2 py-0.5 rounded border border-blue-300 text-xs">
              Contract Mode
            </span>
          </div>
        )}

        {/* KASUS A: LAYANAN RKBM MUAT & BONGKAR */}
        {isHybridRkbm ? (
          <div className="space-y-4">
            {/* 1. RKBM Muat */}
            <div className="p-3.5 bg-amber-50/50 border border-amber-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-amber-700" />
                  <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider">
                    Parameter Tagihan RKBM Muat
                  </h4>
                </div>
                <span className="text-[11px] font-semibold text-amber-800">
                  {isContractRate
                    ? `Basis Kontrak (${selectedRkbmMuatChargeUnit}): ${
                        selectedRkbmMuatChargeUnit === "/MT"
                          ? `Rp ${(contractInfo?.rkbmMuatPerTon || 250).toLocaleString("id-ID")}/MT`
                          : selectedRkbmMuatChargeUnit === "/Document"
                            ? `Rp ${(contractInfo?.rkbmMuatPerDoc || contractInfo?.rkbmMuatPublicFee || 350000).toLocaleString("id-ID")}/Doc`
                            : `Rp ${(contractInfo?.rkbmMuatLumpsum || 15000000).toLocaleString("id-ID")} (Lumpsum)`
                      }`
                    : "Spot Rate"}
                </span>
              </div>

              {/* Pilihan Satuan Charge hanya tampil pada Spot Rate (Contract ditentukan dari Master Kontrak - MOM 25 Nov Poin 1) */}
              {!isContractRate && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <Radio
                    card
                    value="/MT"
                    colorScheme="amber"
                    label="Per Metrik Ton (/MT)"
                    description="Dikalikan volume muatan akhir (DSR)"
                    {...register("rkbmMuatChargeUnit")}
                  />
                  <Radio
                    card
                    value="/Document"
                    colorScheme="amber"
                    label="Per Dokumen (/Document)"
                    description="Tarif flat per berkas SK Muat"
                    {...register("rkbmMuatChargeUnit")}
                  />
                  <Radio
                    card
                    value="/Lumpsum"
                    colorScheme="amber"
                    label="Borongan (/Lumpsum)"
                    description="Tarif paket tetap per kegiatan"
                    {...register("rkbmMuatChargeUnit")}
                  />
                </div>
              )}

              {/* Parameter Input Muat (Spot Rate & Qty Dokumen) */}
              {(!isContractRate || selectedRkbmMuatChargeUnit === "/Document") && (
                <div className="pt-2 border-t border-amber-200/80">
                  {selectedRkbmMuatChargeUnit === "/Document" ? (
                    <div
                      className={`grid grid-cols-1 ${!isContractRate ? "sm:grid-cols-2" : ""} gap-3`}>
                      {!isContractRate && (
                        <Input
                          label="Tarif Spot RKBM Muat (Rp / Dokumen)"
                          required
                          type="number"
                          placeholder="Contoh: 350000"
                          badgeText="Rp"
                          {...register("rkbmMuatFee")}
                        />
                      )}
                      <Input
                        label="Jumlah Dokumen RKBM Muat (Qty Doc)"
                        required
                        type="number"
                        min={1}
                        defaultValue="1"
                        placeholder="Contoh: 1, 2, atau 3"
                        badgeText="Doc"
                        helperText={
                          isContractRate
                            ? `Jumlah berkas SK Muat × Rp ${(contractInfo?.rkbmMuatPerDoc || contractInfo?.rkbmMuatPublicFee || 350000).toLocaleString("id-ID")}/Doc`
                            : "Jumlah berkas SK Muat yang ditagihkan"
                        }
                        {...register("rkbmMuatDocQty")}
                      />
                    </div>
                  ) : selectedRkbmMuatChargeUnit === "/MT" ? (
                    <Input
                      label="Tarif Spot RKBM Muat (Rp / MT)"
                      required
                      type="number"
                      placeholder="Contoh: 250"
                      badgeText="Rp"
                      {...register("rkbmMuatPerTon")}
                    />
                  ) : (
                    <Input
                      label="Tarif Spot RKBM Muat Borongan Lumpsum (Rp)"
                      required
                      type="number"
                      placeholder="Contoh: 15000000"
                      badgeText="Rp"
                      {...register("rkbmMuatLumpsum")}
                    />
                  )}
                </div>
              )}
            </div>

            {/* 2. RKBM Bongkar */}
            <div className="p-3.5 bg-blue-50/50 border border-blue-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-blue-700" />
                  <h4 className="text-xs font-bold text-blue-950 uppercase tracking-wider">
                    Parameter Tagihan RKBM Bongkar
                  </h4>
                </div>
                <span className="text-[11px] font-semibold text-blue-800">
                  {isContractRate
                    ? `Basis Kontrak (${selectedRkbmBongkarChargeUnit}): ${
                        selectedRkbmBongkarChargeUnit === "/MT"
                          ? `Rp ${(contractInfo?.rkbmBongkarPerTon || 50).toLocaleString("id-ID")}/MT`
                          : selectedRkbmBongkarChargeUnit === "/Document"
                            ? `Rp ${(contractInfo?.rkbmBongkarPerDoc || contractInfo?.rkbmBongkarFee || 500000).toLocaleString("id-ID")}/Doc`
                            : `Rp ${(contractInfo?.rkbmBongkarLumpsum || 15000000).toLocaleString("id-ID")} (Lumpsum)`
                      }`
                    : "Spot Rate"}
                </span>
              </div>

              {!isContractRate && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <Radio
                    card
                    value="/MT"
                    colorScheme="blue"
                    label="Per Metrik Ton (/MT)"
                    description="Dikalikan volume muatan akhir (DSR)"
                    {...register("rkbmBongkarChargeUnit")}
                  />
                  <Radio
                    card
                    value="/Document"
                    colorScheme="blue"
                    label="Per Dokumen (/Document)"
                    description="Tarif flat per berkas SK Bongkar"
                    {...register("rkbmBongkarChargeUnit")}
                  />
                  <Radio
                    card
                    value="/Lumpsum"
                    colorScheme="blue"
                    label="Borongan (/Lumpsum)"
                    description="Tarif paket tetap per kegiatan"
                    {...register("rkbmBongkarChargeUnit")}
                  />
                </div>
              )}

              {/* Parameter Input Bongkar (Spot Rate & Qty Dokumen) */}
              {(!isContractRate || selectedRkbmBongkarChargeUnit === "/Document") && (
                <div className="pt-2 border-t border-blue-200/80">
                  {selectedRkbmBongkarChargeUnit === "/Document" ? (
                    <div
                      className={`grid grid-cols-1 ${!isContractRate ? "sm:grid-cols-2" : ""} gap-3`}>
                      {!isContractRate && (
                        <Input
                          label="Tarif Spot RKBM Bongkar (Rp / Dokumen)"
                          required
                          type="number"
                          placeholder="Contoh: 500000"
                          badgeText="Rp"
                          {...register("rkbmBongkarFee")}
                        />
                      )}
                      <Input
                        label="Jumlah Dokumen RKBM Bongkar (Qty Doc)"
                        required
                        type="number"
                        min={1}
                        defaultValue="1"
                        placeholder="Contoh: 1, 2, atau 3"
                        badgeText="Doc"
                        helperText={
                          isContractRate
                            ? `Jumlah berkas SK Bongkar × Rp ${(contractInfo?.rkbmBongkarPerDoc || contractInfo?.rkbmBongkarFee || 500000).toLocaleString("id-ID")}/Doc`
                            : "Jumlah berkas SK Bongkar yang ditagihkan"
                        }
                        {...register("rkbmBongkarDocQty")}
                      />
                    </div>
                  ) : selectedRkbmBongkarChargeUnit === "/MT" ? (
                    <Input
                      label="Tarif Spot RKBM Bongkar (Rp / MT)"
                      required
                      type="number"
                      placeholder="Contoh: 50"
                      badgeText="Rp"
                      {...register("rkbmBongkarPerTon")}
                    />
                  ) : (
                    <Input
                      label="Tarif Spot RKBM Bongkar Borongan Lumpsum (Rp)"
                      required
                      type="number"
                      placeholder="Contoh: 15000000"
                      badgeText="Rp"
                      {...register("rkbmBongkarLumpsum")}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* KASUS B: UMUM (PBM, KEPABEANAN, ATAU RKBM SINGLE MUAT / BONGKAR) */
          !isFenderMooring && (
            <div className="space-y-4">
              {/* Basis Satuan Charge Kontrak (otomatis dari Master Tarif Kontrak - MOM 25 Nov Poin 1); radio hanya untuk Spot Rate */}
              {isContractRate ? (
                <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-emerald-950">
                    Basis Satuan Tagihan Kontrak:{" "}
                    <strong className="font-mono">{selectedChargeUnit}</strong>
                  </span>
                  <span className="font-bold text-emerald-800">
                    {getContractRateText(selectedChargeUnit)}
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Satuan Tagihan Biaya Spot (Charge Unit){" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <Radio
                      card
                      value="/MT"
                      colorScheme="emerald"
                      label="Per Metrik Ton (/MT)"
                      description="Dikalikan volume muatan akhir (DSR)"
                      {...register("chargeUnit")}
                    />
                    <Radio
                      card
                      value="/Document"
                      colorScheme="amber"
                      label="Per Dokumen (/Document)"
                      description="Tarif tetap/flat per pengurusan berkas"
                      {...register("chargeUnit")}
                    />
                    <Radio
                      card
                      value="/Lumpsum"
                      colorScheme="blue"
                      label="Borongan (/Lumpsum)"
                      description="Tarif paket tetap per kegiatan"
                      {...register("chargeUnit")}
                    />
                  </div>
                </div>
              )}

              {/* Parameter Perhitungan Spot Rate */}
              {!isContractRate && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <div className="flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Parameter Perhitungan Tarif Spot ({selectedChargeUnit})
                    </h4>
                  </div>

                  {selectedChargeUnit === "/MT" && (
                    <Input
                      label="Harga per Metrik Ton (Rp / MT)"
                      required
                      type="number"
                      placeholder="Contoh: 12500"
                      badgeText="Rp"
                      helperText="Nominal tarif spot negosiasi per MT"
                      {...register("spotRatePerTon")}
                    />
                  )}

                  {selectedChargeUnit === "/Document" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input
                        label="Harga per Dokumen (Rp / Doc)"
                        required
                        type="number"
                        placeholder="Contoh: 350000"
                        badgeText="Rp"
                        helperText="Tarif tetap per pengurusan dokumen"
                        {...register("spotRatePerDoc")}
                      />
                      <Input
                        label="Seberapa Banyak Dokumen (Qty Dokumen)"
                        required
                        type="number"
                        defaultValue="1"
                        placeholder="Contoh: 1, 2, atau 3"
                        badgeText="Doc"
                        helperText="Jumlah berkas pengurusan yang ditagihkan"
                        {...register("spotDocQty")}
                      />
                    </div>
                  )}

                  {selectedChargeUnit === "/Lumpsum" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input
                        label="Harga Borongan Lumpsum (Rp)"
                        required
                        type="number"
                        placeholder="Contoh: 5000000"
                        badgeText="Rp"
                        helperText="Tarif all-in flat untuk seluruh kegiatan"
                        {...register("spotRateLumpsum")}
                      />
                      <Input
                        label="Kuantitas Paket Lumpsum"
                        required
                        type="number"
                        defaultValue="1"
                        badgeText="Paket"
                        helperText="Kuantitas borongan (tinggal beri angka 1)"
                        {...register("spotLumpsumQty")}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Jumlah Dokumen untuk Skema Contract Rate (/Document) */}
              {isContractRate && selectedChargeUnit === "/Document" && (
                <div className="p-3.5 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-2">
                  <Input
                    label="Seberapa Banyak Dokumen (Qty Dokumen)"
                    required
                    type="number"
                    min={1}
                    defaultValue="1"
                    placeholder="Contoh: 1, 2, atau 3"
                    badgeText="Doc"
                    helperText={`Jumlah berkas yang ditagihkan × ${getContractRateText("/Document")}`}
                    {...register("spotDocQty")}
                  />
                </div>
              )}
            </div>
          )
        )}

        {/* Form Input Field Estimasi Tonase Kargo (untuk Kepabeanan sudah dipindahkan ke Seksi 2 - MOM 25 Nov Poin 3) */}
        {!isCustoms && (
          <div className="p-3.5 bg-slate-50/90 border border-slate-200 rounded-xl space-y-2">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-emerald-600" />
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Estimasi Tonase Kargo Muatan
              </h4>
            </div>
            <div className="max-w-sm">
              <Input
                label="Estimasi Volume / Tonase Kargo (MT)"
                required
                placeholder="Contoh: 7.500"
                badgeText="MT"
                error={errors.estimatedTonnage?.message}
                className="font-mono font-bold"
                helperText={
                  selectedChargeUnit === "/MT" ||
                  (isHybridRkbm &&
                    (selectedRkbmMuatChargeUnit === "/MT" ||
                      selectedRkbmBongkarChargeUnit === "/MT"))
                    ? "Wajib diisi: Dikalikan tarif per MT pada perhitungan tagihan."
                    : "Estimasi tonase muatan kapal untuk manifes & operasional lapangan."
                }
                {...register("estimatedTonnage")}
              />
            </div>
          </div>
        )}

        {/* 1. Layanan Jasa PBM: Upload SI */}
        {isPbm && (
          <div className="pt-2 border-t border-slate-100">
            {renderFileInput(
              "Surat Penunjukan / SI (PDF)",
              spFile,
              setSpFile,
              "Unggah Surat Penunjukan (PDF)...",
            )}
          </div>
        )}

        {/* 2. Layanan Pengurusan RKBM: Upload 3 Berkas KSOP */}
        {isRkbm && (
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <span className="text-xs font-bold text-slate-800 block">
              Unggah 3 Berkas Permohonan KSOP (PDF):
            </span>
            <div className="grid grid-cols-1 gap-3">
              {renderFileInput(
                "1. Surat Penunjukan",
                suratPenunjukanFile,
                setSuratPenunjukanFile,
                "Pilih PDF Surat Penunjukan...",
              )}
              {renderFileInput(
                "2. Surat Permohonan",
                suratPermohonanFile,
                setSuratPermohonanFile,
                "Pilih PDF Surat Permohonan...",
              )}
              {renderFileInput(
                "3. Surat Pernyataan",
                suratPernyataanFile,
                setSuratPernyataanFile,
                "Pilih PDF Surat Pernyataan...",
              )}
            </div>
            <p className="text-[11px] text-slate-400 italic">
              * SK RKBM Resmi nantinya akan diunggah oleh tim Operasional
              setelah perizinan disetujui KSOP.
            </p>
          </div>
        )}

        {/* Layanan Pengurusan Kepabeanan & COO: Upload Dokumen SI (Shipment Instructions) */}
        {isCustoms && (
          <div className="pt-2 border-t border-slate-100 space-y-1">
            {renderFileInput(
              "Dokumen SI (Shipment Instructions) (PDF)",
              spFile,
              setSpFile,
              "Unggah Dokumen SI / Shipment Instructions (PDF)...",
            )}
            <p className="text-[11px] text-slate-400 italic">
              * Dokumen SI (Shipment Instructions) wajib diunggah sebagai acuan
              data muatan dan perizinan kepabeanan.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
