import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { MethodologyHeader } from "./MethodologyHeader";
import {
  BODY, INK, LABEL, CaseHero, Num, SoWhat, WhyOnly, Guardrails, NextUp, reveal,
  type SoWhatRow,
} from "./caseKit";

interface Props {
  onBack: () => void;
  onHome: () => void;
  /** "See what it's worth" goes to The Numbers. */
  onNumbers?: () => void;
}

/**
 * The Case · Abridge Assistant.
 *
 * One question in a pediatric ED at 2:14 am, shown the way the product works:
 * a chat docked beside the patient's chart. The clinician asks in a few words;
 * Assistant answers from the chart (age, triage temperature) and from the
 * health system's own febrile infant pathway, with both sources cited, then
 * drafts the handoff for review. Three numbered rows underneath set today
 * against Assistant. Hover a number and the chart field, the phrase in the
 * answer, its source and its row light together.
 *
 * The chart window is generic and on brand: no EHR vendor name or styling.
 *
 * COPY RULES, tighter here than anywhere else in The Case, because this sits
 * in a regulated category and will be read as a claim:
 *  - Product lines come from Abridge's published Assistant material and the
 *    Local Pathways announcement (Nov 12, 2026): care plans "alongside
 *    relevant medical literature", "a link to the original source", how the
 *    pathway applies "using their own clinical judgment", drafted handoffs,
 *    referrals and work notes for review, BAA coverage, physician-built
 *    rubrics, AMA PRA Category 1 Credit. Framing lines need a compliance read.
 *  - Verbs are observational: reads, cites, drafts. Never diagnoses,
 *    recommends, decides or advises.
 *  - Sources are only those marked "Can I discuss this? = Yes" and "Live in
 *    production" on the internal CDS Sources register. The American Heart
 *    Association is "Building" there, so it is NOT named anywhere on this page.
 *  - No dollars. Forms are not in published material, so they are not shown.
 *
 * The patient is illustrative and the clinical content is checked: a
 * 7-week-old (29 to 60 days) with a temperature of 38.4 °C falls in the
 * febrile infant pathway's 29 to 60 day arm, whose standard workup is
 * urinalysis, blood culture and inflammatory markers, with lumbar puncture if
 * the markers are abnormal. HR 172 and RR 44 are plausible for a febrile
 * infant this age.
 */

const LEDGER: { m: number; what: string; today: string; now: ReactNode }[] = [
  {
    m: 1,
    what: "Age and vitals",
    today: "Looked up in the chart and retyped into a search",
    now: "Read from the chart: date of birth, triage vitals at 2:02 am",
  },
  {
    m: 2,
    what: "The pathway",
    today: "Intranet, then SharePoint, then an 11-page PDF",
    now: (
      <>
        Section 2 of your own pathway, <span className="text-[#EA2C00] font-bold">open the source</span>
      </>
    ),
  },
  {
    m: 3,
    what: "The paperwork",
    today: "Handoff and referral written from scratch afterward",
    now: "Handoff, referral and work note drafted for review",
  },
];

const ROWS: SoWhatRow[] = [
  {
    m: 1,
    h: "Nobody types the patient back in.",
    b: "Assistant reads the age, vitals and history from the chart, so the question takes a few words, by chat or by voice.",
    domain: "Capacity",
  },
  {
    m: 2,
    h: "The health system's own answer, not a generic one.",
    b: "Local Pathways brings the health system's preferred care plans into responses alongside relevant medical literature, with a link to the original source.",
    domain: "Quality",
  },
  {
    m: 3,
    h: "The paperwork starts drafted.",
    b: "Handoffs, referral letters and work notes come from the chart and the visit, for the clinician to review and edit.",
    domain: "Workforce",
  },
  {
    m: null,
    h: "Credit for the questions clinicians already ask.",
    b: "Eligible questions can earn AMA PRA Category 1 Credit™ after review and a two-question attestation.",
    domain: "Workforce",
  },
];

const GUARDRAILS = [
  "Every answer shows its sources, with a link to the original",
  "How a pathway applies to the patient stays the clinician's judgment",
  "Drafts require clinician review before use",
  "Patient information stays covered by the health system's BAA",
];

const FLOW = ["The chart", "Your pathways", "Cited evidence", "The clinician decides"];

const VITALS: { m?: number; k: string; v: string }[] = [
  { m: 1, k: "Temp", v: "38.4 °C" },
  { k: "HR", v: "172" },
  { k: "RR", v: "44" },
  { k: "SpO₂", v: "99%" },
];

