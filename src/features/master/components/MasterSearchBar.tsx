import { SearchInput } from "@/components/forms";
import type { MasterSearchBarProps } from "@/types/master/master-data";

export const MasterSearchBar = ({
  isTarifTab,
  isPnbpTab,
  currentConfig,
  searchQuery,
  onSearchChange,
}: MasterSearchBarProps) => (
  <SearchInput
    placeholder={
      isPnbpTab
        ? "Cari nama pelabuhan, SK acuan, atau catatan tarif PNBP..."
        : isTarifTab
          ? "Cari nama customer, kode, atau catatan tarif kontrak..."
          : `Cari nama, kode, atau detail ${currentConfig.label}...`
    }
    value={searchQuery}
    onChange={(e) => onSearchChange(e.target.value)}
    onClear={() => onSearchChange("")}
  />
);
