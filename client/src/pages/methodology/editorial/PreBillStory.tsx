import { useState } from "react";
import { motion } from "framer-motion";
import { MethodologyHeader } from "./MethodologyHeader";
import { BODY, INK, LABEL, CaseHero, Num, SoWhat, WhyOnly, Guardrails, NextUp, reveal, type SoWhatRow } from "./caseKit";

interface Props {
  onBack: () => void;
  onHome: () => void;
  /** "See what it's worth" goes to The Numbers. */
  onNumbers?: () => void;
}

/**
 * The Case · Pre-Bill.
 *
 * One stay, told in three moves, with the punchline in the largest type on the
 * page: the DRG it was coded to, the DRG the record supports, and the two chart
 * lines that make the difference. Replaced a pre-bill queue screen (table,
 * account numbers, radio circles, Hold/Query/Release buttons) that read as admin
 * software rather than an argument.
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
 * The sample stays are illustrative and the coding logic is checked: heart
 * failure, unspecified, with no CC or MCC groups to DRG 293. Specifying acute
 * on chronic systolic heart failure as principal and adding acute respiratory
 * failure with hypoxia (an MCC) as a secondary supports DRG 291. A stage 3
 * pressure injury is a hospital-acquired condition category, so its POA status
 * matters to HAC reporting (it now lives in the so-what rows, not the card).
 */

