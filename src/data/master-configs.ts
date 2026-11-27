import type { MasterResourceKey } from "@/types/master/master-data";

export const MASTER_CONFIGS: Record<
  MasterResourceKey,
  {
    label: string;
    prefix: string;
    subDetailLabel: string;
    subDetailPlaceholder: string;
  }
> = {
  customer: {
    label: "Customer & End User",
    prefix: "CUST",
    subDetailLabel: "NPWP",
    subDetailPlaceholder: "Contoh: 01.234.567.8-901.000",
  },
  "tug-boat": {
    label: "Tug Boat",
    prefix: "TB",
    subDetailLabel: "Owner / Horse Power (HP)",
    subDetailPlaceholder: "Contoh: Armada Group - 2.400 HP",
  },
  barge: {
    label: "Barge (Tongkang)",
    prefix: "BG",
    subDetailLabel: "Owner / Kapasitas Feet",
    subDetailPlaceholder: "Contoh: PT LSE - 300 Feet (8.000 MT)",
  },
  vessel: {
    label: "Mother Vessel (MV)",
    prefix: "MV",
    subDetailLabel: "Tipe / Bendera / DWT",
    subDetailPlaceholder: "Contoh: Bulk Carrier - 55.000 DWT",
  },
  lokasi: {
    label: "Lokasi Operasional",
    prefix: "LOK",
    subDetailLabel: "Tipe / Keterangan Wilayah",
    subDetailPlaceholder: "Contoh: Area Sungai / Muara / Pangkalan",
  },
  "drop-point": {
    label: "Drop Point / Jetty",
    prefix: "LOC",
    subDetailLabel: "Tipe Lokasi / Area",
    subDetailPlaceholder: "Contoh: Area Transhipment STS / Kutai",
  },
  pol: {
    label: "POL (Port of Loading)",
    prefix: "POL",
    subDetailLabel: "Area / Tipe Muat",
    subDetailPlaceholder: "Contoh: Transhipment STS / Jetty Tambang",
  },
  pod: {
    label: "POD (Port of Discharge)",
    prefix: "POD",
    subDetailLabel: "Area / Wilayah Bongkar",
    subDetailPlaceholder: "Contoh: Pembangkit Listrik / Dermaga Industri",
  },
  agen: {
    label: "Agen Kapal",
    prefix: "AGN",
    subDetailLabel: "Wilayah Operasi / Alamat",
    subDetailPlaceholder: "Contoh: Samarinda / Balikpapan / Banjarmasin",
  },
};
