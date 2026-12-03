import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { METHODOLOGY_SETTINGS } from "@/lib/methodologyContent";
import { MethodologyHeader, type MethodologyNavKey } from "./MethodologyHeader";
import {
  BODY, INK, LABEL, CaseHero, ProofCard, RecordPair, RecordHead, Num, Gap, Mark, SoWhat, WhyOnly, reveal,
  type SoWhatRow,
} from "./caseKit";

interface Props {
  onBack: () => void;
  onHome: () => void;
  onNavigate?: (key: MethodologyNavKey) => void;
}

/**
 * The Case · Ambient Documentation, which is also "The Methodology" overview
 * every setting chapter builds on.
 *
 * One diabetes follow-up, recorded two ways: the three-line note typed from
 * memory after clinic, and the note drafted from the conversation. Three
 * numbered things were said in the room and never typed; each one maps to the
 * line in the drafted note that carries it, and to what its absence costs.
 * Hovering a line swaps the "Linked evidence" quote to what the patient said.
 *
 * COPY: the provenance line and the closing spine are the page's existing
 * cleared lines. The "so what" rows are framing and need a compliance read.
 * Ambient has no guardrails panel by decision (2026-09-22): a note-drafting
 * tool does not carry the regulatory weight coding and decision support do.
 *
 * The visit is illustrative and clinically consistent: A1c 8.1 up from 7.4,
 * new bilateral foot numbness, a GLP-1 waiting on prior authorization, and a
 * PHQ-9 of 12 (moderate) with a behavioral health referral.
 */

const DRAFTED: { m: number; section: "HPI" | "Plan"; lead: string; line: string; said: string }[] = [
  {
    m: 1,
    section: "HPI",
    lead: "Type 2 diabetes follow-up. ",
    line: "Numbness in both feet for two months.",
    said: "My feet have been tingling, mostly at night, since around the holidays.",
  },
  {
    m: 2,
    section: "Plan",
    lead: "A1c 8.1, up from 7.4. ",
    line: "Adding a GLP-1 once prior auth clears; cost is a concern.",
    said: "If insurance covers it I'll try it. I just can't take on another big bill right now.",
  },
  {
    m: 3,
    section: "Plan",
    lead: "",
    line: "PHQ-9 of 12, referred to behavioral health.",
    said: "Since my husband got sick I just haven't felt like myself.",
  },
];

const ROWS: SoWhatRow[] = [
  {
    m: 1,
    h: "A condition that was addressed isn't on the record.",
    b: "For coding, risk adjustment and the next clinician, it didn't happen.",
    domain: "Revenue",
  },
  {
    m: 2,
    h: "The reason behind the plan is gone.",
    b: "When the plan is questioned later, the note can't explain it.",
    domain: "Quality",
  },
  {
    m: 3,
    h: "The screening happened, but it doesn't count.",
    b: "Quality measures read the record, not the room.",
    domain: "Quality",
  },
];

const FLOW = ["The conversation", "The note", "Coding", "Quality", "Denial defense"];

