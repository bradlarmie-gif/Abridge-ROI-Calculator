import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { MethodologyHeader } from "./MethodologyHeader";

interface Props {
  onBack: () => void;
  onHome: () => void;
  /** "See what it's worth" goes to The Numbers. */
  onNumbers?: () => void;
}

/**
 * The Case · Abridge Assistant.
 *
 * Replaces the old Clinical Decision Support page, which argued an abstract
 * point ("guidelines are written for populations") with two rows of coloured
 * bars. This page shows the real thing: one question between patients, asked
 * in a general search tool and asked in Assistant, side by side. Numbered gaps
 * on the left map to the numbered spots on the right that close them, and to
 * the "so what" rows below. Hover any number and all three light together.
 *
 * COPY RULES, tighter here than anywhere else in The Case, because this sits
 * in a regulated category and will be read as a claim:
 *  - Capability lines come from Abridge's published Assistant material
 *    (chart-grounded answers, cited sources, pre-filled calculators, catch-up,
 *    drafted handoffs/referrals/work notes, BAA coverage, physician-built
 *    rubrics, AMA PRA Category 1 Credit). New framing lines need a compliance
 *    read before this ships to customers.
 *  - Verbs are observational: responds, pre-fills, cites, drafts. Never
 *    diagnoses, recommends, decides or advises. Every draft and every
 *    calculator input is for the clinician to review.
 *  - Sources named here are only those marked "Can I discuss this? = Yes" and
 *    "Live in production" on the internal CDS Sources register. The American
 *    Heart Association is "Building" there, so it is NOT named anywhere on this
 *    page. Add it when it goes live.
 *  - No dollars. The Case argues why the problem is real.
 *
 * The sample patient is illustrative and the clinical maths is checked:
 * CHA₂DS₂-VASc for a 67-year-old man with hypertension, type 2 diabetes and a
 * prior TIA is 1 + 1 + 1 + 2 = 5. Apixaban's AF dose reduction needs two of
 * age ≥ 80, weight ≤ 60 kg, creatinine ≥ 1.5; this patient meets one.
 */

const INK = "text-[#1A1A1A]";
const BODY = "text-[#565250]";
const LABEL = "text-[11px] font-extrabold tracking-[0.1em] uppercase text-[#443A32]";

