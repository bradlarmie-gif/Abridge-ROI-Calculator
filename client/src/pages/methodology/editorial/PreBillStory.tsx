import { useState } from "react";
import { motion } from "framer-motion";
import { MethodologyHeader } from "./MethodologyHeader";
import {
  BODY, INK, CaseHero, ProofCard, RecordPair, RecordHead, Num, Gap, Mark, SoWhat, WhyOnly, Guardrails, NextUp, reveal,
  type SoWhatRow,
} from "./caseKit";

interface Props {
  onBack: () => void;
  onHome: () => void;
  /** "See what it's worth" goes to The Numbers. */
  onNumbers?: () => void;
}

/**
 * The Case · Pre-Bill.
 *
 * Shown the way a CDI or coding lead already thinks about it: a pre-bill
 * queue. Most stays match and are ready. One is open, with what was coded on
 * the left and what the record supports on the right, each finding paired with
 * the note it came from. One more is flagged for a present-on-admission check.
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
 * matters to HAC reporting.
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
    m: 3,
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

type QueueRow = { acct: string; date: string; coded: string; codedSub: string; supports: string; supportsSub: string; status: "review" | "ready" | "poa" };

const OPEN: QueueRow = {
  acct: "#48213", date: "Nov 2",
  coded: "DRG 293", codedSub: "Heart failure, without CC or MCC",
  supports: "DRG 291", supportsSub: "Heart failure, with MCC",
  status: "review",
};
const REST: QueueRow[] = [
  { acct: "#48207", date: "Nov 2", coded: "DRG 470", codedSub: "Major joint replacement", supports: "DRG 470", supportsSub: "Matches", status: "ready" },
  { acct: "#48199", date: "Nov 1", coded: "DRG 871", codedSub: "Sepsis with MCC", supports: "DRG 871", supportsSub: "Matches", status: "poa" },
  { acct: "#48190", date: "Nov 1", coded: "DRG 190", codedSub: "COPD with MCC", supports: "DRG 190", supportsSub: "Matches", status: "ready" },
];

const STATUS: Record<QueueRow["status"], { text: string; cls: string }> = {
  review: { text: "Review", cls: "text-[#EA2C00]" },
  ready: { text: "Ready", cls: "text-[#5F7A55]" },
  poa: { text: "POA check", cls: "text-[#1A1A1A]" },
};

// One column template for every queue row so the open case and the rest line up.
const COLS = "sm:grid sm:grid-cols-[76px_96px_1fr_1fr_86px] gap-x-4 items-center";

function Row({ r, open = false }: { r: QueueRow; open?: boolean }) {
  const frame = open ? "bg-[#FFF8F5] border border-[#F3C2B3] rounded-t-[16px]" : "border-t border-[#E8E2DA]";
  const status = <span className={`text-[10.5px] font-extrabold tracking-[0.06em] uppercase ${STATUS[r.status].cls}`}>{STATUS[r.status].text}</span>;
  const drg = (code: string, sub: string) => (
    <span>
      <span className={`block font-bold ${INK}`}>{code}</span>
      <span className="block text-[12px] text-[#6E6157]">{sub}</span>
    </span>
  );
  return (
    <div className={`px-4 py-3 text-[13.5px] ${frame}`}>
      {/* wide: one row of five columns */}
      <div className={`hidden ${COLS}`}>
        <span className={`font-bold ${INK}`}>{r.acct}</span>
        <span className={BODY}>{r.date}</span>
        {drg(r.coded, r.codedSub)}
        {drg(r.supports, r.supportsSub)}
        {status}
      </div>
      {/* narrow: account and status on top, coded beside supported below */}
      <div className="sm:hidden">
        <div className="flex items-baseline justify-between gap-3">
          <span className={`font-bold ${INK}`}>{r.acct} <span className={`font-normal ${BODY}`}>· {r.date}</span></span>
          {status}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <div><div className="text-[10px] font-extrabold tracking-[0.1em] uppercase text-[#443A32] mb-0.5">Coded</div>{drg(r.coded, r.codedSub)}</div>
          <div><div className="text-[10px] font-extrabold tracking-[0.1em] uppercase text-[#443A32] mb-0.5">Supports</div>{drg(r.supports, r.supportsSub)}</div>
        </div>
      </div>
    </div>
  );
}

