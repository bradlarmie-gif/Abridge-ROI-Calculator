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
 * The Case · Care Signals (risk adjustment).
 *
 * The same three conditions twice: as a gap list flagged before the visit,
 * with nothing behind any of them, and as they come out of the room, each one
 * tied to what was said and checked against MEAT (monitored, evaluated,
 * assessed, treated).
 *
 * COPY RULES. Risk adjustment is audited, and an overclaim here is the kind
 * that ends up in front of a compliance officer:
 *  - Capability and outcome lines come from the Care Signals discovery deck.
 *    Guardrails are the disclaimers already shipped in the product UI. The
 *    provenance line and the CMS retrospective-review line are the ones this
 *    page already carried.
 *  - Verbs are observational: surfaces, checks, flags, drafts, links, pushes.
 *    NEVER captures more, increases, optimises, maximises or lifts RAF.
 *  - No dollars, no RAF or reimbursement figures. The money lives in The Numbers.
 *
 * The visit is illustrative. Each condition's quote is the kind of line that
 * supports the MEAT elements shown beside it.
 */

const CONDITIONS = [
  "Type 2 Diabetes Mellitus without complications",
  "Atrial fibrillation, unspecified type",
  "Severe Obesity (BMI ≥ 40)",
];

type Addressed = { m?: number; name: string; quote: string; after?: string; meat: [boolean, boolean, boolean, boolean] };

const ADDRESSED: Addressed[] = [
  {
    m: 1,
    name: "Type 2 Diabetes Mellitus without complications",
    quote: "Morning sugars have been in the 140s.",
    after: "A1c reviewed, metformin continued.",
    meat: [true, true, true, true],
  },
  {
    m: 2,
    name: "Persistent atrial fibrillation",
    quote: "She's been in AFib since March. Rate's controlled, staying on apixaban.",
    meat: [true, true, true, true],
  },
  {
    name: "Severe Obesity (BMI ≥ 40)",
    quote: "BMI is 41 today. Let's get you into the weight program.",
    meat: [true, true, true, true],
  },
];

const CAPABILITIES = [
  { h: "Before the visit", b: "Risk gap data from payers, EHR history and risk registries, mapped to the patient before the visit begins." },
  { h: "In the room", b: "As conditions are discussed, each is checked against MEAT criteria and new findings are flagged for clinician review." },
  { h: "After the visit", b: "A note drafted from the conversation, each confirmed condition documented with the specificity coding needs." },
  { h: "Into the EHR", b: "The note and the updated Visit Diagnosis list push together, every code tied to the conversation that generated it." },
];

const ROWS: SoWhatRow[] = [
  {
    m: 1,
    h: "Every code has the conversation behind it.",
    b: "Audit-ready documentation, linked to the clinical evidence from the conversation.",
    domain: "Revenue",
  },
  {
    m: 2,
    h: "The specificity is already in the note.",
    b: "Reduced CDI query volume, because the specificity is already in the note.",
    domain: "Workforce",
  },
  {
    m: 3,
    h: "Documented in the room, not weeks later.",
    b: "HCC documentation at the point of conversation, rather than a chart review weeks later. Incomplete documentation draws audit scrutiny, and CMS is eliminating retrospective review.",
    domain: "Revenue",
  },
];

/** Verbatim from the disclaimers shipped in the product UI. */
const GUARDRAILS = [
  "For clinician review. Not a diagnosis or billing instruction",
  "Suggests options to support documentation, and never deletes existing items",
  "The clinician reviews the chart and chooses the final diagnoses",
  "Not a medical device",
];

const FLOW = ["Gap list", "The conversation", "The note", "The EHR"];

/** MEAT as four letters: met in ink, unmet faded. Plain type, not chips. */
function Meat({ meat }: { meat: Addressed["meat"] }) {
  return (
    <span className="inline-flex items-baseline gap-1.5 text-[11px] font-extrabold tracking-[0.12em]" aria-label="MEAT criteria">
      {(["M", "E", "A", "T"] as const).map((l, i) => (
        <span key={l} className={meat[i] ? "text-[#EA2C00]" : "text-[#CDBDA8]"}>{l}</span>
      ))}
    </span>
  );
}

