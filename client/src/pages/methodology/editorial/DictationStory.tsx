import { useState } from "react";
import { motion } from "framer-motion";
import { MethodologyHeader } from "./MethodologyHeader";
import {
  INK, LABEL, CaseHero, ProofCard, RecordPair, RecordHead, Gap, SoWhat, WhyOnly, NextUp, reveal,
  type Active, type SoWhatRow,
} from "./caseKit";

interface Props {
  onBack: () => void;
  onHome: () => void;
  /** "See what it's worth" goes to Offset the Cost, where a dictation tool is retired. */
  onOffset?: () => void;
}

/**
 * The Case · Dictation.
 *
 * Framed from where a Dragon Medical One user sits: a dictation bar over the
 * EHR, one sentence spoken into a procedure note, heard by generic speech to
 * text on the left and by speech recognition tuned to this clinician's voice
 * on the right.
 *
 * COPY RULES:
 *  - There is no public Abridge dictation product page. Every capability line
 *    here is from Abridge's August 2026 release notes on Voiceprint, verbatim
 *    or trimmed: "record a Voiceprint once, and Abridge will tune its speech
 *    recognition to how they actually speak: accent, cadence, and the terms
 *    they reach for most"; "dictated notes and ambient conversations come back
 *    with fewer misheard terms"; "in a room with several speakers, their words
 *    stay more closely attributed to them"; "one enrollment, applied across
 *    both dictation and ambient workflows from the next conversation onward."
 *    Anything beyond those lines needs product material and a compliance read.
 *  - No guardrails panel: none has been published for dictation, and inventing
 *    one would be a new product claim.
 *  - No dollars. The close points to Offset the Cost, where a separate
 *    dictation tool on the bill is priced.
 *
 * The sample sentence is illustrative. Each misheard term is the kind generic
 * recognition produces: drug names split into common words, a dose heard at
 * the wrong cadence ("fifty" as "fifteen"), a specialty abbreviation spelled
 * out phonetically.
 */

const ROWS: SoWhatRow[] = [
  {
    m: 1,
    h: "Fewer misheard terms to fix before signing.",
    b: "Dictated notes and ambient conversations come back with fewer misheard terms.",
    domain: "Capacity",
  },
  {
    m: 2,
    h: "Tuned to how this clinician speaks.",
    b: "Record a Voiceprint once, and Abridge tunes its speech recognition to how the clinician actually speaks: accent and cadence.",
    domain: "Quality",
  },
  {
    m: 3,
    h: "And to the terms they reach for most.",
    b: "The same Voiceprint tunes recognition to the terms each clinician uses most, so their shorthand comes through as they said it.",
    domain: "Workforce",
  },
  {
    m: null,
    h: "One enrollment, both workflows.",
    b: "One enrollment, applied across both dictation and ambient workflows from the next conversation onward.",
    domain: "Workforce",
  },
];

const FLOW = ["Voiceprint", "Ambient visits", "Dictated notes", "The record"];

const DAY: { when: string; what: string; how: "Ambient" | "Dictation" }[] = [
  { when: "9:00 am", what: "Diabetes follow-up", how: "Ambient" },
  { when: "10:30 am", what: "Reading an MRI result", how: "Dictation" },
  { when: "11:15 am", what: "New patient visit", how: "Ambient" },
  { when: "2:00 pm", what: "Procedure note", how: "Dictation" },
  { when: "5:30 pm", what: "Addendum before leaving", how: "Dictation" },
];

/** A misheard term on the generic side: struck through, tied to gap `m`. */
function Misheard({ m, children, active, setActive }: Active & { m: number; children: string }) {
  const on = active === m;
  return (
    <span
      onMouseEnter={() => setActive(m)}
      onMouseLeave={() => setActive(null)}
      className={`rounded-[4px] px-[3px] line-through decoration-[#C9A38F] transition-colors ${on ? "bg-[#FDE7DF] text-[#EA2C00]" : "bg-[#EFE4D8] text-[#7A5E50]"}`}
    >
      {children}
    </span>
  );
}

/** The same term heard right, tied to gap `m`. */
function Heard({ m, children, active, setActive }: Active & { m: number; children: string }) {
  const on = active === m;
  return (
    <span
      onMouseEnter={() => setActive(m)}
      onMouseLeave={() => setActive(null)}
      className={`rounded-[4px] px-[3px] font-semibold border-b-2 transition-colors ${on ? "bg-[#FDE7DF] border-[#EA2C00]" : "border-[#F3C2B3]"} ${INK}`}
      data-m={m}
    >
      <sup className="text-[10px] font-extrabold text-[#EA2C00] mr-0.5">{m}</sup>
      {children}
    </span>
  );
}

