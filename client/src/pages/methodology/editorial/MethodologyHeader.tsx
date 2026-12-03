import { UnifiedHeader, UnifiedHeaderSpacer } from "@/components/UnifiedHeader";

export type MethodologyNavKey = "overview" | "outpatient" | "ed" | "inpatient" | "nursing" | "continuum";

const SETTINGS: { key: MethodologyNavKey; label: string }[] = [
  { key: "outpatient", label: "Outpatient" },
  { key: "ed", label: "Emergency" },
  { key: "inpatient", label: "Inpatient" },
  { key: "nursing", label: "Nursing" },
];

/**
 * Shared chrome for every editorial methodology page: back, the ABRIDGE
 * wordmark, and one switcher used identically on the four setting pages and
 * the continuum capstone, so navigation never looks different between them.
 */
export function MethodologyHeader({
  active,
  activeLabel,
  onBack,
  onHome,
  onNavigate,
  // The Ambient Documentation story is the only page that takes the default.
  // Care Signals / CDS / Pre-Bill each pass their own product name, so leaving
  // this as "The Value Methodology" meant the flagship row on The Case opened a
  // page whose rail announced a different thing than the row you clicked.
  railLabel = "Ambient Documentation",
}: {
  active?: MethodologyNavKey;
  activeLabel: string;
  onBack: () => void;
  onHome: () => void;
  /** Omit to render the chrome WITHOUT the switcher — a standalone story page
   *  (Pre-Bill) has nowhere to switch to, and an empty tab group reads broken. */
  onNavigate?: (key: MethodologyNavKey) => void;
  /** The small rail caption beside the wordmark. */
  railLabel?: string;
}) {
  const tab = (isActive: boolean) =>
    isActive
      ? "text-[12px] font-bold rounded-[9px] px-3 py-1.5 bg-white shadow-sm text-[#1A1A1A]"
      : "text-[12px] font-semibold rounded-[9px] px-3 py-1.5 text-[#565250] hover:text-[#443A32] transition-colors";

  // The setting switcher, for the Ambient methodology pages only.
  const tabs = onNavigate ? (
    <div className="hidden md:flex items-center gap-1 bg-[#F2EDE5] rounded-[12px] p-1">
      <button onClick={() => onNavigate("overview")} className={tab(active === "overview")}>
        The Methodology
      </button>
      <span className="w-px h-4 bg-[#DCD3C6] mx-1" />
      {SETTINGS.map((s) => (
        <button key={s.key} onClick={() => onNavigate(s.key)} className={tab(s.key === active)}>
          {s.label}
        </button>
      ))}
      <span className="w-px h-4 bg-[#DCD3C6] mx-1" />
      <button onClick={() => onNavigate("continuum")} className={tab(active === "continuum")}>
        Across settings
      </button>
    </div>
  ) : undefined;

  // The same shell as every other screen in the app: wordmark, one divider,
  // Back on the left; "The Case · <story>" centered. Story pages used to draw
  // their own narrower header with a second tan divider and a spaced-caps
  // label, which read as a different product.
  return (
    <>
      <UnifiedHeader
        pathType="attain"
        pathLabel="The Case"
        stepName={railLabel}
        onBack={onBack}
        onHome={onHome}
        centerContent={tabs}
      />
      <UnifiedHeaderSpacer />
      <span className="sr-only">{activeLabel}</span>
    </>
  );
}