/** A numbered marker. Coral on the Abridge side, quiet outline on the gap side. */
function Num({ n, quiet = false, on = false }: { n: number; quiet?: boolean; on?: boolean }) {
  if (quiet) {
    return (
      <span
        className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px] font-extrabold flex-none transition-colors ${
          on ? "border border-[#EA2C00] text-[#EA2C00] bg-white" : "border border-[#CDBDA8] text-[#6E6157] bg-white"
        }`}
      >
        {n}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-full bg-[#EA2C00] text-white text-[10px] font-extrabold flex-none">
      {n}
    </span>
  );
}

const GAPS = [
  { m: 1, text: "Typed from memory, and nobody checked it" },
  { m: 2, text: "No source to follow" },
  { m: 3, text: "Patient data pasted into an unapproved tool" },
];

const SCORE_INPUTS: { m?: number; label: string; src: string; pts: string }[] = [
  { m: 1, label: "Age 67", src: "Demographics", pts: "+1" },
  { label: "Hypertension", src: "Problem list", pts: "+1" },
  { label: "Type 2 diabetes", src: "Problem list", pts: "+1" },
  { label: "TIA, March 2023", src: "Neurology note", pts: "+2" },
];

const CAPABILITIES = [
  { h: "Catch up", b: "Summarizes changes for each scheduled patient across prior notes, labs and vitals." },
  { h: "Ask", b: "Responds using the patient's chart, so clinicians do not restate the case." },
  { h: "Calculate", b: "Pre-fills tools like PREVENT, MELD and CHA₂DS₂-VASc from chart data." },
  { h: "Draft", b: "Handoffs, referral letters and work notes from the visit, for review." },
];

const ROWS: { m: number | null; h: string; b: string; domain: string }[] = [
  {
    m: 1,
    h: "Nothing is retyped from memory.",
    b: "Assistant responds using the patient's chart, so clinicians do not restate the case. Each calculator input is reviewed before the score is used.",
    domain: "Capacity",
  },
  {
    m: 2,
    h: "Every answer has a source one tap away.",
    b: "Cited from sources including UpToDate, NEJM, JAMA Network, DailyMed, the American Diabetes Association and American Family Physician.",
    domain: "Quality",
  },
  {
    m: 3,
    h: "Patient information stays in an approved tool.",
    b: "Use is covered by the health system's BAA with Abridge, not a consumer app. Drafts are for the clinician to review and edit.",
    domain: "Quality",
  },
  {
    m: null,
    h: "Credit for the questions clinicians already ask.",
    b: "Eligible questions can earn AMA PRA Category 1 Credit™ after review and a two-question attestation.",
    domain: "Workforce",
  },
];

const GUARDRAILS = [
  "Drafts and calculator inputs require clinician review before use",
  "Physician-built rubrics evaluate responses for clinical quality and safety before release",
  "Patient information stays covered by the health system's BAA",
];

const FLOW = ["The chart", "The visit", "Cited evidence", "The clinician decides"];

/** Wraps a spot on the Abridge side that closes gap `m`. */
function Mark({ m, active, setActive, children, className = "" }: {
  m: number;
  active: number | null;
  setActive: (m: number | null) => void;
  children: ReactNode;
  className?: string;
}) {
  const on = active === m;
  return (
    <div
      onMouseEnter={() => setActive(m)}
      onMouseLeave={() => setActive(null)}
      className={`rounded-[8px] transition-colors ${on ? "bg-[#FDE7DF]" : ""} ${className}`}
      data-m={m}
    >
      {children}
    </div>
  );
}

export default function AssistantStory({ onBack, onHome, onNumbers }: Props) {
  const [active, setActive] = useState<number | null>(null);
  // The right-hand record writes itself in, one block at a time.
  const reveal = (i: number) => ({
    initial: { opacity: 0, y: 6 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.45, delay: 0.25 + i * 0.22, ease: "easeOut" as const },
  });

  return (
    <div className="min-h-screen flow-root bg-[#FFFFFF] text-[#565250] antialiased" data-testid="assistant-story">
      <MethodologyHeader activeLabel="Assistant" railLabel="Abridge Assistant" onBack={onBack} onHome={onHome} />

      <div className="max-w-[1120px] mx-auto px-5 sm:px-8 lg:px-14 pb-20 sm:pb-24">
        {/* the point */}
        <div className="pt-12 sm:pt-16">
          <div className="text-[11.5px] font-extrabold tracking-[0.15em] uppercase text-[#EA2C00]">The question</div>
          <h1 className={`font-abridge text-[36px] sm:text-[48px] lg:text-[58px] leading-[1.04] ${INK} mt-4 max-w-[900px]`}>
            Every question starts with <span className="text-[#EA2C00]">restating the case</span>.
          </h1>
          <p className={`mt-5 text-[16px] sm:text-[18px] leading-[1.55] ${BODY} max-w-[640px]`}>
            Between patients, clinicians look things up: a score, a dose, a guideline. Every general tool makes them
            type the patient back in first, from memory.
          </p>
        </div>

        {/* the proof: one question, asked two ways */}
        <div className="mt-12 bg-white border border-[#E8E2DA] rounded-[28px] p-5 sm:p-[30px]" data-testid="assistant-proof">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5">
            <span className={LABEL}>One question between patients, asked two ways</span>
            <span className={`text-[13px] ${BODY} hidden sm:inline`}>Hover a number to see what it changes</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_44px_1fr] items-stretch gap-y-3">
            {/* before: a general search tool */}
            <div className="rounded-[20px] bg-[#F6F1EA] px-5 sm:px-6 py-6">
              <div className={LABEL}>A general search tool</div>
              <div className={`text-[13px] ${BODY} mt-1 mb-[18px]`}>The case has to be typed back in</div>
              <div className="ml-auto max-w-[92%] rounded-[14px_14px_4px_14px] bg-white border border-[#E3D7C7] px-3.5 py-[11px] text-[14px] leading-[1.5] text-[#5E534A]">
                67-year-old man, atrial fibrillation, hypertension, type 2 diabetes, CKD stage 3, TIA in 2022 or 2023, on
                apixaban 5 mg twice a day. What's his stroke risk score, and is the dose right for his kidneys?
              </div>
              <div className="mt-3 rounded-[14px] bg-white border border-[#E3D7C7] px-3.5 py-3 text-[14px] leading-[1.55] text-[#5E534A]">
                CHA₂DS₂-VASc is calculated from age, sex, heart failure, hypertension, prior stroke or TIA, vascular
                disease and diabetes. Apixaban dose adjustment depends on age, weight and serum creatinine.
              </div>
              {GAPS.map((g) => {
                const on = active === g.m;
                return (
                  <div
                    key={g.m}
                    onMouseEnter={() => setActive(g.m)}
                    onMouseLeave={() => setActive(null)}
                    className={`mt-2.5 flex items-center gap-2.5 rounded-[10px] border-[1.5px] border-dashed px-3 py-[9px] text-[13px] font-semibold transition-colors ${
                      on ? "border-[#EA2C00] text-[#EA2C00] bg-[#FFF8F5]" : "border-[#CDBDA8] text-[#6E6157]"
                    }`}
                    data-testid={`assistant-gap-${g.m}`}
                  >
                    <Num n={g.m} quiet on={on} />
                    {g.text}
                  </div>
                );
              })}
            </div>

            <div className="hidden lg:flex items-center justify-center text-[#B39F87] text-[20px]" aria-hidden="true">&rarr;</div>
            <div className="lg:hidden flex justify-center text-[#B39F87] text-[20px]" aria-hidden="true">&darr;</div>

            {/* after: Abridge Assistant, inside the chart */}
            <div className="rounded-[20px] bg-[#FFF8F5] border border-[#F3C2B3] px-5 sm:px-6 py-6">
              <div className="text-[11px] font-extrabold tracking-[0.1em] uppercase text-[#EA2C00]">Abridge Assistant, inside the chart</div>
              <div className={`text-[13px] ${BODY} mt-1 mb-[18px]`}>Asked out loud, between patients</div>

              <motion.div {...reveal(0)} className="ml-auto max-w-[80%] rounded-[14px_14px_4px_14px] bg-[#1A1A1A] text-white px-3.5 py-[11px] text-[14px] leading-[1.5] flex gap-2">
                <span className="mt-[3px] w-[14px] h-[14px] rounded-full bg-[#EA2C00] flex-none" aria-hidden="true" />
                <span>What's his stroke risk, and is the apixaban dose right?</span>
              </motion.div>

              <motion.div {...reveal(1)} className="mt-3 rounded-[14px] bg-white border border-[#F3C2B3] px-4 py-3.5">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#443A32]">CHA₂DS₂-VASc</span>
                  <span className={`font-abridge text-[30px] leading-none ${INK}`}>5</span>
                </div>
                <div className="mt-2.5 mb-1 grid gap-[3px]">
                  {SCORE_INPUTS.map((r) => {
                    const row = (
                      <div className="grid grid-cols-[1fr_auto_28px] gap-2.5 items-baseline text-[13.5px] px-1 py-[2px]">
                        <span className={`flex items-center gap-1.5 ${INK}`}>{r.m && <Num n={r.m} />}{r.label}</span>
                        <span className="text-[11.5px] text-[#6E6157]">{r.src}</span>
                        <span className={`text-right font-extrabold ${INK}`}>{r.pts}</span>
                      </div>
                    );
                    return r.m ? (
                      <Mark key={r.label} m={r.m} active={active} setActive={setActive}>{row}</Mark>
                    ) : (
                      <div key={r.label}>{row}</div>
                    );
                  })}
                </div>
                <div className="text-[12px] text-[#6E6157] px-1">Pre-filled from the chart. Review each input before using the score.</div>

                <div className="mt-2.5 pt-2.5 border-t border-[#F6DDD3] text-[13.5px] leading-[1.55] text-[#565250] px-1">
                  Apixaban: creatinine 1.6 (Oct 28 labs), weight 82 kg, age 67. One of the three dose-reduction criteria is
                  met; reduced dosing applies at two.
                </div>
                <Mark m={2} active={active} setActive={setActive} className="mt-1.5 px-1 py-[3px] inline-flex">
                  <span className="flex items-center gap-1.5 text-[12px] font-bold text-[#EA2C00]">
                    <Num n={2} />
                    Sources: FDA label via DailyMed, UpToDate
                  </span>
                </Mark>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Mark m={3} active={active} setActive={setActive} className="p-[3px] -m-[3px]">
                    <span className="inline-flex items-center gap-2 rounded-[9px] bg-[#1A1A1A] text-white text-[12.5px] font-bold px-3 py-[7px]">
                      <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-full bg-white text-[#1A1A1A] text-[10px] font-extrabold">3</span>
                      Draft handoff
                    </span>
                  </Mark>
                  <span className={`inline-flex rounded-[9px] border border-[#E8E2DA] bg-white text-[12.5px] font-bold px-3 py-[7px] ${INK}`}>
                    Draft referral
                  </span>
                </div>
              </motion.div>
            </div>
          </div>

          {/* what it does, in four */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-[22px]">
            {CAPABILITIES.map((c) => (
              <div key={c.h} className="rounded-[16px] bg-[#F6F1EA] p-4">
                <div className={`text-[14.5px] font-bold ${INK} mb-1`}>{c.h}</div>
                <div className={`text-[13px] leading-[1.5] ${BODY}`}>{c.b}</div>
              </div>
            ))}
          </div>

          <p className={`text-center text-[14px] ${BODY} mt-[22px]`}>
            Same question. <b className={`font-bold ${INK}`}>The right side already knows the patient, and shows where every number came from.</b>
          </p>
        </div>

        {/* so what */}
        <div className="mt-16">
          <div className={LABEL}>So what</div>
          <h2 className={`font-abridge text-[28px] sm:text-[34px] ${INK} mt-2.5 mb-6`}>Why the chart changes the answer</h2>
          <div className="border-t border-[#E8E2DA]">
            {ROWS.map((r) => {
              const on = r.m !== null && active === r.m;
              return (
                <div
                  key={r.h}
                  onMouseEnter={() => r.m !== null && setActive(r.m)}
                  onMouseLeave={() => setActive(null)}
                  className={`grid grid-cols-[34px_1fr] sm:grid-cols-[40px_1fr_110px] gap-x-4 gap-y-1 items-baseline py-5 border-b border-[#E8E2DA] transition-colors ${on ? "bg-[#FFF8F5]" : ""}`}
                  data-testid={r.m ? `assistant-row-${r.m}` : undefined}
                >
                  {r.m !== null ? (
                    <span className="inline-flex items-center justify-center w-[26px] h-[26px] rounded-full bg-[#EA2C00] text-white text-[12px] font-extrabold">{r.m}</span>
                  ) : (
                    <span className="inline-flex items-center justify-center w-[26px] h-[26px] rounded-full border border-[#CDBDA8] text-[#6E6157] text-[12px] font-extrabold">+</span>
                  )}
                  <div>
                    <div className={`text-[17px] sm:text-[19px] font-bold leading-[1.35] ${INK}`}>{r.h}</div>
                    <div className={`text-[15px] leading-[1.55] ${BODY} mt-1`}>{r.b}</div>
                  </div>
                  <span className="col-start-2 sm:col-start-auto text-[12px] font-bold text-[#443A32] sm:text-right">{r.domain}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* why only Abridge */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-[1fr_1.25fr] gap-8 lg:gap-10 items-center rounded-[28px] bg-[#F6F1EA] p-7 sm:p-10">
          <div>
            <div className={LABEL}>Why only Abridge</div>
            <div className={`font-abridge text-[28px] sm:text-[34px] leading-[1.15] ${INK} mt-3`}>
              It already knows <span className="text-[#EA2C00]">the patient</span>.
            </div>
          </div>
          <div>
            <p className={`text-[16px] leading-[1.6] ${BODY}`}>
              The Assistant runs on the Abridge deployment the health system has already vetted: security review, data
              governance and EHR integration are done. It can be turned on for every clinician, including those who
              don't use Abridge for documentation.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-bold">
              {FLOW.map((f, i) => (
                <span key={f} className="flex items-center gap-2">
                  <span className={i === 0 ? "text-[#EA2C00]" : INK}>{f}</span>
                  {i < FLOW.length - 1 && <span className="text-[#B39F87] font-normal">&rarr;</span>}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* guardrails */}
        <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-4 rounded-[20px] border border-[#E8E2DA] bg-white px-6 sm:px-7 py-[22px]">
          <div className={`font-abridge text-[22px] ${INK} min-w-[220px]`}>The clinician reviews. Always.</div>
          <ul className="flex-1 min-w-[260px] space-y-2">
            {GUARDRAILS.map((g) => (
              <li key={g} className={`flex gap-2.5 text-[14px] leading-[1.5] ${BODY}`}>
                <span aria-hidden="true" className="mt-[8px] w-[5px] h-[5px] rounded-full bg-[#EA2C00] flex-none" />
                {g}
              </li>
            ))}
          </ul>
        </div>

        {/* next */}
        <div className="mt-14 pt-7 border-t border-[#E8E2DA] flex flex-wrap items-center justify-between gap-5">
          <p className={`text-[16px] ${BODY}`}>One answer, every clinician. What it's worth lives in The Numbers.</p>
          {onNumbers && (
            <button
              type="button"
              onClick={onNumbers}
              className="inline-flex items-center gap-2 rounded-[12px] bg-[#EA2C00] hover:bg-[#d92800] transition-colors text-white text-[15px] font-bold px-[22px] py-3.5"
              data-testid="assistant-see-numbers"
            >
              See what it's worth <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
