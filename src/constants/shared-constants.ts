import {
  LayoutDashboard,
  CalendarDays,
  Ship,
  Receipt,
  Users,
  Anchor,
  Boxes,
  MapPin,
  Navigation,
  Building2,
  DollarSign,
  Landmark,
  ChartColumnBig,
} from "lucide-react";
import type {
  NavChildItem,
  NavItem,
} from "@/types/components/shared/sharedTypes";

export const navigationItems: NavItem[] = [
  { name: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  {
    name: "Job Sales",
    to: "/jobs",
    icon: CalendarDays,
    roles: ["admin", "direktur", "sales", "sales_ops"],
  },
  {
    name: "Job Operational",
    to: "/operational",
    icon: Ship,
    roles: ["admin", "direktur", "operasional", "sales_ops"],
  },
  {
    name: "Tracking Lokasi",
    to: "/tracking-lokasi",
    icon: MapPin,
    roles: ["admin", "direktur", "operasional", "sales_ops", "sales"],
  },
  {
    name: "Job Finance",
    to: "/billing",
    icon: Receipt,
    roles: ["admin", "direktur", "finance"],
  },
  {
    name: "Analytics",
    to: "/analytics",
    icon: ChartColumnBig,
    roles: ["admin", "direktur", "finance"],
  },
  {
    name: "User Management",
    to: "/users",
    icon: Users,
    roles: ["admin", "direktur"],
  },
];

export const masterDataChildren: NavChildItem[] = [
  { name: "Customer", to: "/master-data/customer", icon: Users },
  { name: "Tarif Kontrak", to: "/master-data/tarif", icon: DollarSign },
  { name: "Tarif PNBP", to: "/master-data/pnbp", icon: Landmark },
  { name: "Mother Vessel", to: "/master-data/vessel", icon: Ship },
  { name: "Tug Boat", to: "/master-data/tug-boat", icon: Anchor },
  { name: "Barge", to: "/master-data/barge", icon: Boxes },
  { name: "Agen Kapal", to: "/master-data/agen", icon: Building2 },
  { name: "Lokasi Operasional", to: "/master-data/lokasi", icon: MapPin },
  { name: "POL (Loading)", to: "/master-data/pol", icon: Navigation },
  { name: "POD (Discharge)", to: "/master-data/pod", icon: MapPin },
];