export default function DictationStory({ onBack, onHome, onOffset }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const hover = { active, setActive };

  return (
    <div className="min-h-screen flow-root bg-[#FFFFFF] text-[#565250] antialiased" data-testid="dictation-story">
      <MethodologyHeader activeLabel="Dictation" railLabel="Dictation" onBack={onBack} onHome={onHome} />

      <div className="max-w-[1120px] mx-auto px-5 sm:px-8 lg:px-14 pb-20 sm:pb-24">
        <CaseHero
          eyebrow="The spoken note"
          title={<>Some notes have no one <span className="text-[#EA2C00] whitespace-nowrap">to talk to</span>.</>}
          lede="A result to read, a procedure to write up, an addendum at the end of the day. For those, the clinician speaks the note, and every misheard word is one more thing to fix before signing."
        />

        <ProofCard
          label="One dictated sentence, heard two ways"
          testId="dictation-proof"
          caption={<>Same sentence, same voice. <b className={`font-bold ${INK}`}>The difference is a voice the software has learned.</b></>}
        >
          {/* the dictation bar, the way a Dragon user already sees it over the EHR */}
          <div className="flex items-center gap-3.5 rounded-[14px] bg-[#1A1A1A] text-white px-4 py-3 mb-4 text-[13px]">
            <span className="w-[30px] h-[30px] rounded-full bg-[#EA2C00] flex items-center justify-center flex-none" aria-hidden="true">
              <span className="w-[10px] h-[10px] rounded-full bg-white" />
            </span>
            <span className="flex items-center gap-[3px] h-[26px]" aria-hidden="true">
              {Array.from({ length: 22 }, (_, i) => (
                <motion.i
                  key={i}
                  className="block w-[3px] rounded-[2px] bg-[#F3C2B3]"
                  animate={{ height: [6, 24, 6] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut", delay: i * 0.07 }}
                />
              ))}
            </span>
            <span className="hidden sm:inline">Dictating into <b>Procedure note</b> in the EHR</span>
            <span className="ml-auto text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#F3C2B3]">Voiceprint on</span>
          </div>

          <RecordPair
            before={
              <div className="rounded-[20px] bg-[#F6F1EA] px-5 sm:px-6 py-6">
                <RecordHead title="Generic speech to text" sub="Has never heard this clinician" />
                <p className="text-[16px] leading-[1.8] text-[#5E534A]">
                  Patient tolerated the procedure well. Started on <Misheard m={1} {...hover}>meta pro lol</Misheard>{" "}
                  <Misheard m={2} {...hover}>15</Misheard> milligrams daily, continue <Misheard m={1} {...hover}>a pick saban</Misheard>.
                  History of <Misheard m={3} {...hover}>see a bee G</Misheard> in 2019.
                </p>
                <Gap m={1} {...hover} testId="dictation-gap-1">Drug names split into everyday words</Gap>
                <Gap m={2} {...hover} testId="dictation-gap-2">&ldquo;Fifty&rdquo; heard as &ldquo;fifteen&rdquo;</Gap>
                <Gap m={3} {...hover} testId="dictation-gap-3">Shorthand spelled out by sound</Gap>
              </div>
            }
            after={
              <div className="rounded-[20px] bg-[#FFF8F5] border border-[#F3C2B3] px-5 sm:px-6 py-6">
                <RecordHead title="Tuned to the clinician's voice" sub="Voiceprint recorded once" abridge />
                <motion.p {...reveal(0)} className={`text-[16px] leading-[1.8] ${INK}`}>
                  Patient tolerated the procedure well. Started on <Heard m={1} {...hover}>metoprolol succinate</Heard>{" "}
                  <Heard m={2} {...hover}>50 mg</Heard> daily, continue <Heard m={1} {...hover}>apixaban</Heard>. History of{" "}
                  <Heard m={3} {...hover}>CABG</Heard> in 2019.
                </motion.p>
                <motion.div {...reveal(1)} className="mt-5 rounded-[14px] bg-white border border-[#F3C2B3] px-4 py-3.5 flex items-center gap-4">
                  <span className="flex items-center gap-[3px] h-[28px] flex-none" aria-hidden="true">
                    {[8, 16, 24, 14, 20, 10, 26, 18, 12, 22, 9, 15].map((h, i) => (
                      <i key={i} className="block w-[3px] rounded-[2px] bg-[#EA2C00]" style={{ height: h }} />
                    ))}
                  </span>
                  <div>
                    <div className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#EA2C00]">Voiceprint</div>
                    <div className={`text-[13.5px] leading-[1.5] ${INK} mt-0.5`}>
                      Recorded once. Tuned to this clinician's accent, cadence and the terms they reach for most.
                    </div>
                  </div>
                </motion.div>
              </div>
            }
          />

          {/* one clinician's day: ambient where there's a conversation, dictation where there isn't */}
          <div className={`${LABEL} mt-7 mb-3`}>One Voiceprint, all day</div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {DAY.map((d) => {
              const amb = d.how === "Ambient";
              return (
                <div
                  key={d.when}
                  className={`rounded-[18px] p-4 min-h-[150px] flex flex-col ${amb ? "bg-[#FFF8F5] border border-[#F3C2B3]" : "bg-white border border-[#E8E2DA]"}`}
                >
                  <div className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#6E6157]">{d.when}</div>
                  <div className={`text-[15px] font-bold leading-[1.35] mt-2 ${INK}`}>{d.what}</div>
                  <div className={`mt-auto pt-3 text-[11px] font-extrabold tracking-[0.06em] uppercase ${amb ? "text-[#EA2C00]" : INK}`}>{d.how}</div>
                </div>
              );
            })}
          </div>
        </ProofCard>

        <SoWhat title="Why the voice matters" rows={ROWS} testPrefix="dictation" {...hover} />

        <WhyOnly
          big={<>One voice, <span className="text-[#EA2C00]">every note</span>.</>}
          body={
            <>
              The Voiceprint is learned once and used by both dictation and ambient, from the next conversation onward. In a
              room with several speakers, each person's words stay more closely attributed to them.
            </>
          }
          flow={FLOW}
        />

        <NextUp
          text="If a separate dictation tool is on the bill today, Offset the Cost shows what folding it onto Abridge is worth."
          onNumbers={onOffset}
          testId="dictation-see-offset"
        />
      </div>
    </div>
  );
}

