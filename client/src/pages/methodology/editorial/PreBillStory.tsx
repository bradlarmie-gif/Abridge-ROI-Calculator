import { useRef, useState } from "react";
import { MethodologyHeader } from "./MethodologyHeader";
import { BODY, INK, LABEL, CaseHero, Num, SoWhat, WhyOnly, Guardrails, NextUp, type SoWhatRow } from "./caseKit";
import { CardFoot, ChartCard, ChartWindow, Ledger, PaneHead, useAutoplay, useHover, useTimeline, type LedgerRow } from "./chartKit";

interface Props {
  onBack: () => void;
  onHome: () => void;
  /** "See what it's worth" goes to The Numbers. */
  onNumbers?: () => void;
}

/**
 * The Case · Pre-Bill.
 *
 * One stay, shown as the review it is: the coded claim across the top, the
 * chart underneath grouped by source (labs, imaging, meds and orders, vitals,
 * notes), and the Abridge Pre-Bill panel beside it. "Run pre-bill review"
 * reads each source in turn, marks the items that support a discrepancy, and
 * builds the two discrepancies with their evidence, then what the DRG would
 * be if CDI and coding agree. No voice: Pre-Bill reads the record.
 *
 * COPY RULES, because this page is read by people who will hold us to it:
 *  - Verbs are observational: compares, shows, assesses. Never finds,
 *    corrects, recovers, captures or increases.
 *  - Capability and guardrail lines come from the cleared Pre-Bill deck and
 *    the public Pre-Bill launch material (reviews inpatient claims before
 *    submission; compares coded diagnoses and DRG to the documentation; shows
 *    the evidence behind every discrepancy; assesses present-on-admission
 *    status; doesn't change documentation, codes or claim status). The Reid
 *    Health line is their published quote. New framing lines need a
 *    compliance read before this ships to customers.
 *  - No dollars. The money lives in The Numbers.
 *
 * The stay is illustrative and the coding logic is checked: heart failure,
 * unspecified, with no CC or MCC groups to DRG 293. Echo EF 25%, BNP 1,840,
 * pulmonary edema and IV diuresis support acute on chronic systolic heart
 * failure as principal. SpO2 86% on room air, pO2 55 mmHg, a respiratory rate
 * of 28 and BiPAP support acute respiratory failure with hypoxia (an MCC), so
 * the record supports DRG 291. A stage 3 pressure injury is a hospital-acquired
 * condition category, so POA status matters to HAC reporting (so-what row).
 */

const ROWS: SoWhatRow[] = [
  {
    m: 1,
    h: "The evidence comes with it.",
    b: "Every discrepancy is shown with the documentation behind it, so CDI and coding have something specific to work with instead of finding out from a denial letter.",
    domain: "Workforce",
  },
  {
    m: 2,
    h: "Checked before it bills, not weeks after.",
    b: "Reviews inpatient claims before submission, comparing the coded diagnoses and DRG against what the clinical documentation supports.",
    domain: "Revenue",
  },
  {
    m: null,
    h: "Present on admission, checked.",
    b: "Helps teams assess whether a condition was present on admission, which affects hospital-acquired condition reporting.",
    domain: "Quality",
  },
];

const GUARDRAILS = [
  "Doesn't change documentation, codes, or claim status",
  "CDI and coding retain final decision authority",
  "Does not autonomously code, change, or submit a claim",
];

const FLOW = ["Admission", "Notes", "Discharge", "Coding", "Pre-Bill", "Submission"];

const CODED_DX = ["Heart failure, unspecified", "Essential hypertension", "Type 2 diabetes"];

