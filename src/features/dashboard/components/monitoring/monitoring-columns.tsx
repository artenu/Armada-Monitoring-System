import type {
  MonitoringColumn,
  MonitoringServiceTab,
} from "@/types/dashboard/dashboardTypes";
import {
  CustomerCell,
  FleetCell,
  OrderDateCell,
  RouteCell,
  ServiceCell,
  StatusCell,
  TonnageCell,
  WorkDateCell,
} from "./CommonCells";
import {
  CooCell,
  CustomsVesselCell,
  FenderServicesCell,
  LocationCell,
  MotherVesselCell,
  PodCell,
  PositionCell,
  RkbmTypeCell,
  SiDocCell,
} from "./ServiceCells";

// Kolom yang sama di semua tab (frame D / E1-E4)
const orderDate: MonitoringColumn = {
  key: "orderDate",
  header: "Tgl. Order",
  width: "w-[112px]",
  sortKey: "orderDate",
  render: (o) => <OrderDateCell order={o} />,
};
const workDate: MonitoringColumn = {
  key: "workDate",
  header: "Tgl. Pekerjaan",
  width: "w-[124px]",
  sortKey: "workDate",
  render: (o) => <WorkDateCell order={o} />,
};
const customer = (width: string): MonitoringColumn => ({
  key: "customer",
  header: "Customer",
  width,
  render: (o) => <CustomerCell order={o} />,
});
/** Armada di tab layanan: tanpa baris MV (PBM punya kolom Mother Vessel sendiri) */
const fleet = (width: string): MonitoringColumn => ({
  key: "fleet",
  header: "Armada (TB / BG)",
  width,
  render: (o, ctx) => <FleetCell order={o} ctx={ctx} subline="none" />,
});
const tonnage = (header: string): MonitoringColumn => ({
  key: "tonnage",
  header,
  width: "w-[116px]",
  align: "right",
  render: (o) => <TonnageCell order={o} />,
});
const status: MonitoringColumn = {
  key: "status",
  header: "Status",
  width: "w-[170px]",
  render: (o, ctx) => <StatusCell order={o} now={ctx.now} />,
};

/** Kolom per tab layanan: tab Semua umum, tab layanan menyesuaikan data layanan itu */
export const MONITORING_COLUMNS: Record<MonitoringServiceTab, MonitoringColumn[]> =
  {
    all: [
      orderDate,
      workDate,
      customer("w-[164px]"),
      {
        key: "service",
        header: "Layanan",
        width: "w-[140px]",
        render: (o) => <ServiceCell order={o} />,
      },
      {
        key: "fleet",
        header: "Armada (TB / BG)",
        width: "w-[250px]",
        render: (o, ctx) => <FleetCell order={o} ctx={ctx} subline="vessel" />,
      },
      {
        key: "route",
        header: "Rute / Lokasi",
        width: "w-[246px]",
        render: (o, ctx) => <RouteCell order={o} ctx={ctx} />,
      },
      tonnage("Tonase"),
      status,
    ],
    pbm: [
      orderDate,
      workDate,
      customer("w-[160px]"),
      {
        key: "vessel",
        header: "Mother Vessel",
        width: "w-[150px]",
        render: (o) => <MotherVesselCell order={o} />,
      },
      fleet("w-[230px]"),
      {
        key: "route",
        header: "Jetty / Lokasi",
        width: "w-[230px]",
        render: (o, ctx) => <RouteCell order={o} ctx={ctx} showJetty />,
      },
      tonnage("Tonase"),
      status,
    ],
    rkbm: [
      orderDate,
      workDate,
      customer("w-[160px]"),
      {
        key: "rkbmType",
        header: "Jenis RKBM",
        width: "w-[130px]",
        render: (o) => <RkbmTypeCell order={o} />,
      },
      fleet("w-[230px]"),
      {
        key: "pod",
        header: "POD (Tujuan)",
        width: "w-[200px]",
        render: (o) => <PodCell order={o} />,
      },
      {
        key: "position",
        header: "Posisi Terakhir",
        width: "w-[180px]",
        render: (o, ctx) => <PositionCell order={o} now={ctx.now} />,
      },
      status,
    ],
    customs: [
      orderDate,
      workDate,
      customer("w-[164px]"),
      {
        key: "vessel",
        header: "Kapal / Moda",
        width: "w-[220px]",
        render: (o, ctx) => <CustomsVesselCell order={o} ctx={ctx} />,
      },
      {
        key: "location",
        header: "Lokasi",
        width: "w-[190px]",
        render: (o) => <LocationCell order={o} />,
      },
      {
        key: "coo",
        header: "COO",
        width: "w-[110px]",
        render: (o) => <CooCell order={o} />,
      },
      {
        key: "siDoc",
        header: "Dokumen SI",
        width: "w-[180px]",
        render: (o) => <SiDocCell order={o} />,
      },
      status,
    ],
    fender: [
      orderDate,
      workDate,
      customer("w-[170px]"),
      {
        key: "vessel",
        header: "Mother Vessel",
        width: "w-[160px]",
        render: (o) => <MotherVesselCell order={o} />,
      },
      {
        key: "location",
        header: "Lokasi Kerja (STS)",
        width: "w-[200px]",
        render: (o) => <LocationCell order={o} />,
      },
      {
        key: "services",
        header: "Jasa",
        width: "w-[180px]",
        render: (o) => <FenderServicesCell order={o} />,
      },
      tonnage("Muatan / Tonase"),
      status,
    ],
  };