export default function CareSignalsStory({ onBack, onHome, onNumbers }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const hover = { active, setActive };

  return (
    <div className="min-h-screen flow-root bg-[#FFFFFF] text-[#565250] antialiased" data-testid="care-signals-story">
      <MethodologyHeader activeLabel="Care Signals" railLabel="Care Signals" onBack={onBack} onHome={onHome} />

      <div className="max-w-[1120px] mx-auto px-5 sm:px-8 lg:px-14 pb-20 sm:pb-24">
        <CaseHero
          eyebrow="The risk gap"
          title={<>Risk capture happens in the <span className="text-[#EA2C00]">back office</span>.</>}
          lede="Gaps get flagged before the visit and closed weeks after it. The one place the condition was actually discussed, the room, is the one place nobody captures it."
        />

        <ProofCard
          label="The same three conditions, before and after the visit"
          testId="care-signals-proof"
          caption={<>M, E, A, T: monitored, evaluated, assessed, treated. <b className={`font-bold ${INK}`}>The evidence for each code is the conversation that produced it.</b></>}
        >
          <RecordPair
            before={
              <div className="rounded-[20px] bg-[#F6F1EA] px-5 sm:px-6 py-6">
                <RecordHead title="Flagged before the visit" sub="A gap list, with nothing behind it" />
                {CONDITIONS.map((c) => (
                  <div key={c} className="mb-2 flex items-start gap-3 rounded-[12px] border-[1.5px] border-dashed border-[#CDBDA8] px-3.5 py-2.5">
                    <span className="mt-[2px] w-[18px] h-[18px] rounded-full border-[1.5px] border-[#CDBDA8] flex-none" aria-hidden="true" />
                    <div>
                      <div className="text-[14px] font-semibold text-[#5E534A]">{c}</div>
                      <div className="text-[12.5px] text-[#6E6157] mt-0.5">No evidence linked</div>
                    </div>
                  </div>
                ))}
                <Gap m={1} {...hover} testId="care-signals-gap-1">Nothing said in the room is attached</Gap>
                <Gap m={2} {...hover} testId="care-signals-gap-2">&ldquo;Unspecified&rdquo;, a query waiting to happen</Gap>
                <Gap m={3} {...hover} testId="care-signals-gap-3">Closed later in a chart review, if at all</Gap>
              </div>
            }
            after={
              <div className="rounded-[20px] bg-[#FFF8F5] border border-[#F3C2B3] px-5 sm:px-6 py-6">
                <RecordHead title="Addressed in the room" sub="Each one tied to what was said" abridge />
                {ADDRESSED.map((a, i) => {
                  const body = (
                    <div className="flex items-start gap-3 px-3.5 py-2.5">
                      <span className="mt-[2px] w-[18px] h-[18px] rounded-full bg-[#EA2C00] flex items-center justify-center flex-none" aria-hidden="true">
                        <span className="w-[4px] h-[8px] border-white border-r-2 border-b-2 rotate-45 -mt-[2px]" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className={`flex items-center gap-2 text-[14px] font-bold ${INK}`}>
                          {a.m && <Num n={a.m} />}
                          {a.name}
                        </div>
                        <div className={`text-[13.5px] leading-[1.5] ${BODY} mt-1`}>
                          <span className={INK}>&ldquo;{a.quote}&rdquo;</span>
                          {a.after && <> {a.after}</>}
                        </div>
                        <div className="mt-1.5"><Meat meat={a.meat} /></div>
                      </div>
                    </div>
                  );
                  return (
                    <motion.div key={a.name} {...reveal(i)} className="mb-2 rounded-[12px] bg-white border border-[#E8E2DA]">
                      {a.m ? <Mark m={a.m} {...hover}>{body}</Mark> : body}
                    </motion.div>
                  );
                })}
                <motion.div {...reveal(3)}>
                  <Mark m={3} {...hover} className="mt-3 flex items-center gap-2.5 px-1 py-1 text-[13px] font-bold text-[#EA2C00]">
                    <Num n={3} />
                    Pushed to the Visit Diagnosis list with the note, before the patient leaves
                  </Mark>
                </motion.div>
              </div>
            }
          />

          {/* what it does, in four */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-[22px]">
            {CAPABILITIES.map((c) => (
              <div key={c.h} className="rounded-[16px] bg-[#F6F1EA] p-4">
                <div className={`text-[14.5px] font-bold ${INK} mb-1`}>{c.h}</div>
                <div className={`text-[13px] leading-[1.5] ${BODY}`}>{c.b}</div>
              </div>
            ))}
          </div>
        </ProofCard>

        <SoWhat title="Why the room is the right place" rows={ROWS} testPrefix="care-signals" {...hover} />

        <WhyOnly
          big={<>Abridge is <span className="text-[#EA2C00]">listening</span> while the condition is discussed.</>}
          body="The evidence behind a code is the conversation that produced it, not a reconstruction assembled from the chart weeks later."
          flow={FLOW}
          flowHere={1}
        />

        <Guardrails title="You choose the final diagnoses." items={GUARDRAILS} />

        <NextUp text="That's the gap. What closing it is worth lives in The Numbers." onNumbers={onNumbers} testId="care-signals-see-numbers" />
      </div>
    </div>
  );
}