/** The chart by source. `m` ties an item to the discrepancy it supports. */
const SOURCES: { name: string; wide?: boolean; items: { k: string; v: string; m?: number }[] }[] = [
  { name: "Labs", items: [
    { k: "BNP", v: "1,840 pg/mL", m: 1 },
    { k: "ABG, room air", v: "pO2 55 mmHg", m: 2 },
    { k: "Creatinine", v: "1.3 mg/dL" },
    { k: "A1c", v: "7.1%" },
  ] },
  { name: "Imaging", items: [
    { k: "Echo, Day 1", v: "EF 25%, dilated LV", m: 1 },
    { k: "Chest X-ray", v: "Pulmonary edema", m: 1 },
  ] },
  { name: "Meds and orders", items: [
    { k: "Furosemide", v: "40 mg IV twice daily", m: 1 },
    { k: "BiPAP", v: "Started Day 1, off Day 3", m: 2 },
    { k: "Metformin", v: "Held during stay" },
  ] },
  { name: "Vitals", items: [
    { k: "SpO2, Day 1", v: "86% on room air", m: 2 },
    { k: "Resp rate, Day 1", v: "28 per minute", m: 2 },
  ] },
  { name: "Notes", wide: true, items: [
    { k: "H&P, Day 1", v: "“…presenting in acute decompensation…”", m: 1 },
    { k: "Progress note, Day 1", v: "“…increased work of breathing…”", m: 2 },
    { k: "Discharge summary", v: "“Heart failure exacerbation, improved.”" },
  ] },
];

const DISCREPANCIES = [
  { m: 1, title: "Heart failure specificity", coded: "Heart failure, unspecified", supports: "Acute on chronic systolic heart failure", evidence: "Echo EF 25% · BNP 1,840 · IV furosemide · H&P" },
  { m: 2, title: "Not coded", coded: "Nothing", supports: "Acute respiratory failure with hypoxia, an MCC", evidence: "SpO2 86% room air · pO2 55 · BiPAP · progress note" },
];

const LEDGER: LedgerRow[] = [
  { m: 1, what: "Heart failure", before: "Heart failure, unspecified", after: "Acute on chronic systolic: echo, BNP, IV diuretic" },
  { m: 2, what: "Breathing", before: "Not coded", after: "Acute respiratory failure with hypoxia: SpO2, ABG, BiPAP" },
  { m: 3, what: "The DRG", before: "293, without CC or MCC", after: "291, with MCC" },
];

const SMALL = "text-[10px] font-extrabold tracking-[0.08em] uppercase text-[#8A827C]";

