import { stripVesselPrefix } from "@/utils/formatters";

const NameLine = ({ tag, name }: { tag: "TB" | "BG"; name: string }) => {
  const trimmed = name.trim();
  return (
    <span className="flex items-center gap-1.5">
      <span className="w-6 shrink-0 rounded bg-slate-100 text-center text-[9.5px] font-bold text-slate-500">
        {tag}
      </span>
      <span
        className={
          trimmed ? "font-semibold text-slate-900" : "text-slate-400"
        }>
        {trimmed ? stripVesselPrefix(trimmed) : "-"}
      </span>
    </span>
  );
};

/** Nama tug boat dan tongkang satu pasangan armada, ditumpuk dua baris. */
export const FleetPairName = ({
  number,
  tugBoat,
  barge,
}: {
  /** Nomor pasangan; dikosongkan bila order hanya punya satu pasangan */
  number?: number;
  tugBoat: string;
  barge: string;
}) => (
  <div className="flex items-start gap-1.5 text-xs">
    {number !== undefined && (
      <span className="font-mono text-[10.5px] text-slate-400">{number}.</span>
    )}
    <div className="space-y-0.5">
      <NameLine tag="TB" name={tugBoat} />
      <NameLine tag="BG" name={barge} />
    </div>
  </div>
);
