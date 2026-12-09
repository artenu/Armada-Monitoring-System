import { useEffect, useMemo, useState, type SubmitEvent } from "react";
import { AlertCircle, Clock, MapPin, Navigation, Save } from "lucide-react";
import { Button, Modal } from "@/components/ui";
import { Checkbox, Input, SearchableSelect } from "@/components/forms";
import { getMasterLocationList } from "@/data/operational-data";
import { masterService } from "@/features/master/services/master-service";
import { ApiError } from "@/lib/api-client";
import { useOrderStore } from "@/stores/order-store";
import { toast } from "@/stores/toast-store";
import type { OrderItem } from "@/types";
import type {
  FleetPositionDraftRow,
  UpdateOrderPositionPayload,
} from "@/types/Operational/operationalTypes";
import { getErrorMessage } from "@/utils/error";
import { resolveOrderFleetPairs } from "@/features/operational/utils/operational-utils";

interface UpdateLocationModalProps {
  isOpen: boolean;
  order: OrderItem | null;
  onClose: () => void;
  onUpdated?: () => void;
}

const getLocalDateTimeNow = (): string => {
  const now = new Date();
  const tzOffsetMs = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - tzOffsetMs).toISOString().slice(0, 16);
};

const UpdateLocationForm = ({
  order,
  onClose,
  onUpdated,
}: {
  order: OrderItem;
  onClose: () => void;
  onUpdated?: () => void;
}) => {
  const { updateOrderPosition, fetchOrders } = useOrderStore();
  const [locationList, setLocationList] = useState<string[]>(() =>
    getMasterLocationList(),
  );

  useEffect(() => {
    void masterService.preloadAllMasterData().then(() => {
      setLocationList(getMasterLocationList());
    });
  }, []);

  const resolvedPairs = useMemo(() => resolveOrderFleetPairs(order), [order]);
  const hasMultiplePairs = resolvedPairs.length > 1;
  const [initialTimestamp] = useState<string>(() => getLocalDateTimeNow());

  const [position, setPosition] = useState<string>("");
  const [positionUpdatedAt, setPositionUpdatedAt] =
    useState<string>(initialTimestamp);
  const [notes, setNotes] = useState<string>("");
  const [applyToAll, setApplyToAll] = useState<boolean>(true);
  const [pairRows, setPairRows] = useState<FleetPositionDraftRow[]>(() =>
    resolvedPairs.map((pair) => ({
      barge: pair.barge,
      tugBoat: pair.tugBoat,
      currentPosition: pair.position,
      currentPositionUpdatedAt: pair.positionUpdatedAt,
      position: "",
      positionUpdatedAt: initialTimestamp,
    })),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const locationOptions = useMemo(() => {
    const seen = new Set<string>();
    const options: Array<{ value: string; label: string }> = [];
    for (const loc of locationList) {
      const trimmed = loc.trim();
      const key = trimmed.toLowerCase();
      if (trimmed && !seen.has(key)) {
        seen.add(key);
        options.push({ value: trimmed, label: trimmed });
      }
    }
    return options;
  }, [locationList]);

  const handleRowChange = (
    index: number,
    patch: Partial<Pick<FleetPositionDraftRow, "position" | "positionUpdatedAt">>,
  ) => {
    setPairRows((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, ...patch } : row)),
    );
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) {
      return;
    }

    const trimmedNotes = notes.trim();
    let payload: UpdateOrderPositionPayload;

    if (hasMultiplePairs && !applyToAll) {
      const hasAnyPosition = pairRows.some((row) => row.position.trim().length > 0);
      if (!hasAnyPosition) {
        setErrorMessage("Isi minimal satu posisi pasangan armada.");
        return;
      }
      payload = {
        ...(trimmedNotes ? { notes: trimmedNotes } : {}),
        fleetPositions: pairRows.map((row) => {
          const rowPos = row.position.trim();
          return {
            barge: row.barge,
            tugBoat: row.tugBoat,
            position: rowPos,
            ...(rowPos
              ? {
                  positionUpdatedAt:
                    row.positionUpdatedAt || positionUpdatedAt || undefined,
                }
              : {}),
          };
        }),
      };
    } else {
      const trimmedPosition = position.trim();
      if (!trimmedPosition) {
        setErrorMessage("Posisi armada wajib diisi.");
        return;
      }
      payload = {
        position: trimmedPosition,
        ...(positionUpdatedAt ? { positionUpdatedAt } : {}),
        ...(trimmedNotes ? { notes: trimmedNotes } : {}),
      };
    }

    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await updateOrderPosition(order.id, payload);
      toast.success(`Lokasi armada order ${order.id} berhasil diperbarui.`);
      onClose();
    } catch (err) {
      console.error("Gagal memperbarui lokasi armada:", err);
      if (err instanceof ApiError && err.status === 409) {
        void fetchOrders();
        onUpdated?.();
      }
      const errMsg = getErrorMessage(
        err,
        "Gagal memperbarui lokasi armada. Silakan coba lagi.",
      );
      setErrorMessage(errMsg);
      toast.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const useUniformMode = !hasMultiplePairs || applyToAll;

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={MapPin}
      title="Update Lokasi Armada"
      description={`Order: ${order.id} • ${order.vessel || order.bargeNomination || "-"} (${order.customer})`}
      maxWidth={hasMultiplePairs && !applyToAll ? "2xl" : "lg"}>
      <form
        noValidate
        onSubmit={(e) => void handleSubmit(e)}
        className="p-5 space-y-4">
        <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs text-blue-900">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              Tujuan POD: <strong>{order.pod || "-"}</strong>
            </span>
          </div>
          {order.position && (
            <span className="text-[11px] bg-white px-2 py-0.5 rounded border border-blue-200 font-medium">
              Posisi Terakhir: <strong>{order.position}</strong>
            </span>
          )}
        </div>

        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {hasMultiplePairs && (
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <Checkbox
              colorScheme="blue"
              checked={applyToAll}
              onChange={(e) => {
                setApplyToAll(e.target.checked);
                if (errorMessage) {
                  setErrorMessage(null);
                }
              }}
              label="Terapkan ke semua tongkang"
              description={
                applyToAll
                  ? `Lokasi & waktu di bawah diterapkan seragam ke seluruh ${resolvedPairs.length} pasangan armada.`
                  : "Isi posisi & waktu per pasangan armada di bawah (kosongkan baris yang tidak berubah)."
              }
            />
          </div>
        )}

        {useUniformMode ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <SearchableSelect
              label="Posisi Terkini Armada"
              required
              startIcon={MapPin}
              placeholder="Pilih Master Lokasi atau ketik..."
              searchPlaceholder="Cari atau ketik nama lokasi..."
              options={locationOptions}
              value={position}
              onValueChange={(val) => {
                setPosition(val);
                if (errorMessage) {
                  setErrorMessage(null);
                }
              }}
              allowCustomInput
            />
            <Input
              type="datetime-local"
              label="Waktu Posisi"
              startIcon={Clock}
              value={positionUpdatedAt}
              onChange={(e) => setPositionUpdatedAt(e.target.value)}
            />
          </div>
        ) : (
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-0.5">
            {pairRows.map((row, idx) => (
              <div
                key={`${row.tugBoat}-${row.barge}-${idx}`}
                className="p-3 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-start text-xs">
                <div className="sm:col-span-4 space-y-0.5">
                  <span className="font-bold text-slate-800 block">
                    #{idx + 1} {row.tugBoat || "-"} / {row.barge || "-"}
                  </span>
                  <span className="text-[11px] text-slate-500 block">
                    Saat ini:{" "}
                    <strong className="text-slate-700">
                      {row.currentPosition || "Belum Update"}
                    </strong>
                  </span>
                </div>
                <div className="sm:col-span-4">
                  <SearchableSelect
                    label="Posisi Baru"
                    placeholder="Pilih / ketik lokasi..."
                    searchPlaceholder="Cari atau ketik lokasi..."
                    options={[
                      { value: "", label: "— Tidak diubah —" },
                      ...locationOptions,
                    ]}
                    value={row.position}
                    onValueChange={(val) =>
                      handleRowChange(idx, { position: val })
                    }
                    allowCustomInput
                  />
                </div>
                <div className="sm:col-span-4">
                  <Input
                    type="datetime-local"
                    label="Waktu Posisi"
                    value={row.positionUpdatedAt}
                    onChange={(e) =>
                      handleRowChange(idx, {
                        positionUpdatedAt: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <Input
          label="Keterangan Pergerakan (Opsional)"
          placeholder="Contoh: Sandar, menunggu muat"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          helperText="Catatan ini ditambahkan ke riwayat perpindahan lokasi tanpa mengubah keterangan operasional."
        />

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            leftIcon={Save}
            isLoading={isSubmitting}>
            Simpan Lokasi
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export const UpdateLocationModal = ({
  isOpen,
  order,
  onClose,
  onUpdated,
}: UpdateLocationModalProps) => {
  if (!isOpen || !order) {
    return null;
  }

  return (
    <UpdateLocationForm
      key={order.id}
      order={order}
      onClose={onClose}
      onUpdated={onUpdated}
    />
  );
};