export default function PreBillStory({ onBack, onHome, onNumbers }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const hover = { active, setActive };

  return (
    <div className="min-h-screen flow-root bg-[#FFFFFF] text-[#565250] antialiased" data-testid="prebill-story">
      <MethodologyHeader activeLabel="Pre-Bill" railLabel="Pre-Bill" onBack={onBack} onHome={onHome} />

      <div className="max-w-[1120px] mx-auto px-5 sm:px-8 lg:px-14 pb-20 sm:pb-24">
        <CaseHero
          eyebrow="The claim"
          title={<>The claim goes out on a <span className="text-[#EA2C00]">summary</span>.</>}
          lede="After discharge, coders turn the record into the diagnoses and DRG on the claim. When the coding misses what the stay documented, it surfaces weeks later as a denial, a rebill or a lower quality score."
        />

        <ProofCard
          label="The pre-bill queue, before anything is submitted"
          testId="prebill-proof"
          caption={<>Every stay checked against its own record <b className={`font-bold ${INK}`}>before the claim leaves</b>. CDI and coding decide what happens next.</>}
        >
          <div>
            <div className={`hidden ${COLS} px-4 pb-2.5 text-[10px] font-extrabold tracking-[0.1em] uppercase text-[#443A32]`}>
              <span>Account</span><span>Discharged</span><span>Coded</span><span>The record supports</span><span>Status</span>
            </div>
            <Row r={OPEN} open />
          </div>

          {/* the open case: coded vs supported, with the note behind each finding */}
          <div className="border border-t-0 border-[#F3C2B3] rounded-b-[18px] bg-[#FFF8F5] p-4 sm:p-5">
            <RecordPair
              before={
                <div className="rounded-[18px] bg-white border border-[#E8E2DA] px-5 py-5">
                  <RecordHead title="What was coded" sub="From the discharge summary" />
                  {["Heart failure, unspecified", "Essential hypertension", "Type 2 diabetes"].map((d) => (
                    <div key={d} className="mb-2 flex items-center gap-3 rounded-[12px] border border-[#E8E2DA] px-3.5 py-2.5">
                      <span className="w-[18px] h-[18px] rounded-full border-[1.5px] border-[#CDBDA8] flex-none" aria-hidden="true" />
                      <span className={`text-[14px] font-semibold ${INK}`}>{d}</span>
                    </div>
                  ))}
                  <Gap m={1} {...hover} testId="prebill-gap-1">Specificity documented, not coded</Gap>
                  <Gap m={2} {...hover} testId="prebill-gap-2">Documented, not coded</Gap>
                </div>
              }
              after={
                <div className="rounded-[18px] bg-white border border-[#F3C2B3] px-5 py-5">
                  <RecordHead title="What the record supports" sub="With the evidence behind each one" abridge />
                  <motion.div {...reveal(0)}>
                    <Mark m={1} {...hover} className="mb-2 border border-[#E8E2DA] px-3.5 py-2.5">
                      <div className={`flex items-center gap-2 text-[14px] font-bold ${INK}`}><Num n={1} />Acute on chronic systolic heart failure</div>
                      <div className={`text-[12.5px] ${BODY} mt-1`}>Day 1 H&amp;P: <span className={INK}>&ldquo;EF 25%, started IV diuresis&rdquo;</span></div>
                    </Mark>
                  </motion.div>
                  <motion.div {...reveal(1)}>
                    <Mark m={2} {...hover} className="mb-2 border border-[#E8E2DA] px-3.5 py-2.5">
                      <div className={`flex items-center gap-2 text-[14px] font-bold ${INK}`}><Num n={2} />Acute respiratory failure with hypoxia</div>
                      <div className={`text-[12.5px] ${BODY} mt-1`}>Day 1 progress note: <span className={INK}>&ldquo;SpO2 86% on room air, started BiPAP&rdquo;</span></div>
                    </Mark>
                  </motion.div>
                  <motion.div {...reveal(2)} className="mt-3 flex flex-wrap gap-2">
                    <span className="inline-flex rounded-[9px] bg-[#1A1A1A] text-white text-[12.5px] font-bold px-3 py-[7px]">Hold for CDI</span>
                    <span className={`inline-flex rounded-[9px] border border-[#E8E2DA] bg-white text-[12.5px] font-bold px-3 py-[7px] ${INK}`}>Send query</span>
                    <span className={`inline-flex rounded-[9px] border border-[#E8E2DA] bg-white text-[12.5px] font-bold px-3 py-[7px] ${INK}`}>Release</span>
                  </motion.div>
                </div>
              }
            />
          </div>

          <div className="mt-1">
            {REST.map((r) => (
              <div key={r.acct}>
                <Row r={r} />
                {r.status === "poa" && (
                  <div className="px-2 sm:px-4 pb-3">
                    <Mark m={3} {...hover} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border border-[#E8E2DA] px-3.5 py-2.5 text-[13.5px]">
                      <span className={`flex items-center gap-2 font-bold ${INK}`}><Num n={3} />Pressure injury, sacrum, stage 3</span>
                      <span className={BODY}>
                        Day 1 H&amp;P: <span className={INK}>&ldquo;sacral wound noted on arrival from the facility&rdquo;</span>. Documented as present on admission.
                      </span>
                    </Mark>
                  </div>
                )}
              </div>
            ))}
          </div>
        </ProofCard>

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
