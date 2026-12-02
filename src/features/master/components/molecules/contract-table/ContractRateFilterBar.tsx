import { Filter } from "lucide-react";
import { Select } from "@/components/forms";
import { MASTER_CONTRACT_SERVICE_OPTIONS } from "@/features/master/constants/master-constants";
import type { ContractRateFilterBarProps } from "@/types/master/master-data";

export const ContractRateFilterBar = ({
  selectedService,
  selectedLocation,
  onServiceChange,
  onLocationChange,
}: ContractRateFilterBarProps) => (
  <div className="p-3 bg-white border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-2xs">
    <div className="flex items-center gap-2">
      <Filter className="w-4 h-4 text-slate-500" />
      <span className="text-xs font-bold text-slate-800">
        Kategori Kontrak:
      </span>
    </div>

    <div className="flex flex-wrap items-center gap-2.5">
      <div className="flex items-center gap-1.5">
        <span className="text-[11.5px] text-slate-500">Layanan:</span>
        <div className="w-56">
          <Select
            value={selectedService}
            onChange={(e) => onServiceChange(e.target.value)}
            options={[
              { label: "Semua Layanan (4 Layanan)", value: "ALL" },
              ...MASTER_CONTRACT_SERVICE_OPTIONS.map((opt) =>
                opt.value === "LAYANAN RKBM MUAT/BONGKAR/MUAT & BONGKAR"
                  ? { label: "LAYANAN RKBM MUAT/BONGKAR", value: opt.value }
                  : opt,
              ),
            ]}
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-[11.5px] text-slate-500">Lokasi:</span>
        <div className="w-44">
          <Select
            value={selectedLocation}
            onChange={(e) => onLocationChange(e.target.value)}
            options={[
              { label: "Semua Lokasi", value: "ALL" },
              { label: "Muara Berau", value: "Muara Berau" },
              { label: "Muara Jawa", value: "Muara Jawa" },
              { label: "Jetty CEP", value: "Jetty CEP" },
              { label: "Jetty ADP", value: "Jetty ADP" },
            ]}
          />
        </div>
      </div>
    </div>
  </div>
);
