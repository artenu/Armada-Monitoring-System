import { useMasterData } from "@/features/master/hooks/useMasterData";
import {
  MasterHeader,
  MasterTabBar,
  MasterSearchBar,
  MasterItemTable,
  ContractRateTable,
  PnbpRateTable,
  MasterItemModal,
  ContractRateModal,
  PnbpRateModal,
  NpwpPreviewModal,
} from "@/features/master/components";

export const MasterDataPage = () => {
  const master = useMasterData();

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* 1. Header & Aksi Tambah */}
      <MasterHeader
        isTarifTab={master.isTarifTab}
        isPnbpTab={master.isPnbpTab}
        currentConfig={master.currentConfig}
        onAdd={
          master.isPnbpTab
            ? master.handleOpenAddPnbp
            : master.isTarifTab
              ? master.handleOpenAddContract
              : master.handleOpenAddModal
        }
      />

      {/* 2. Tab Kategori Master Data */}
      <MasterTabBar
        tabItems={master.tabItems}
        isTarifTab={master.isTarifTab}
        isPnbpTab={master.isPnbpTab}
        activeTab={master.activeTab}
        onSelectTab={master.handleSelectTab}
        getTabCount={master.getTabCount}
      />

      {/* 3. Bar Pencarian */}
      <MasterSearchBar
        isTarifTab={master.isTarifTab}
        isPnbpTab={master.isPnbpTab}
        currentConfig={master.currentConfig}
        searchQuery={master.searchQuery}
        onSearchChange={master.setSearchQuery}
      />

      {/* 4. Tabel Master (Tarif PNBP, Tarif Kontrak, atau Master Reguler) */}
      {master.isPnbpTab ? (
        <PnbpRateTable
          rates={master.filteredPnbpRates}
          onEdit={master.handleOpenEditPnbp}
          onDelete={master.handleDeletePnbpRate}
        />
      ) : master.isTarifTab ? (
        <ContractRateTable
          contracts={master.filteredContracts}
          onEdit={master.handleOpenEditContract}
          onDelete={master.handleDeleteContract}
        />
      ) : (
        <MasterItemTable
          items={master.filteredItems}
          activeTab={master.activeTab}
          currentConfig={master.currentConfig}
          onEdit={master.handleOpenEditModal}
          onDelete={master.handleDeleteItem}
        />
      )}

      {/* 5. Modals */}
      <MasterItemModal
        isOpen={master.isModalOpen}
        editingItem={master.editingItem}
        activeTab={master.activeTab}
        currentConfig={master.currentConfig}
        formData={master.formData}
        onFormDataChange={master.setFormData}
        onSave={master.handleSaveItem}
        onClose={() => master.setIsModalOpen(false)}
        onPreviewNpwp={master.setPreviewNpwp}
        isSaving={master.isSavingMaster}
        nameError={master.masterNameError}
        saveError={master.masterSaveError}
      />

      <ContractRateModal
        isOpen={master.isContractModalOpen}
        editingContract={master.editingContract}
        customers={master.dataStore.customer}
        contractForm={master.contractForm}
        onFormChange={master.setContractForm}
        onSave={master.handleSaveContract}
        onClose={() => master.setIsContractModalOpen(false)}
        isSaving={master.isSavingContract}
        saveError={master.contractSaveError}
      />

      <PnbpRateModal
        isOpen={master.isPnbpModalOpen}
        editingRate={master.editingPnbpRate}
        ports={master.portOptions}
        formData={master.pnbpForm}
        onFormChange={master.setPnbpForm}
        onSave={master.handleSavePnbpRate}
        onClose={() => master.setIsPnbpModalOpen(false)}
        isSaving={master.isSavingPnbp}
        saveError={master.pnbpSaveError}
      />

      <NpwpPreviewModal
        previewData={master.previewNpwp}
        onClose={() => master.setPreviewNpwp(null)}
      />
    </div>
  );
};