export default function PreBillStory({ onBack, onHome, onNumbers }: Props) {
  const { active, setActive, on, bind } = useHover();
  const t = useTimeline();
  const [reading, setReading] = useState(-1);
  const [found, setFound] = useState<string[]>([]);
  const [result, setResult] = useState(false);
  const playRef = useRef<HTMLDivElement>(null);

  const play = () => {
    const steps: [number, () => void][] = [];
    SOURCES.forEach((s, i) => {
      steps.push([i ? 250 : 200, () => setReading(i)]);
      s.items.forEach((it) => {
        if (it.m) steps.push([300, () => setFound((f) => [...f, `${s.name}/${it.k}`])]);
      });
      steps.push([450, () => {}]);
    });
    steps.push([300, () => { setReading(-1); setResult(true); }]);
    t.run(steps, () => { setReading(-1); setFound([]); setResult(false); });
  };
  useAutoplay(playRef, play);

  const live = t.status === "live";
  const foundM = (m: number) => SOURCES.some((s) => s.items.some((it) => it.m === m && found.includes(`${s.name}/${it.k}`)));
  const hits = [1, 2].filter(foundM).concat(result ? [3] : []);
  const read = live ? (reading >= 0 ? `Reading ${SOURCES[reading].name.toLowerCase()}` : "Reading") : t.status === "done" ? "5 sources read" : "5 sources";

  return (
    <div className="min-h-screen flow-root bg-[#FFFFFF] text-[#565250] antialiased" data-testid="prebill-story">
      <MethodologyHeader activeLabel="Pre-Bill" railLabel="Pre-Bill" onBack={onBack} onHome={onHome} />

      <div className="max-w-[1120px] mx-auto px-5 sm:px-8 lg:px-14 pb-20 sm:pb-24">
        <CaseHero
          eyebrow="The claim"
          title={<>The claim goes out on a <span className="text-[#EA2C00]">summary</span>.</>}
          lede="After discharge, coders turn the record into the diagnoses and DRG on the claim. When the coding misses what the stay documented, it surfaces weeks later as a denial, a rebill or a lower quality score."
        />

        <ChartCard
          label="One stay, before the claim leaves"
          meta={<><b className={`font-bold ${INK}`}>Heart failure admission</b> · 4 days · discharged Nov 2</>}
          testId="prebill-proof"
          window={
            <ChartWindow
              crumb={["Pre-Bill Review", "Inpatient"]}
              user="CDI · Coding"
              initial="R"
              name="Robert K."
              sub="Male · 74 yr · 4-day stay"
              fields={[["Account", "4471-0982"], ["Payer", "Medicare"], ["Discharged", "Nov 2"]]}
              tabs={["Claim", "Chart", "Codes", "History"]}
              tabOn="Claim"
            >
              {/* the coded claim */}
              <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] lg:grid-cols-[auto_1fr_auto] gap-x-9 gap-y-4 items-start px-[18px] sm:px-[22px] py-[18px] border-b border-[#E8E2DA]">
                <div>
                  <div className={`${LABEL} !text-[10.5px] mb-1.5`}>Coded claim</div>
                  <div className={`font-abridge text-[34px] leading-none ${INK}`}>DRG 293</div>
                  <div className={`text-[12.5px] ${BODY} mt-1.5`}>Heart failure, without CC or MCC</div>
                </div>
                <div>
                  <div className={`${LABEL} !text-[10.5px] mb-1.5`}>Coded diagnoses</div>
                  {CODED_DX.map((d, i) => (
                    <div key={d} className={`text-[13.5px] leading-[1.7] ${INK}`}>
                      {d}{i === 0 && <span className="text-[11px] text-[#8A827C] ml-1.5">principal</span>}
                    </div>
                  ))}
                </div>
                <div className="hidden lg:block text-right">
                  <div className={`${LABEL} !text-[10.5px] mb-1.5`}>Status</div>
                  <b className={`block text-[13.5px] font-bold ${INK}`}>Coded, not yet billed</b>
                  <span className="text-[12px] text-[#8A827C]">Coded from the discharge summary</span>
                </div>
              </div>

              <div ref={playRef} className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px]">
                {/* the chart, by source */}
                <div className="bg-[#FDFCFA] px-4 sm:px-[22px] pt-[18px] pb-[22px]">
                  <PaneHead label="The chart" status={read} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SOURCES.map((s, i) => (
                      <div
                        key={s.name}
                        className={`bg-white border rounded-[12px] px-3 py-[11px] transition-all duration-300 ${s.wide ? "sm:col-span-2" : ""} ${reading === i ? "border-[#EA2C00] shadow-[0_0_0_3px_#FDE7DF]" : "border-[#E8E2DA]"}`}
                      >
                        <div className={`${LABEL} !text-[10px] mb-1.5`}>{s.name}</div>
                        {s.items.map((it) => {
                          const f = found.includes(`${s.name}/${it.k}`);
                          return (
                            <div
                              key={it.k}
                              {...(f ? bind(it.m) : {})}
                              className={`flex justify-between gap-2.5 text-[13px] ${BODY} px-1.5 -mx-1.5 py-[5px] rounded-[6px] transition-colors duration-300 ${f ? (on(it.m) ? "bg-[#FBD3C6]" : "bg-[#FDE7DF]") : ""}`}
                            >
                              <span>{it.k}</span>
                              <span className="text-right">
                                <b className={`font-semibold ${INK}`}>{it.v}</b>
                                {it.m && <sup className={`text-[10px] font-extrabold text-[#EA2C00] ml-0.5 transition-opacity ${f ? "opacity-100" : "opacity-0"}`}>{it.m}</sup>}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Abridge Pre-Bill */}
                <div className="border-t lg:border-t-0 lg:border-l border-[#E8E2DA] px-4 sm:px-5 pt-[18px] pb-[22px]">
                  <PaneHead
                    label="Abridge Pre-Bill"
                    status={t.status === "done" ? "2 discrepancies" : live ? "Reviewing" : "Before submission"}
                    abridge
                    ok={t.status === "done"}
                  />
                  <button
                    type="button"
                    onClick={play}
                    className={`w-full rounded-[12px] text-white text-[14px] font-bold py-3 mb-3.5 transition-colors ${live ? "bg-[#1A1A1A]" : "bg-[#EA2C00] hover:bg-[#d92800]"}`}
                    data-testid="prebill-run"
                  >
                    {live ? "Comparing the claim to the chart…" : t.status === "done" ? "Run the review again" : "Run pre-bill review"}
                  </button>
                  {DISCREPANCIES.map((d) => {
                    const shown = foundM(d.m);
                    return (
                      <div
                        key={d.m}
                        {...bind(d.m)}
                        className={`rounded-[12px] border px-3.5 py-3 mb-2.5 transition-all duration-500 ${shown ? "opacity-100 border-[#F3C2B3]" : "opacity-25 border-[#E8E2DA]"} ${on(d.m) ? "bg-[#FFF8F5]" : "bg-white"}`}
                        data-testid={`prebill-dx-${d.m}`}
                      >
                        <div className="flex items-center gap-2.5 text-[14.5px] mb-2"><Num n={d.m} /><b className={`font-bold ${INK}`}>{d.title}</b></div>
                        <div className={`grid grid-cols-[96px_1fr] text-[13px] ${BODY} leading-[1.5] py-0.5`}><span className={`${SMALL} pt-[3px]`}>Coded</span>{d.coded}</div>
                        <div className={`grid grid-cols-[96px_1fr] text-[13px] leading-[1.5] py-0.5`}><span className={`${SMALL} pt-[3px]`}>Chart supports</span><b className={`font-bold ${INK}`}>{d.supports}</b></div>
                        <div className="mt-1.5 text-[12px] text-[#8A827C]">{d.evidence}</div>
                      </div>
                    );
                  })}
                  <div className={`mt-1.5 rounded-[12px] bg-[#F6F1EA] px-3.5 py-3 transition-opacity duration-500 ${result ? "opacity-100" : "opacity-25"}`} data-testid="prebill-result">
                    <div className={`${LABEL} !text-[10.5px]`}>If CDI and coding agree</div>
                    <div className="flex items-baseline gap-3 font-abridge text-[30px] mt-0.5">
                      <span className="text-[#B8AC9C]">DRG 293</span>
                      <span className="text-[#B39F87] text-[20px]" aria-hidden="true">&rarr;</span>
                      <span className="text-[#EA2C00]">DRG 291</span>
                    </div>
                    <div className={`text-[12.5px] ${BODY} mt-1 leading-[1.5]`}>
                      Heart failure, with MCC. Routed to CDI and coding; nothing on the claim changes unless they decide it should.
                    </div>
                  </div>
                </div>
              </div>
            </ChartWindow>
          }
        >
          <Ledger heads={["Coded from the discharge summary", "What the chart supports"]} rows={LEDGER} on={on} bind={bind} hits={hits} testPrefix="prebill" />
          <CardFoot lead="CDI and coding decide.">Pre-Bill doesn't change documentation, codes or claim status.</CardFoot>
        </ChartCard>

        <SoWhat title="Why before submission matters" rows={ROWS} testPrefix="prebill" active={active} setActive={setActive} />

        <WhyOnly
          big={<>Read from the record that <span className="text-[#EA2C00]">produced it</span>.</>}
          body={<>It runs on the same clinical record used at the point of care, so there is no separate system with its own view of the patient. In Reid Health's words: &ldquo;It runs on the same record our clinicians are already creating.&rdquo;</>}
          flow={FLOW}
          flowHere={4}
        />

        <Guardrails title="CDI and coding decide. Always." items={GUARDRAILS} />

        <NextUp text="That's the gap. What closing it is worth lives in The Numbers." onNumbers={onNumbers} testId="prebill-see-numbers" />
      </div>
    </div>
  );
}
