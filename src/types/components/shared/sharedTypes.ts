import type { User } from "@/types";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  name: string;
  to: string;
  icon: LucideIcon;
  roles?: User["role"][];
}

export interface NavChildItem {
  name: string;
  to: string;
  icon: LucideIcon;
}
