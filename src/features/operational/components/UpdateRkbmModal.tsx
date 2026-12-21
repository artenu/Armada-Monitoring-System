import { Compass, Save } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { useUpdateRkbmModal } from "../hooks/useUpdateRkbmModal";
import { RkbmFleetSection } from "./RkbmFleetSection";
import { RkbmScheduleSection } from "./RkbmSchedule";
import { RkbmChecklistSection } from "./RkbmChecklistSection";
import { RkbmPnbpDocsSection } from "./RkbmPnbpDocsSection";
import { PbmPnbpDocsSection } from "./PbmPnbpDocsSection";
import { OperationalFinanceTriggerSection } from "./OperationalFinanceTriggerSection";
import { RevisionNotice } from "@/components/shared/RevisionNotice";
import { isRkbmService } from "@/data/service-constants";
import type { UpdateRkbmFormProps, UpdateRkbmModalProps } from "@/types";
import { MasterItemModal } from "@/features/master/components";
import { MASTER_CONFIGS } from "@/data/master-configs";

const UpdateRkbmForm = ({ order, onClose, onSave }: UpdateRkbmFormProps) => {
  const form = useUpdateRkbmModal({ order, onClose, onSave });
  const isRkbm = isRkbmService(order.service);
  return (
    <>
      <Modal
        isOpen={true}
        onClose={onClose}
        icon={Compass}
        title="Monitoring Operasional & Pergerakan Armada"
        description={`Order: ${order.id} • ${order.vessel || order.bargeNomination || "-"} (${order.customer})`}
        maxWidth="4xl">
        <form
          noValidate
          onSubmit={(e) => void form.handleSubmit(e)}
          className="p-5 space-y-5">
          <RevisionNotice order={order} />

          {/* SEKSI 1: DATA PLOTTING ARMADA SALES (Read-Only) & KOORDINASI LAPANGAN */}
          <RkbmFleetSection
            order={order}
            captainPhone={form.captainPhone}
            onCaptainPhoneChange={form.setCaptainPhone}
            agent={form.agent}
            onAgentChange={form.setAgent}
            agentPhone={form.agentPhone}
            onAgentPhoneChange={form.setAgentPhone}
            agentOptions={form.agentOptions}
            mooringPic={form.mooringPic}
            onMooringPicChange={form.setMooringPic}
            onAddNewAgent={form.handleOpenAddAgent}
          />

          {/* SEKSI 2: JADWAL & ETA LAPANGAN */}
          <RkbmScheduleSection
            order={order}
            showMuat={form.showMuat}
            showBongkar={form.showBongkar}
            commencedDate={form.commencedDate}
            onCommencedDateChange={form.setCommencedDate}
            completedDate={form.completedDate}
            onCompletedDateChange={form.setCompletedDate}
            etaPol={form.etaPol}
            onEtaPolChange={form.setEtaPol}
            etaPod={form.etaPod}
            onEtaPodChange={form.setEtaPod}
            loadingStartDate={form.loadingStartDate}
            onLoadingStartDateChange={form.setLoadingStartDate}
            loadingEndDate={form.loadingEndDate}
            onLoadingEndDateChange={form.setLoadingEndDate}
            dischargeStartDate={form.dischargeStartDate}
            onDischargeStartDateChange={form.setDischargeStartDate}
            dischargeEndDate={form.dischargeEndDate}
            onDischargeEndDateChange={form.setDischargeEndDate}
            operationalNotes={form.operationalNotes}
            onOperationalNotesChange={form.setOperationalNotes}
          />

          {/* SEKSI 3: CHECKLIST DOKUMEN OPERASIONAL - HANYA UNTUK LAYANAN RKBM (MOM 23 & 24 Nov) */}
          {isRkbm && (
            <RkbmChecklistSection
              hasSkab={form.hasSkab}
              onHasSkabChange={form.setHasSkab}
              hasSkb={form.hasSkb}
              onHasSkbChange={form.setHasSkb}
              hasRoyalty={form.hasRoyalty}
              onHasRoyaltyChange={form.setHasRoyalty}
              hasLhv={form.hasLhv}
              onHasLhvChange={form.setHasLhv}
              hasBo={form.hasBo}
              onHasBoChange={form.setHasBo}
              docFiles={form.docFiles}
              existingDocNames={{
                hasSkab: order.skabFileName,
                hasSkb: order.skbFileName,
                hasRoyalty: order.royaltyFileName,
                hasLhv: order.lhvFileName,
                hasBo: order.boFileName,
              }}
              existingDocUrls={{
                hasSkab: order.skabFileUrl,
                hasSkb: order.skbFileUrl,
                hasRoyalty: order.royaltyFileUrl,
                hasLhv: order.lhvFileUrl,
                hasBo: order.boFileUrl,
              }}
              onDocFileChange={form.handleDocFileChange}
            />
          )}

          {/* SEKSI 4: DOKUMEN PNBP - HANYA RKBM (opsional, bukan trigger finance) */}
          {isRkbm && (
            <RkbmPnbpDocsSection
              order={order}
              sectionNumber={4}
              pnbpBarangFile={form.pnbpBarangFile}
              setPnbpBarangFile={form.setPnbpBarangFile}
              pnbpPbmFile={form.pnbpPbmFile}
              setPnbpPbmFile={form.setPnbpPbmFile}
            />
          )}

          {/* SEKSI 3: DOKUMEN PNBP PBM - menurut pelabuhan (opsional, bukan trigger finance) */}
          {form.pbmPnbpDocs && (
            <PbmPnbpDocsSection
              order={order}
              sectionNumber={3}
              portName={form.pbmPnbpDocs.portName}
              docs={form.pbmPnbpDocs.docs}
              files={form.pbmPnbpFiles}
              onFileChange={form.handlePbmPnbpFileChange}
            />
          )}

          {/* SEKSI 3/4/5: DOKUMEN KESIAPAN PENAGIHAN (FINANCE TRIGGER) */}
          <OperationalFinanceTriggerSection
            order={order}
            sectionNumber={isRkbm ? 5 : form.pbmPnbpDocs ? 4 : 3}
            rkbmMuatFile={form.rkbmMuatFile}
            setRkbmMuatFile={form.setRkbmMuatFile}
            rkbmBongkarFile={form.rkbmBongkarFile}
            setRkbmBongkarFile={form.setRkbmBongkarFile}
            sofFile={form.sofFile}
            mooringReportFile={form.mooringReportFile}
            setMooringReportFile={form.setMooringReportFile}
            mooringJobOrderFile={form.mooringJobOrderFile}
            setMooringJobOrderFile={form.setMooringJobOrderFile}
            setSofFile={form.setSofFile}
            fenderFile={form.fenderFile}
            setFenderFile={form.setFenderFile}
            staleweightFile={form.staleweightFile}
            setStaleweightFile={form.setStaleweightFile}
            finalDsrFile={form.finalDsrFile}
            setFinalDsrFile={form.setFinalDsrFile}
            noDamageFile={form.noDamageFile}
            setNoDamageFile={form.setNoDamageFile}
            pebFile={form.pebFile}
            setPebFile={form.setPebFile}
            npeFile={form.npeFile}
            setNpeFile={form.setNpeFile}
            cooFile={form.cooFile}
            setCooFile={form.setCooFile}
            actualCompleteDate={form.actualCompleteDateField}
          />

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2 shrink-0">
            {form.saveError && (
              <span className="mr-auto text-xs font-semibold text-red-600">
                {form.saveError}
              </span>
            )}
            <Button
              variant="outline"
              type="button"
              onClick={onClose}
              disabled={form.isSaving}>
              Batal
            </Button>
            <Button
              variant="primary"
              type="submit"
              leftIcon={Save}
              isLoading={form.isSaving}>
              Simpan Update Operasional
            </Button>
          </div>
        </form>
      </Modal>
      <MasterItemModal
        isOpen={form.isQuickAgentOpen}
        editingItem={null}
        activeTab="agen"
        currentConfig={MASTER_CONFIGS.agen}
        formData={form.quickAgentFormData}
        onFormDataChange={form.setQuickAgentFormData}
        onSave={form.handleSaveQuickAgent}
        onClose={form.handleCloseQuickAgent}
        onPreviewNpwp={() => undefined}
        isSaving={form.isSavingQuickAgent}
      />
    </>
  );
};

export const UpdateRkbmModal = ({
  isOpen,
  order,
  onClose,
  onSave,
}: UpdateRkbmModalProps) => {
  if (!isOpen || !order) {
    return null;
  }
  return (
    <UpdateRkbmForm
      key={order.id}
      order={order}
      onClose={onClose}
      onSave={onSave}
    />
  );
};
