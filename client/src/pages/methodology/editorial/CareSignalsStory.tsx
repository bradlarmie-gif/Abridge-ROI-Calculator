import { useRef, useState } from "react";
import { MethodologyHeader } from "./MethodologyHeader";
import { BODY, INK, CaseHero, Num, SoWhat, WhyOnly, Guardrails, NextUp, type SoWhatRow } from "./caseKit";
import { CardFoot, ChartCard, ChartWindow, Ledger, PaneHead, PlayBar, lit, useAutoplay, useHover, useTimeline, type LedgerRow } from "./chartKit";

interface Props {
  onBack: () => void;
  onHome: () => void;
  /** "See what it's worth" goes to The Numbers. */
  onNumbers?: () => void;
}

/**
 * The Case · Care Signals (risk adjustment).
 *
 * One visit, played in a chart window. Three conditions were flagged before
 * the visit (two from the payer gap list, one from the problem list). As each
 * is discussed, its M, E, A and T (monitored, evaluated, assessed, treated)
 * light up, it flips to "Addressed in the room" and the line that goes into
 * the note appears. The ledger underneath sets back-office capture against
 * capture in the room.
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
 * The visit is illustrative. Each condition's lines support all four MEAT
 * elements: diabetes (sugars monitored, A1c evaluated, assessed, metformin
 * continued), AF (since March, rate checked, assessed, apixaban continued),
 * obesity (BMI measured and assessed, weight program referral).
 */

const TALK: { who: "Clinician" | "Patient"; text: string; m: number }[] = [
  { who: "Clinician", text: "How have your morning sugars been?", m: 1 },
  { who: "Patient", text: "They've been in the 140s most days.", m: 1 },
  { who: "Clinician", text: "Your A1c is 7.2, so we'll keep the metformin where it is.", m: 1 },
  { who: "Clinician", text: "You've been in AFib since March. Your rate looks controlled today.", m: 2 },
  { who: "Patient", text: "I'm still taking the apixaban every day.", m: 2 },
  { who: "Clinician", text: "Good, we'll stay on it. Your BMI is 41 today. I'd like to get you into the weight program.", m: 3 },
  { who: "Patient", text: "I'm ready to try.", m: 3 },
];

const CONDITIONS = [
  { m: 1, name: "Type 2 diabetes", from: "payer gap list", note: "Morning sugars in the 140s. A1c 7.2 reviewed, metformin continued." },
  { m: 2, name: "Persistent atrial fibrillation", from: "problem list", note: "In AFib since March, rate controlled, staying on apixaban." },
  { m: 3, name: "Severe obesity, BMI 41", from: "payer gap list", note: "BMI 41 today, referred to the weight program." },
];

