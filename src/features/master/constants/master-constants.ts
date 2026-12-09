import {
  Users,
  Anchor,
  Boxes,
  MapPin,
  Navigation,
  Building2,
  DollarSign,
  Ship,
  Landmark,
} from "lucide-react";
import type {
  ContractRateFieldDef,
  ContractSchemeTone,
  TabItem,
} from "@/types/master/master-data";

export const MASTER_TAB_ITEMS: TabItem[] = [
  { key: "customer", label: "Customer", icon: Users },
  { key: "tarif", label: "Tarif Kontrak", icon: DollarSign },
  { key: "pnbp", label: "Tarif PNBP Pelabuhan", icon: Landmark },
  { key: "vessel", label: "Mother Vessel", icon: Ship },
  { key: "tug-boat", label: "Tug Boat", icon: Anchor },
  { key: "barge", label: "Barge", icon: Boxes },
  { key: "agen", label: "Agen Kapal", icon: Building2 },
  { key: "lokasi", label: "Lokasi Operasional", icon: MapPin },
  { key: "pol", label: "POL (Loading)", icon: Navigation },
  { key: "pod", label: "POD (Discharge)", icon: MapPin },
];

export const MASTER_STATUS_OPTIONS = [
  { label: "Aktif", value: "Aktif" },
  { label: "Nonaktif", value: "Nonaktif" },
];

export const MASTER_CONTRACT_SERVICE_OPTIONS = [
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
];

export const MASTER_CHARGE_UNIT_OPTIONS = [
  { label: "Per Metrik Ton (/MT) - DSR", value: "/MT" },
  { label: "Per Dokumen (/Document) - Flat/Berkas", value: "/Document" },
  { label: "Borongan Tetap (/Lumpsum) - Paket", value: "/Lumpsum" },
];

export const MASTER_CONTRACT_LOCATIONS = [
  "Muara Berau",
  "Muara Jawa",
  "Jetty BET",
  "Jetty CEP",
  "Jetty ADP",
  "Samarinda",
  "Balikpapan",
  "Semua Lokasi",
];

export const CONTRACT_SCHEME_TONE_CLASSES: Record<ContractSchemeTone, string> =
  {
    pbm: "bg-emerald-50/40 border-emerald-200",
    rkbm: "bg-amber-50/40 border-amber-200",
    customs: "bg-indigo-50/40 border-indigo-200",
  };

export const PBM_RATE_FIELDS: ContractRateFieldDef[] = [
  {
    field: "pbmRatePerTon",
    label: "Tarif per MT",
    converterLabel: "Per MT",
    placeholderIdr: "Contoh: 11000",
    placeholderUsd: "Contoh: 0.75",
  },
  {
    field: "pbmRatePerDoc",
    label: "Tarif per Dokumen",
    converterLabel: "Per Dokumen",
    placeholderIdr: "Contoh: 500000",
    placeholderUsd: "Contoh: 35",
  },
  {
    field: "pbmRateLumpsum",
    label: "Tarif Lumpsum",
    converterLabel: "Lumpsum",
    placeholderIdr: "Contoh: 25000000",
    placeholderUsd: "Contoh: 1500",
  },
];

export const RKBM_BONGKAR_RATE_FIELDS: ContractRateFieldDef[] = [
  {
    field: "rkbmBongkarPerTon",
    label: "Bongkar per MT",
    converterLabel: "Bongkar /MT",
    placeholderIdr: "Contoh: 50 (0 jika gratis)",
    placeholderUsd: "Contoh: 0.05",
  },
  {
    field: "rkbmBongkarPerDoc",
    label: "Bongkar per Dokumen",
    converterLabel: "Bongkar /Doc",
    placeholderIdr: "Contoh: 500000",
    placeholderUsd: "Contoh: 35",
  },
  {
    field: "rkbmBongkarLumpsum",
    label: "Bongkar Lumpsum",
    converterLabel: "Bongkar Lumpsum",
    placeholderIdr: "Contoh: 15000000",
    placeholderUsd: "Contoh: 950",
  },
];

export const RKBM_MUAT_RATE_FIELDS: ContractRateFieldDef[] = [
  {
    field: "rkbmMuatPerTon",
    label: "Muat per MT",
    converterLabel: "Muat /MT",
    placeholderIdr: "Contoh: 250 (0 jika gratis)",
    placeholderUsd: "Contoh: 0.05",
  },
  {
    field: "rkbmMuatPerDoc",
    label: "Muat per Dokumen",
    converterLabel: "Muat /Doc",
    placeholderIdr: "Contoh: 350000",
    placeholderUsd: "Contoh: 25",
  },
  {
    field: "rkbmMuatLumpsum",
    label: "Muat Lumpsum",
    converterLabel: "Muat Lumpsum",
    placeholderIdr: "Contoh: 15000000",
    placeholderUsd: "Contoh: 950",
  },
];

export const KEPABEANAN_RATE_FIELDS: ContractRateFieldDef[] = [
  {
    field: "kepabeananPerTon",
    label: "Kepabeanan per MT",
    converterLabel: "Pabean /MT",
    placeholderIdr: "Contoh: 100",
    placeholderUsd: "Contoh: 0.05",
  },
  {
    field: "kepabeananFee",
    label: "Kepabeanan per Dokumen",
    converterLabel: "Pabean /Doc",
    placeholderIdr: "Contoh: 12000000",
    placeholderUsd: "Contoh: 750",
  },
  {
    field: "kepabeananLumpsum",
    label: "Kepabeanan Lumpsum",
    converterLabel: "Pabean Lumpsum",
    placeholderIdr: "Contoh: 20000000",
    placeholderUsd: "Contoh: 1250",
  },
];

export const COO_RATE_FIELDS: ContractRateFieldDef[] = [
  {
    field: "cooPerTon",
    label: "COO per MT",
    converterLabel: "COO /MT",
    placeholderIdr: "Contoh: 50",
    placeholderUsd: "Contoh: 0.02",
  },
  {
    field: "cooFee",
    label: "COO per Dokumen",
    converterLabel: "COO /Doc",
    placeholderIdr: "Contoh: 2000000",
    placeholderUsd: "Contoh: 125",
  },
  {
    field: "cooLumpsum",
    label: "COO Lumpsum",
    converterLabel: "COO Lumpsum",
    placeholderIdr: "Contoh: 5000000",
    placeholderUsd: "Contoh: 300",
  },
];