export default function MethodologyOverview({ onBack, onHome, onNavigate }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const hover = { active, setActive };
  // The evidence line shows what was said for the hovered line, or the first one at rest.
  const said = (DRAFTED.find((d) => d.m === active) ?? DRAFTED[0]).said;

  return (
    <div className="min-h-screen flow-root bg-[#FFFFFF] text-[#565250] antialiased" data-testid="ambient-story">
      <MethodologyHeader active="overview" activeLabel="The Methodology" onBack={onBack} onHome={onHome} onNavigate={onNavigate} />

      <div className="max-w-[1120px] mx-auto px-5 sm:px-8 lg:px-14 pb-20 sm:pb-24">
        <CaseHero
          eyebrow="The record"
          title={<>The note is written from <span className="text-[#EA2C00]">memory</span>.</>}
          lede="The note gets typed after the visit, in whatever time is left. Most of what happened never makes it in."
        />

        <ProofCard
          label="One diabetes follow-up, recorded two ways"
          testId="ambient-proof"
          caption={<>Same visit. <b className={`font-bold ${INK}`}>The difference is everything that happened but wasn't typed.</b></>}
        >
          <RecordPair
            before={
              <div className="rounded-[20px] bg-[#F6F1EA] px-5 sm:px-6 py-6 flex flex-col">
                <RecordHead title="Typed after clinic" sub="From memory, 9:40 pm" />
                <p className="font-mono text-[14px] leading-[1.75] text-[#5E534A]">
                  58F f/u DM2. Doing ok.
                  <br />
                  A1c 8.1. Cont metformin.
                  <br />
                  RTC 3 mo.
                </p>
                <div className="mt-auto pt-4">
                  <Gap m={1} {...hover} testId="ambient-gap-1">The foot numbness</Gap>
                  <Gap m={2} {...hover} testId="ambient-gap-2">Why the new medication waits</Gap>
                  <Gap m={3} {...hover} testId="ambient-gap-3">The depression screen</Gap>
                </div>
              </div>
            }
            after={
              <div className="rounded-[20px] bg-[#FFF8F5] border border-[#F3C2B3] px-5 sm:px-6 py-6 flex flex-col">
                <RecordHead title="From the conversation" sub="Drafted during the visit" abridge />
                <div className={`text-[15px] leading-[1.7] ${INK}`}>
                  {DRAFTED.map((d, i) => (
                    <motion.div key={d.m} {...reveal(i)} className="mb-2.5 flex gap-3">
                      <span className="w-[38px] flex-none pt-[3px] text-[10.5px] font-extrabold tracking-[0.1em] uppercase text-[#6E6157]">
                        {i === 0 || DRAFTED[i - 1].section !== d.section ? d.section : ""}
                      </span>
                      <span className="min-w-0">
                        {d.lead}
                        <Mark m={d.m} {...hover} className="inline px-1 -mx-1 border-b-2 border-[#F3C2B3] !rounded-[4px]">
                          <Num n={d.m} /> <span className="ml-1">{d.line}</span>
                        </Mark>
                      </span>
                    </motion.div>
                  ))}
                </div>
                <motion.div
                  {...reveal(3)}
                  className="mt-auto rounded-[0_10px_10px_0] border-l-2 border-[#EA2C00] bg-white px-3.5 py-2.5"
                  data-testid="ambient-evidence"
                >
                  <div className="text-[10px] font-extrabold tracking-[0.1em] uppercase text-[#EA2C00]">Linked evidence</div>
                  <div className={`text-[13.5px] leading-[1.5] ${INK} mt-0.5`}>&ldquo;{said}&rdquo;</div>
                </motion.div>
              </div>
            }
          />
        </ProofCard>

        <SoWhat title="What the missing lines cost" rows={ROWS} testPrefix="ambient" {...hover} />

        <WhyOnly
          big={<>Everything downstream starts from <span className="text-[#EA2C00]">the record</span>.</>}
          body="Everything downstream inherits whatever the record holds: the coding case, the quality signal, the denial defense. None of them can be better than what was captured in the room."
          flow={FLOW}
        />

        {/* the spine into the setting chapters, where each domain gets its number */}
        <div className="mt-5 rounded-[20px] border border-[#E8E2DA] bg-white px-6 sm:px-7 py-6">
          <div className="flex flex-wrap items-start gap-x-8 gap-y-4">
            <div className={`font-abridge text-[24px] leading-[1.15] ${INK} min-w-[240px]`}>
              Note completeness moves <span className="text-[#EA2C00]">first</span>.
            </div>
            <p className={`flex-1 min-w-[260px] text-[14.5px] leading-[1.6] ${BODY}`}>
              A complete record is the leading signal in every care setting. It shows up in weeks, before any dollar does.
              Each setting prices the same record four ways: Revenue, Capacity, Workforce and Quality. That is the floor,
              not the ceiling.
            </p>
          </div>
          <div className={`${LABEL} mt-6 mb-3`}>See it setting by setting</div>
          <div className="flex flex-wrap gap-2.5">
            {METHODOLOGY_SETTINGS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onNavigate?.(s.id)}
                className={`rounded-[12px] border border-[#E8E2DA] bg-white px-4 py-[11px] text-[14px] font-semibold ${INK} flex items-center gap-2 hover:border-[#EA2C00] transition-colors`}
                data-testid={`ambient-setting-${s.id}`}
              >
                {s.label} <ArrowRight className="w-4 h-4 text-[#B39F87]" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