const ROWS: SoWhatRow[] = [
  {
    m: 1,
    h: "Checked before it bills, not weeks after.",
    b: "Reviews inpatient claims before submission, comparing the coded diagnoses and DRG against what the clinical documentation supports.",
    domain: "Revenue",
  },
  {
    m: 2,
    h: "The evidence comes with it.",
    b: "Every discrepancy is shown with the documentation behind it, so CDI and coding have something specific to work with instead of finding out from a denial letter.",
    domain: "Workforce",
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
const SUPPORTED_DX: { m?: number; dx: string }[] = [
  { m: 1, dx: "Acute on chronic systolic heart failure" },
  { m: 2, dx: "Acute respiratory failure with hypoxia" },
  { dx: "Essential hypertension" },
  { dx: "Type 2 diabetes" },
];

/** The chart lines behind each added diagnosis; `hl` is the phrase that carries it. */
const EVIDENCE: { m: number; day: string; note: string; pre: string; hl: string; post: string; why: string }[] = [
  {
    m: 1, day: "Day 1", note: "H&P",
    pre: "Known cardiomyopathy, ", hl: "EF 25% on echo, presenting in acute decompensation", post: ". Started IV diuresis.",
    why: "Specifies the heart failure as acute on chronic systolic",
  },
  {
    m: 2, day: "Day 1", note: "Progress note",
    pre: "Increased work of breathing, ", hl: "SpO2 86% on room air, started on BiPAP", post: ".",
    why: "Supports acute respiratory failure with hypoxia, an MCC",
  },
];

export default function PreBillStory({ onBack, onHome, onNumbers }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const hover = { active, setActive };
  const on = (m?: number) => m !== undefined && active === m;
  const bind = (m?: number) =>
    m === undefined ? {} : { onMouseEnter: () => setActive(m), onMouseLeave: () => setActive(null) };

  return (
    <div className="min-h-screen flow-root bg-[#FFFFFF] text-[#565250] antialiased" data-testid="prebill-story">
      <MethodologyHeader activeLabel="Pre-Bill" railLabel="Pre-Bill" onBack={onBack} onHome={onHome} />

      <div className="max-w-[1120px] mx-auto px-5 sm:px-8 lg:px-14 pb-20 sm:pb-24">
        <CaseHero
          eyebrow="The claim"
          title={<>The claim goes out on a <span className="text-[#EA2C00]">summary</span>.</>}
          lede="After discharge, coders turn the record into the diagnoses and DRG on the claim. When the coding misses what the stay documented, it surfaces weeks later as a denial, a rebill or a lower quality score."
        />

        {/* one stay, before the claim leaves */}
        <div className="mt-12 border border-[#E8E2DA] rounded-[28px] overflow-hidden" data-testid="prebill-proof">
          <div className="px-5 sm:px-9 py-[22px] flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E8E2DA]">
            <span className={LABEL}>One stay, before the claim leaves</span>
            <span className={`text-[13.5px] ${BODY}`}><b className={`font-bold ${INK}`}>Heart failure admission</b> · 4 days · discharged Nov 2</span>
          </div>

          {/* the flip: coded DRG to supported DRG */}
          <div className="grid grid-cols-1 md:grid-cols-[1fr_90px_1fr] items-start gap-y-5 px-5 sm:px-9 pt-11 pb-10">
            <motion.div {...reveal(0)}>
              <div className={`${LABEL} mb-3.5`}>Coded from the discharge summary</div>
              <div className="font-abridge text-[64px] sm:text-[88px] leading-[0.95] text-[#B8AC9C]">DRG 293</div>
              <div className={`text-[16px] ${BODY} mt-3`}>Heart failure, without CC or MCC</div>
              <div className={`mt-[22px] text-[14.5px] leading-[1.9] ${BODY}`}>
                {CODED_DX.map((d) => <div key={d}>{d}</div>)}
              </div>
            </motion.div>
            <motion.div {...reveal(1)} className="flex justify-center md:pt-12" aria-hidden="true">
              <svg viewBox="0 0 54 54" className="w-[54px] h-[54px] rotate-90 md:rotate-0" fill="none" stroke="#B39F87" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 27h32M33 18l9 9-9 9" />
              </svg>
            </motion.div>
            <motion.div {...reveal(1)}>
              <div className="text-[11px] font-extrabold tracking-[0.1em] uppercase text-[#EA2C00] mb-3.5">What the record supports</div>
              <div className="font-abridge text-[64px] sm:text-[88px] leading-[0.95] text-[#EA2C00]">DRG 291</div>
              <div className={`text-[16px] font-semibold ${INK} mt-3`}>Heart failure, with MCC</div>
              <div className="mt-[22px] text-[14.5px] leading-[1.9]">
                {SUPPORTED_DX.map((d) => (
                  <div
                    key={d.dx}
                    {...bind(d.m)}
                    className={d.m ? `-ml-1 px-1 rounded-[6px] font-bold ${INK} flex items-center gap-2 transition-colors ${on(d.m) ? "bg-[#FDE7DF]" : ""}` : BODY}
                    data-testid={d.m ? `prebill-dx-${d.m}` : undefined}
                  >
                    {d.m && <Num n={d.m} />}
                    {d.dx}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* where it says so in the chart */}
          <div className="bg-[#F6F1EA] px-5 sm:px-9 pt-8 pb-9">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
              <span className={LABEL}>Where it says so in the chart</span>
              <span className={`text-[13px] ${BODY} hidden sm:inline`}>Hover a line to see what it changes</span>
            </div>
            {EVIDENCE.map((e, i) => (
              <motion.div
                key={e.m}
                {...reveal(2 + i)}
                {...bind(e.m)}
                className={`grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-x-7 gap-y-2 items-baseline py-[18px] ${i > 0 ? "border-t border-[#E6DCCE]" : "pt-0"}`}
                data-testid={`prebill-evidence-${e.m}`}
              >
                <div className="text-[10.5px] font-extrabold tracking-[0.1em] uppercase text-[#6E6157]">
                  {e.day}
                  <div className={`text-[13px] font-semibold tracking-normal normal-case ${INK} mt-1`}>{e.note}</div>
                </div>
                <div>
                  <p className={`font-abridge text-[20px] sm:text-[24px] leading-[1.4] ${INK}`}>
                    &ldquo;{e.pre}
                    <span className={`border-b-2 border-[#EA2C00] px-0.5 transition-colors ${on(e.m) ? "bg-[#FBD3C6]" : "bg-[#FDE7DF]"}`}>{e.hl}</span>
                    {e.post}&rdquo;
                  </p>
                  <div className={`mt-2 flex items-center gap-2 text-[14px] ${BODY}`}>
                    <Num n={e.m} />
                    {e.why}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className={`px-5 sm:px-9 py-5 text-[15px] ${BODY}`}>
            <b className={`font-bold ${INK}`}>Routed to CDI and coding before submission.</b> Nothing on the claim changes unless they decide it should.
          </div>
        </div>

        <SoWhat title="Why before submission matters" rows={ROWS} testPrefix="prebill" {...hover} />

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
