import { Select } from "@/components/forms";
import { CustomsTongkangTugSection } from "@/features/jobs/components/CustomsTongkangTugSection";
import { RkbmFleetPairsSection } from "@/features/jobs/components/RkbmFleetPairsSection";
import type { EditJobRouteAndFleetSectionProps } from "@/types/jobs/jobTypes";

/** Gabungan master POL + POD tanpa duplikat (RKBM: jetty juga bisa menjadi POD) */
const mergeRouteOptions = (polList: string[], podList: string[]) => {
  const seen = new Set<string>();
  return [...polList, ...podList].filter((name) => {
    const key = name.trim().toLowerCase();
    if (!key || seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};

export const EditJobRouteAndFleetSection = ({
  order,
  isEditable,
  isPbm,
  isCustoms,
  isFenderMooring,
  transportMode,
  masterOptions,
  customsFleetPairs,
  isRkbm,
  rkbmFleetPairs,
  onAddRkbmPairRow,
  onRemoveRkbmPairRow,
  onRkbmPairChange,
  register,
  setValue,
  errors,
  renderEstimatedTonnageField,
  onAddPairRow,
  onRemovePairRow,
  onPairChange,
  handleAddNewMaster,
}: EditJobRouteAndFleetSectionProps) => (
  <>
    {(isPbm || (isCustoms && transportMode === "Vessel")) && (
      <>
        <Select
          label={isPbm ? "POL/POD" : "POL / POD"}
          required={isPbm}
          disabled={!isEditable}
          defaultValue={order?.pol || ""}
          error={errors.pol?.message}
          {...register("pol", {
            onChange: (e: React.ChangeEvent<HTMLSelectElement>) => {
              setValue("pod", e.target.value, { shouldValidate: false });
            },
          })}>
          <option value="">Pilih POL/POD...</option>
          {Array.from(
            new Set([...masterOptions.polList, ...masterOptions.podList]),
          ).map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </Select>
        {isCustoms && renderEstimatedTonnageField()}
      </>
    )}

    {!isFenderMooring && !isCustoms && !isPbm && (
      <>
        <Select
          label="POL (Pelabuhan Muat)"
          required
          disabled={!isEditable}
          defaultValue={order?.pol}
          error={errors.pol?.message}
          {...register("pol")}>
          {(isRkbm
            ? mergeRouteOptions(masterOptions.polList, masterOptions.podList)
            : masterOptions.polList
          ).map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </Select>

        <Select
          label="POD (Pelabuhan Bongkar)"
          required
          disabled={!isEditable}
          defaultValue={order?.pod}
          error={errors.pod?.message}
          {...register("pod")}>
          {(isRkbm
            ? mergeRouteOptions(masterOptions.polList, masterOptions.podList)
            : masterOptions.podList
          ).map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
          {!masterOptions.podList.includes("Lainnya") && (
            <option value="Lainnya">Lainnya</option>
          )}
        </Select>
      </>
    )}

    {isRkbm && (
      <div className="sm:col-span-2">
        <RkbmFleetPairsSection
          pairs={rkbmFleetPairs}
          bargeList={masterOptions.bargeList}
          tugList={masterOptions.tugList}
          disabled={!isEditable}
          bargeError={errors.bargeNomination?.message}
          tugError={errors.tugBoat?.message}
          tonnageError={errors.estimatedTonnage?.message}
          onAddPair={onAddRkbmPairRow}
          onRemovePair={onRemoveRkbmPairRow}
          onChangePair={onRkbmPairChange}
          onAddNewMaster={handleAddNewMaster}
        />
      </div>
    )}

    {isCustoms && transportMode === "Tongkang" && (
      <div className="sm:col-span-2">
        <CustomsTongkangTugSection
          pairs={customsFleetPairs}
          bargeList={masterOptions.bargeList}
          tugList={masterOptions.tugList}
          disabled={!isEditable}
          bargeError={errors.bargeNomination?.message}
          tugError={errors.tugBoat?.message}
          tonnageError={errors.estimatedTonnage?.message}
          onAddPair={onAddPairRow}
          onRemovePair={onRemovePairRow}
          onChangePair={onPairChange}
          onAddNewMaster={handleAddNewMaster}
        />
      </div>
    )}
  </>
);
