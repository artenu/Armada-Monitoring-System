import * as yup from "yup";
import {
  isCustomsService,
  isFenderMooringService,
  isPbmService,
  isRkbmService,
} from "@/data/service-constants";
import type { FleetPairData } from "@/types/jobs/jobTypes";

export const orderSchema = yup.object({
  customer: yup.string().required("Customer wajib dipilih"),
  // End User: Wajib kecuali layanan Pengurusan Kepabeanan dan COO
  endUser: yup.string().when("service", {
    is: (svc: string) => isCustomsService(svc),
    then: (schema) => schema.optional(),
    otherwise: (schema) => schema.required("End User wajib dipilih"),
  }),
  // Mother Vessel: Wajib untuk PBM, Fender & Mooring, serta Kepabeanan By Vessel (MOM 25 Nov Poin 3).
  // Opsional untuk RKBM (sebagian pekerjaan RKBM tidak memakai vessel) dan Kepabeanan By Tongkang.
  vessel: yup.string().when(["service", "customsTransportMode"], {
    is: (svc: string, mode?: string) =>
      isRkbmService(svc) || (isCustomsService(svc) && mode !== "Vessel"),
    then: (schema) => schema.optional(),
    otherwise: (schema) => schema.required("Nama Vessel wajib diisi"),
  }),
  // Jenis Kegiatan: Wajib kecuali Kepabeanan & COO
  activityType: yup.string().when("service", {
    is: (svc: string) => isCustomsService(svc),
    then: (schema) => schema.optional(),
    otherwise: (schema) => schema.required("Jenis kegiatan wajib dipilih"),
  }),
  service: yup.string().required("Layanan order wajib dipilih"),
  // POL & POD: Opsional untuk Fender & Mooring serta Kepabeanan By Tongkang/Vessel; PBM pakai 1 field POL/POD
  pol: yup.string().when("service", {
    is: (svc: string) => isFenderMooringService(svc) || isCustomsService(svc),
    then: (schema) => schema.optional(),
    otherwise: (schema) =>
      schema.when("service", {
        is: (svc: string) => isPbmService(svc),
        then: (s) => s.required("POL/POD wajib dipilih"),
        otherwise: (s) => s.required("POL (Port of Loading) wajib dipilih"),
      }),
  }),
  pod: yup.string().when("service", {
    is: (svc: string) =>
      isFenderMooringService(svc) || isCustomsService(svc) || isPbmService(svc),
    then: (schema) => schema.optional(),
    otherwise: (schema) =>
      schema.required("POD (Port of Discharge) wajib dipilih"),
  }),
  startDate: yup.string().required("Tanggal pekerjaan wajib diisi"),

  // Satuan Charge Tagihan: /MT, /Document, /Lumpsum (ditentukan dari Tarif Kontrak Customer)
  chargeUnit: yup.string().default("/MT"),

  // Estimasi Tonase: Wajib > 0 MT jika /MT atau Kepabeanan & COO (MOM 25 Nov Poin 3)
  estimatedTonnage: yup.string().when(["service", "chargeUnit"], {
    is: (svc: string, unit: string) =>
      !isCustomsService(svc) && (unit === "/Document" || unit === "/Lumpsum"),
    then: (schema) => schema.optional(),
    otherwise: (schema) =>
      schema
        .required("Estimasi volume / tonase wajib diisi")
        .test("min-tonnage", "Estimasi volume harus lebih dari 0 MT", (val) => {
          if (!val) {
            return false;
          }
          const num = Number(val.replace(/\./g, ""));
          return !isNaN(num) && num > 0;
        }),
  }),
  customerPic: yup.string().required("PIC Customer wajib diisi"),
  notes: yup.string().optional(),

  // Field Armada: Tug Boat & Barge Mandatory hanya untuk Kepabeanan & COO By Tongkang (Bugfix MOM 25 Nov)
  tugBoat: yup.string().when(["service", "customsTransportMode"], {
    is: (svc: string, mode?: string) =>
      isCustomsService(svc) && mode !== "Vessel",
    then: (schema) =>
      schema.required("Nama Tug Boat wajib diisi untuk Kepabeanan & COO"),
    otherwise: (schema) => schema.optional(),
  }),
  bargeNomination: yup.string().when(["service", "customsTransportMode"], {
    is: (svc: string, mode?: string) =>
      isCustomsService(svc) && mode !== "Vessel",
    then: (schema) =>
      schema.required("Barge (Tongkang) wajib diisi untuk Kepabeanan & COO"),
    otherwise: (schema) => schema.optional(),
  }),
  fleetPairs: yup.mixed<FleetPairData[]>().optional(),
  shipmentType: yup
    .string()
    .required("Kategori muatan (Shipment) wajib dipilih"),

  // Khusus Layanan Pengurusan RKBM
  rkbmType: yup.string().optional(),
  rkbmMuatFee: yup.string().optional(),
  rkbmBongkarFee: yup.string().optional(),
  rkbmMuatChargeUnit: yup.string().optional(),
  rkbmBongkarChargeUnit: yup.string().optional(),
  rkbmMuatPerTon: yup.string().optional(),
  rkbmMuatPerDoc: yup.string().optional(),
  rkbmMuatDocQty: yup.string().optional(),
  rkbmMuatLumpsum: yup.string().optional(),
  rkbmBongkarPerTon: yup.string().optional(),
  rkbmBongkarPerDoc: yup.string().optional(),
  rkbmBongkarDocQty: yup.string().optional(),
  rkbmBongkarLumpsum: yup.string().optional(),

  // Khusus Layanan Jasa PBM & Kepabeanan
  kegiatanLokasi: yup.string().optional(),
  polJettyType: yup.string().optional(),
  rateType: yup.string().optional(),
  customRatePerTon: yup.string().optional(),

  // Khusus Layanan Kepabeanan & COO
  includeCoo: yup.boolean().optional(),
  spotRateAmount: yup.string().optional(),
  customsTransportMode: yup.string().oneOf(["Tongkang", "Vessel"]).optional(),
  kepabeananFee: yup.string().optional(),
  cooFee: yup.string().optional(),

  // Spot Rate Fields Manual (MOM 24 Nov 2026 Poin 11)
  spotRatePerTon: yup.string().optional(),
  spotRatePerDoc: yup.string().optional(),
  spotDocQty: yup.string().optional(),
  spotRateLumpsum: yup.string().optional(),
  spotLumpsumQty: yup.string().optional(),

  // Khusus Layanan Fender & Mooring
  fenderMooringType: yup.string().optional(),
  fenderFee: yup.string().optional(),
  mooringFee: yup.string().optional(),
});

export type OrderFormData = yup.InferType<typeof orderSchema>;
