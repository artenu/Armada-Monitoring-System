import { Compass, Save } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { useUpdateRkbmModal } from "../hooks/useUpdateRkbmModal";
import { RkbmFleetSection } from "./RkbmFleetSection";
import { RkbmScheduleSection } from "./RkbmSchedule";
import { RkbmChecklistSection } from "./RkbmChecklistSection";
import { OperationalFinanceTriggerSection } from "./OperationalFinanceTriggerSection";
import { isRkbmService } from "@/data/service-constants";
import type { UpdateRkbmFormProps, UpdateRkbmModalProps } from "@/types";

const UpdateRkbmForm = ({ order, onClose, onSave }: UpdateRkbmFormProps) => {
  const form = useUpdateRkbmModal({ order, onClose, onSave });
  return (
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
        />

        {/* SEKSI 2: JADWAL & POSISI LAPANGAN / ETA */}
        <RkbmScheduleSection
          order={order}
          showMuat={form.showMuat}
          showBongkar={form.showBongkar}
          position={form.position}
          onPositionChange={form.setPosition}
          positionOptions={form.positionOptions}
          positionUpdatedAt={form.positionUpdatedAt}
          onPositionUpdatedAtChange={form.setPositionUpdatedAt}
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
        {isRkbmService(order.service) && (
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
            hasDsr={form.hasDsr}
            onHasDsrChange={form.setHasDsr}
            docFiles={form.docFiles}
            existingDocNames={{
              hasSkab: order.skabFileName,
              hasSkb: order.skbFileName,
              hasRoyalty: order.royaltyFileName,
              hasLhv: order.lhvFileName,
              hasBo: order.boFileName,
              hasDsr: order.dsrFileName,
            }}
            existingDocUrls={{
              hasSkab: order.skabFileUrl,
              hasSkb: order.skbFileUrl,
              hasRoyalty: order.royaltyFileUrl,
              hasLhv: order.lhvFileUrl,
              hasBo: order.boFileUrl,
              hasDsr: order.dsrFileUrl,
            }}
            onDocFileChange={form.handleDocFileChange}
          />
        )}

        {/* SEKSI 3/4: DOKUMEN KESIAPAN PENAGIHAN (FINANCE TRIGGER) */}
        <OperationalFinanceTriggerSection
          order={order}
          sectionNumber={isRkbmService(order.service) ? 4 : 3}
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
          cooFile={form.cooFile}
          setCooFile={form.setCooFile}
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