const LEDGER: LedgerRow[] = [
  { m: 1, what: "Type 2 diabetes", before: "A code on a gap list, nothing behind it", after: "Sugars, A1c and metformin, linked to the conversation" },
  { m: 2, what: "Atrial fibrillation", before: "“AFib, unspecified,” queried weeks later", after: "Persistent AF on apixaban, specific in the note" },
  { m: 3, what: "Severe obesity", before: "Found in chart review, if at all", after: "BMI 41 and the referral, documented in the visit" },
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

export default function CareSignalsStory({ onBack, onHome, onNumbers }: Props) {
  const { active, setActive, on, bind } = useHover();
  const t = useTimeline();
  const [heard, setHeard] = useState(0);
  const [meat, setMeat] = useState<Record<number, number>>({});
  const playRef = useRef<HTMLDivElement>(null);

  // each line lights two more letters for its condition, up to all four
  const play = () =>
    t.run(
      TALK.flatMap((l, i) => [
        [i ? 1250 : 200, () => setHeard(i + 1)],
        [600, () => setMeat((x) => ({ ...x, [l.m]: Math.min(4, (x[l.m] ?? 0) + 2) }))],
      ] as [number, () => void][]),
      () => {
        setHeard(0);
        setMeat({});
      },
    );
  useAutoplay(playRef, play);

  const done = CONDITIONS.filter((c) => (meat[c.m] ?? 0) >= 4).map((c) => c.m);
  const live = t.status === "live";
  const left = 3 - done.length;

  return (
    <div className="min-h-screen flow-root bg-[#FFFFFF] text-[#565250] antialiased" data-testid="care-signals-story">
      <MethodologyHeader activeLabel="Care Signals" railLabel="Care Signals" onBack={onBack} onHome={onHome} />

      <div className="max-w-[1120px] mx-auto px-5 sm:px-8 lg:px-14 pb-20 sm:pb-24">
        <CaseHero
          eyebrow="The risk gap"
          title={<>Risk capture happens in the <span className="text-[#EA2C00]">back office</span>.</>}
          lede="Gaps get flagged before the visit and closed weeks after it. The one place the condition was actually discussed, the room, is the one place nobody captures it."
        />

        <ChartCard
          label="Three flagged conditions, addressed in one visit"
          meta={<><b className={`font-bold ${INK}`}>Primary care</b> · 10:30 am</>}
          testId="care-signals-proof"
          window={
            <ChartWindow
              crumb={["Clinic Schedule", "Exam Room 2"]}
              user="Dr. Chen · Primary care"
              initial="D"
              name="Denise W."
              sub="Female · 66 yr · Medicare Advantage"
              fields={[["MRN", "00728841"], ["Allergies", "Sulfa"], ["Visit", "Annual follow-up"]]}
              tabs={["Summary", "Notes", "Results", "Orders"]}
              tabOn="Summary"
            >
              <div ref={playRef} className="grid grid-cols-1 lg:grid-cols-2">
                <div className="bg-[#FDFCFA] px-5 sm:px-[22px] pt-5 pb-[22px] lg:min-h-[420px]">
                  <PaneHead label="The conversation" status="Exam room 2" />
                  {TALK.map((l, i) => (
                    <div
                      key={i}
                      {...bind(l.m)}
                      className={`flex gap-2.5 text-[14px] leading-[1.55] px-2 -mx-2 py-[7px] rounded-[8px] transition-all duration-300 ${i < heard ? "opacity-100" : "opacity-0 translate-y-1"} ${lit(on(l.m))}`}
                    >
                      <span className={`flex-none w-16 pt-[3px] text-[10px] font-extrabold tracking-[0.08em] uppercase ${l.who === "Patient" ? "text-[#443A32]" : "text-[#8A827C]"}`}>{l.who}</span>
                      <span className={l.who === "Patient" ? INK : BODY}>{l.text}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t lg:border-t-0 lg:border-l border-[#E8E2DA] px-5 sm:px-[22px] pt-5 pb-[22px]">
                  <PaneHead label="Care Signals, this visit" status={left ? `${left} to address` : "All addressed"} abridge ok={!left} />
                  {CONDITIONS.map((c) => {
                    const n = meat[c.m] ?? 0;
                    const isDone = n >= 4;
                    return (
                      <div
                        key={c.m}
                        {...bind(c.m)}
                        className={`rounded-[12px] border px-3.5 py-3 mb-2.5 transition-colors ${isDone ? "border-[#F3C2B3]" : "border-[#E8E2DA]"} ${on(c.m) ? "bg-[#FFF8F5]" : "bg-white"}`}
                        data-testid={`care-signals-condition-${c.m}`}
                      >
                        <div className="flex items-center gap-2.5 text-[14.5px]">
                          <Num n={c.m} />
                          <b className={`font-bold ${INK}`}>{c.name}</b>
                          <span className="ml-auto flex gap-1.5 text-[11px] font-extrabold tracking-[0.1em]" aria-label="MEAT criteria">
                            {["M", "E", "A", "T"].map((l, i) => (
                              <span key={l} className={`transition-colors duration-300 ${i < n ? "text-[#EA2C00]" : "text-[#CDBDA8]"}`}>{l}</span>
                            ))}
                          </span>
                        </div>
                        <div className="text-[12.5px] text-[#8A827C] mt-1 ml-[30px]">
                          From the {c.from}. <span className={isDone ? `font-bold ${INK}` : ""}>{isDone ? "Addressed in the room" : "Not yet discussed"}</span>
                        </div>
                        <div className={`text-[13.5px] ${BODY} ml-[30px] overflow-hidden transition-all duration-500 ${isDone ? "max-h-20 mt-1.5" : "max-h-0"}`}>
                          <b className={`font-bold ${INK}`}>In the note:</b> {c.note}
                        </div>
                      </div>
                    );
                  })}
                  <div className={`mt-1.5 text-[13px] font-bold rounded-[10px] px-3 py-2.5 border transition-all duration-300 ${t.status === "done" ? `${INK} border-[#1A1A1A]` : "text-[#8A827C] border-dashed border-[#E8E2DA] opacity-60"}`}>
                    Note and Visit Diagnosis list ready for clinician review
                  </div>
                </div>
              </div>
              <PlayBar
                live={live}
                text={live ? "Recording the visit" : t.status === "done" ? "Visit ended. Press to play again" : "Press to play the visit"}
                seconds={t.seconds}
                onPlay={play}
                cta="Play the visit"
                testId="care-signals-play"
              />
            </ChartWindow>
          }
        >
          <Ledger heads={["Closed in the back office", "With Care Signals, in the room"]} rows={LEDGER} on={on} bind={bind} hits={done} testPrefix="care-signals" />
          <CardFoot lead="For clinician review.">
            Care Signals suggests options to support documentation. The clinician reviews the chart and chooses the final diagnoses.
          </CardFoot>
        </ChartCard>

        <SoWhat title="Why the room is the right place" rows={ROWS} testPrefix="care-signals" active={active} setActive={setActive} />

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