const HISTORY = [
  ["Birth", "Term, uncomplicated"],
  ["Prior illness", "None"],
  ["Immunizations", "2-month vaccines due"],
];

const BANNER = [
  ["MRN", "00482117"],
  ["Allergies", "NKDA"],
  ["Arrived", "1:48 am"],
  ["Acuity", "ESI 2"],
];

const SEC = "text-[10.5px] font-extrabold tracking-[0.1em] uppercase text-[#443A32] mb-2 flex justify-between";
const SEC_TIME = "font-semibold tracking-normal normal-case text-[#8A827C]";

export default function AssistantStory({ onBack, onHome, onNumbers }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const on = (m?: number) => m !== undefined && active === m;
  const bind = (m?: number) =>
    m === undefined ? {} : { onMouseEnter: () => setActive(m), onMouseLeave: () => setActive(null) };
  const lit = (m: number) => `transition-colors ${on(m) ? "bg-[#FDE7DF]" : ""}`;

  return (
    <div className="min-h-screen flow-root bg-[#FFFFFF] text-[#565250] antialiased" data-testid="assistant-story">
      <MethodologyHeader activeLabel="Assistant" railLabel="Abridge Assistant" onBack={onBack} onHome={onHome} />

      <div className="max-w-[1120px] mx-auto px-5 sm:px-8 lg:px-14 pb-20 sm:pb-24">
        <CaseHero
          eyebrow="The question"
          title={<>The answer is already written, <span className="text-[#EA2C00]">somewhere</span>.</>}
          lede="Every health system writes its own pathways. They live in PDFs, intranets and SharePoint folders, so in the moment they matter, nobody can find them."
        />

        <div className="mt-12 border border-[#E8E2DA] rounded-[28px] overflow-hidden" data-testid="assistant-proof">
          <div className="px-5 sm:px-10 py-[22px] flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E8E2DA]">
            <span className={LABEL}>One question in the emergency department</span>
            <span className={`text-[13.5px] ${BODY}`}><b className={`font-bold ${INK}`}>Pediatric ED</b> · 2:14 am</span>
          </div>

          {/* the chart, with Assistant docked beside it */}
          <div className="bg-[#F6F1EA] p-4 sm:p-8 lg:px-10">
            <div className="bg-white border border-[#DED6CB] rounded-[16px] overflow-hidden shadow-[0_24px_48px_-28px_rgba(26,26,26,0.28)]">
              <div className="flex justify-between px-[18px] py-[9px] bg-[#1A1A1A] text-[#D9D2C9] text-[12px]">
                <span>ED Track Board <span className="text-[#8A827C] mx-1">›</span> Bed 4</span>
                <span className="hidden sm:inline">Dr. Okafor · Pediatric ED</span>
              </div>

              <div className="flex flex-wrap items-center gap-x-7 gap-y-3 px-[18px] py-3.5 border-b border-[#E8E2DA] bg-[#FDFCFA]">
                <div className="flex items-center gap-3 mr-auto min-w-0">
                  <span className="w-9 h-9 rounded-full bg-[#F6F1EA] text-[#443A32] font-extrabold text-[14px] flex items-center justify-center flex-none">R</span>
                  <div className="min-w-0">
                    <div className={`text-[16px] font-bold ${INK}`}>Infant R.</div>
                    <div className={`text-[12.5px] ${BODY}`}>
                      Male ·{" "}
                      <span {...bind(1)} className={`rounded-[4px] px-[3px] -mx-[3px] ${lit(1)}`} data-testid="assistant-chart-age">
                        7 wk (DOB 10/15/2026)
                      </span>{" "}
                      · 4.9 kg
                    </div>
                  </div>
                </div>
                {BANNER.map(([k, v]) => (
                  <div key={k} className="hidden md:flex flex-col text-[12.5px]">
                    <span className="text-[10px] font-extrabold tracking-[0.08em] uppercase text-[#8A827C]">{k}</span>
                    <b className={`font-bold ${INK} mt-0.5`}>{v}</b>
                  </div>
                ))}
              </div>

              <div className={`flex gap-4 sm:gap-[26px] px-[18px] border-b border-[#E8E2DA] text-[13px] font-semibold ${BODY} overflow-x-auto`}>
                {["Summary", "Chart Review", "Results", "Notes", "Orders"].map((t, i) => (
                  <span key={t} className={`py-[11px] border-b-2 whitespace-nowrap ${i === 0 ? `${INK} border-[#1A1A1A]` : "border-transparent"}`}>{t}</span>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_470px]">
                <div className="p-[22px] grid gap-[22px] content-start">
                  <div>
                    <div className={SEC}>Chief complaint</div>
                    <p className={`text-[14.5px] leading-[1.5] ${INK}`}>Fever since this evening, feeding less than usual.</p>
                  </div>
                  <div>
                    <div className={SEC}>Triage vitals <span className={SEC_TIME}>2:02 am</span></div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#E8E2DA] rounded-[10px] overflow-hidden">
                      {VITALS.map((v, i) => (
                        <div
                          key={v.k}
                          {...bind(v.m)}
                          className={`px-3 py-2.5 border-[#E8E2DA] ${i % 2 ? "border-l" : ""} ${i > 0 && i % 2 === 0 ? "sm:border-l" : ""} ${i > 1 ? "border-t sm:border-t-0" : ""} ${v.m ? lit(v.m) : ""}`}
                          data-testid={v.m ? "assistant-chart-temp" : undefined}
                        >
                          <span className="block text-[11.5px] text-[#8A827C]">{v.k}</span>
                          <b className={`text-[17px] ${v.m ? "text-[#EA2C00]" : INK}`}>{v.v}</b>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className={SEC}>History</div>
                    {HISTORY.map(([k, v], i) => (
                      <div key={k} className={`flex justify-between gap-3 text-[13.5px] ${BODY} py-[7px] ${i ? "border-t border-[#F0EBE4]" : ""}`}>
                        <span>{k}</span>
                        <b className={`font-semibold ${INK} text-right`}>{v}</b>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className={SEC}>Triage note <span className={SEC_TIME}>2:04 am</span></div>
                    <p className={`text-[13.5px] leading-[1.6] ${BODY}`}>
                      Parents report fever to 38.6 °C at home around 9 pm, given nothing. Feeding about half the usual volume,
                      four wet diapers today. Fussy but consolable. No cough, rash or vomiting. No sick contacts at home.
                    </p>
                  </div>
                  <div>
                    <div className={SEC}>Orders</div>
                    <p className="text-[13.5px] text-[#8A827C]">None placed yet</p>
                  </div>
                </div>

                {/* Abridge Assistant */}
                <div className="border-t lg:border-t-0 lg:border-l border-[#E8E2DA] bg-[#FDFCFA] flex flex-col">
                  <div className="flex items-center gap-2.5 px-5 py-3.5 border-b border-[#E8E2DA] text-[14px]">
                    <span className="w-[26px] h-[26px] rounded-[8px] bg-[#EA2C00] text-white font-abridge text-[15px] flex items-center justify-center">A</span>
                    <b className={`font-bold ${INK}`}>Abridge Assistant</b>
                    <span className={`ml-auto text-[12.5px] ${BODY}`}>This patient</span>
                  </div>

                  <div className="px-5 pt-[22px] pb-2 flex flex-col gap-4">
                    <motion.div {...reveal(0)} className={`self-end max-w-[85%] bg-white border border-[#E8E2DA] ${INK} text-[15px] leading-[1.5] px-[15px] py-[11px] rounded-[16px_16px_4px_16px]`}>
                      Fever in this infant. What does our pathway call for?
                    </motion.div>

                    <motion.div {...reveal(1)} className={`text-[15.5px] leading-[1.6] ${INK}`} data-testid="assistant-answer">
                      <p>
                        At{" "}
                        <span {...bind(1)} className={`border-b-2 border-[#EA2C00] ${lit(1)}`}>7 weeks old, with a triage temperature of 38.4 °C</span>
                        <sup className="text-[10.5px] font-extrabold text-[#EA2C00] ml-px">1</sup>, your{" "}
                        <span {...bind(2)} className={`border-b-2 border-[#EA2C00] ${lit(2)}`}>febrile infant pathway's 29 to 60 day arm applies</span>
                        <sup className="text-[10.5px] font-extrabold text-[#EA2C00] ml-px">2</sup>: urinalysis, blood culture and inflammatory
                        markers, with a lumbar puncture if the markers are abnormal.
                      </p>
                      <div className={`mt-2.5 grid gap-1 text-[13px] ${BODY}`}>
                        <div {...bind(1)} className={`px-1.5 -mx-1.5 py-[3px] rounded-[6px] ${lit(1)}`}>
                          <sup className="font-extrabold text-[#EA2C00]">1</sup> Chart: date of birth, triage vitals 2:02 am
                        </div>
                        <div {...bind(2)} className={`px-1.5 -mx-1.5 py-[3px] rounded-[6px] ${lit(2)}`}>
                          <sup className="font-extrabold text-[#EA2C00]">2</sup> Febrile Infant Pathway, section 2{" "}
                          <span className="text-[#EA2C00] font-bold ml-1.5">Open source</span>
                        </div>
                      </div>
                    </motion.div>

                    <motion.div {...reveal(2)} className={`self-end max-w-[85%] bg-white border border-[#E8E2DA] ${INK} text-[15px] leading-[1.5] px-[15px] py-[11px] rounded-[16px_16px_4px_16px]`}>
                      Draft the handoff to the admitting team.
                    </motion.div>

                    <motion.div {...reveal(3)} {...bind(3)} className={`text-[15.5px] leading-[1.6] ${INK}`} data-testid="assistant-draft">
                      <p>Here's a draft from the chart and this visit. Review it before it's sent.</p>
                      <div className={`mt-2.5 border border-[#E8E2DA] border-l-[3px] border-l-[#EA2C00] rounded-[10px] px-3.5 py-3 text-[13.5px] leading-[1.55] ${BODY} transition-colors ${on(3) ? "bg-[#FFF8F5]" : "bg-white"}`}>
                        <b className={`block font-bold ${INK} text-[13px] mb-1`}>Handoff draft</b>
                        7-week-old with fever to 38.4 °C at triage. Workup per febrile infant pathway, 29 to 60 day arm: UA, blood
                        culture and inflammatory markers sent…
                      </div>
                    </motion.div>
                  </div>

                  <div className="mt-auto mx-5 mb-[18px] border border-[#E8E2DA] rounded-[14px] px-3.5 py-3 flex justify-between items-center text-[14px] text-[#8A827C] bg-white">
                    <span>Ask about this patient</span>
                    <span className="relative w-[26px] h-[26px] rounded-full bg-[#1A1A1A]" aria-hidden="true">
                      <span className="absolute inset-[9px] rounded-full bg-[#EA2C00]" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* today against Assistant, one row per number */}
          <div className="px-5 sm:px-10 pt-[30px] pb-[34px]">
            <div className="hidden md:grid grid-cols-[28px_150px_1fr_1fr] gap-6 px-3 pb-2.5">
              <span /><span />
              <span className={LABEL}>Today</span>
              <span className="text-[11px] font-extrabold tracking-[0.1em] uppercase text-[#EA2C00]">With Abridge Assistant</span>
            </div>
            {LEDGER.map((r) => (
              <div
                key={r.m}
                {...bind(r.m)}
                className={`grid grid-cols-[28px_minmax(0,1fr)] md:grid-cols-[28px_150px_minmax(0,1fr)_minmax(0,1fr)] gap-x-6 gap-y-1.5 items-baseline px-3 -mx-3 py-4 border-t border-[#E8E2DA] transition-colors ${on(r.m) ? "bg-[#FFF8F5]" : ""}`}
                data-testid={`assistant-gap-${r.m}`}
              >
                <span className="translate-y-1"><Num n={r.m} /></span>
                <span className={`text-[15px] font-bold ${INK}`}>{r.what}</span>
                <span className={`col-start-2 md:col-start-auto text-[15px] leading-[1.5] ${BODY}`}>
                  <b className="md:hidden font-bold text-[#443A32]">Today: </b>{r.today}
                </span>
                <span className={`col-start-2 md:col-start-auto text-[15px] leading-[1.5] font-semibold ${INK}`}>{r.now}</span>
              </div>
            ))}
          </div>

          <div className="px-5 sm:px-10 py-[22px] border-t border-[#E8E2DA]">
            <p className={`text-[15px] ${BODY}`}>
              <b className={`font-bold ${INK}`}>The clinician decides.</b> Every answer shows its sources. How the pathway applies to
              this patient stays a clinical judgment.
            </p>
          </div>
        </div>

        <SoWhat title="Why the chart changes the answer" rows={ROWS} testPrefix="assistant" active={active} setActive={setActive} />

        <WhyOnly
          big={<>It already knows <span className="text-[#EA2C00]">the patient</span>.</>}
          body="The Assistant runs on the Abridge deployment the health system has already vetted: security review, data governance and EHR integration are done. Health systems can enable it for every clinician through their existing Abridge deployment."
          flow={FLOW}
        />

        <Guardrails title="The clinician reviews. Always." items={GUARDRAILS} />

        <NextUp text="One answer, every clinician. What it's worth lives in The Numbers." onNumbers={onNumbers} testId="assistant-see-numbers" />
      </div>
    </div>
  );
}
