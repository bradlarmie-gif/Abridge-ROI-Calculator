import { useCallback, useEffect, useRef, useState } from "react";
import { MethodologyHeader } from "./MethodologyHeader";
import { BODY, INK, LABEL, CaseHero, Num, SoWhat, WhyOnly, NextUp, type SoWhatRow } from "./caseKit";

interface Props {
  onBack: () => void;
  onHome: () => void;
  /** "See what it's worth" goes to Offset the Cost, where a dictation tool is retired. */
  onOffset?: () => void;
}

/**
 * The Case · Dictation.
 *
 * Framed from where a Dragon Medical One user sits: a procedure note open in
 * the chart and a dictation bar over it. The Plan dictates itself, word by
 * word, the way streaming recognition looks: each word lands grey as a first
 * guess and firms up. The three hard terms (drug names, a dose, shorthand)
 * resolve last. Flip Voiceprint off and the same sentence replays as generic
 * speech to text: the terms come back misheard and a fix count appears. Rows
 * underneath set generic against Voiceprint, one per number.
 *
 * The chart window is generic and on brand: no EHR or dictation vendor name.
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
 *    Voice commands and saved templates are NOT shown: nothing published says
 *    Abridge does them.
 *  - No guardrails panel: none has been published for dictation.
 *  - No dollars. The close points to Offset the Cost.
 *
 * The note is illustrative and clinically consistent: persistent AF,
 * anticoagulated three weeks or more before cardioversion, converted with one
 * synchronized 200 J shock, then rate control and ECG follow-up. Each misheard
 * term is the kind generic recognition produces: drug names split into common
 * words, "fifty" heard as "fifteen", an abbreviation spelled out by sound.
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

const LEDGER = [
  { m: 1, what: "Drug names", generic: "meta pro lol, a pick saban", heard: "metoprolol succinate, apixaban" },
  { m: 2, what: "The dose", generic: "15 milligrams", heard: "50 mg" },
  { m: 3, what: "Shorthand", generic: "post DC see V", heard: "post-DCCV" },
];

/** The Plan as spoken. Hard terms carry what generic recognition writes, a first guess, and their row. */
const SAID: { t: string; g?: string; i?: string; m?: number }[] = [
  { t: "Continue" }, { t: "apixaban", g: "a pick saban", i: "a pick", m: 1 }, { t: "." },
  { t: "Start" }, { t: "metoprolol succinate", g: "meta pro lol", i: "meta", m: 1 }, { t: "50 mg", g: "15 milligrams", i: "fif", m: 2 }, { t: "daily." },
  { t: "Follow" }, { t: "up" }, { t: "in" }, { t: "clinic" }, { t: "four" }, { t: "weeks" },
  { t: "post-DCCV", g: "post DC see V", i: "post D", m: 3 }, { t: "with" }, { t: "an" }, { t: "ECG." },
];

type Word = { k: number; text: string; final: boolean; bad?: boolean; m?: number };

const FILLED = [
  ["Indication", "Persistent atrial fibrillation, anticoagulated for more than three weeks."],
  ["Procedure", "Synchronized electrical cardioversion under procedural sedation."],
  ["Findings", "Converted to sinus rhythm after one synchronized shock at 200 J. No complications."],
];

const BANNER = [
  ["MRN", "00317560"],
  ["Allergies", "Penicillin"],
  ["Visit", "Cardioversion"],
];

const BARS = 20;
const SEC = "text-[10.5px] font-extrabold tracking-[0.1em] uppercase text-[#443A32] mb-1.5";

/** Plays the dictation: grey first guesses that firm up, hard terms last, a fix count at the end. */
function useDictation() {
  const [voiceprint, setVoiceprint] = useState(true);
  const [words, setWords] = useState<Word[]>([]);
  const [status, setStatus] = useState<"idle" | "live" | "done">("idle");
  const [seconds, setSeconds] = useState(0);
  const [hits, setHits] = useState<number[]>([]);
  const [level, setLevel] = useState(0);
  const timers = useRef<number[]>([]);

  const stop = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const play = useCallback((vp: boolean) => {
    stop();
    setWords([]);
    setHits([]);
    setSeconds(0);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const settle = (w: (typeof SAID)[number], k: number): Word =>
      w.m ? { k, text: vp ? w.t : (w.g as string), final: true, bad: !vp, m: w.m } : { k, text: w.t, final: true };
    if (reduce) {
      setWords(SAID.map(settle));
      setHits([1, 2, 3]);
      setStatus("done");
      return;
    }
    setStatus("live");
    const t0 = Date.now();
    const tick = () => {
      setSeconds(Math.floor((Date.now() - t0) / 1000));
      later(tick, 250);
    };
    tick();
    let at = 0;
    SAID.forEach((w, k) => {
      const hard = !!w.m;
      later(() => {
        setWords((ws) => [...ws, { k, text: hard ? `${w.i}…` : w.t, final: false, m: w.m }]);
        setLevel(1);
      }, at);
      at += hard ? 620 : 210 + (k % 3) * 40;
      later(() => {
        setWords((ws) => ws.map((x) => (x.k === k ? settle(w, k) : x)));
        if (w.m) setHits((h) => (h.includes(w.m as number) ? h : [...h, w.m as number]));
        setLevel(0.25);
      }, at);
      at += hard ? 260 : 90;
    });
    later(() => {
      stop();
      setStatus("done");
      setLevel(0);
    }, at + 60);
  }, []);

  useEffect(() => stop, []);

  const fixes = words.filter((w) => w.bad).length;
  return { voiceprint, setVoiceprint, words, status, seconds, hits, level, play, fixes };
}

export default function DictationStory({ onBack, onHome, onOffset }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const d = useDictation();
  const noteRef = useRef<HTMLDivElement>(null);
  const [, force] = useState(0);
  const on = (m?: number) => m !== undefined && active === m;
  const bind = (m?: number) =>
    m === undefined ? {} : { onMouseEnter: () => setActive(m), onMouseLeave: () => setActive(null) };

  // start on its own once the note is on screen
  useEffect(() => {
    const el = noteRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (e) => {
        if (e[0].isIntersecting) {
          io.disconnect();
          window.setTimeout(() => d.play(true), 500);
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [d.play]);

  // the wave moves while words are arriving
  useEffect(() => {
    if (d.status !== "live") return;
    const t = window.setInterval(() => force((n) => n + 1), 110);
    return () => window.clearInterval(t);
  }, [d.status]);

  const flip = () => {
    const next = !d.voiceprint;
    d.setVoiceprint(next);
    d.play(next);
  };

  const live = d.status === "live";
  const stateText = live ? (d.voiceprint ? "Listening, Voiceprint on" : "Listening") : d.status === "done" ? "Done. Press to dictate again" : "Press to dictate";

  return (
    <div className="min-h-screen flow-root bg-[#FFFFFF] text-[#565250] antialiased" data-testid="dictation-story">
      <MethodologyHeader activeLabel="Dictation" railLabel="Dictation" onBack={onBack} onHome={onHome} />

      <div className="max-w-[1120px] mx-auto px-5 sm:px-8 lg:px-14 pb-20 sm:pb-24">
        <CaseHero
          eyebrow="The spoken note"
          title={<>Some notes have no one <span className="text-[#EA2C00] whitespace-nowrap">to talk to</span>.</>}
          lede="A procedure to write up, a result to read, an addendum at the end of the day. For those, the clinician speaks the note, and every misheard word is one more thing to fix before signing."
        />

        <div className="mt-12 border border-[#E8E2DA] rounded-[28px] overflow-hidden" data-testid="dictation-proof">
          <div className="px-5 sm:px-10 py-[22px] flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E8E2DA]">
            <span className={LABEL}>One procedure note, dictated</span>
            <span className={`text-[13.5px] ${BODY}`}><b className={`font-bold ${INK}`}>Cardiology clinic</b> · 2:00 pm</span>
          </div>

          <div className="bg-[#F6F1EA] p-4 sm:p-8 lg:px-10">
            <div className="bg-white border border-[#DED6CB] rounded-[16px] overflow-hidden shadow-[0_24px_48px_-28px_rgba(26,26,26,0.28)]">
              <div className="flex justify-between px-[18px] py-[9px] bg-[#1A1A1A] text-[#D9D2C9] text-[12px]">
                <span>Clinic Schedule <span className="text-[#8A827C] mx-1">›</span> Procedure Room 2</span>
                <span className="hidden sm:inline">Dr. Patel · Cardiology</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-7 gap-y-3 px-[18px] py-3.5 border-b border-[#E8E2DA] bg-[#FDFCFA]">
                <div className="flex items-center gap-3 mr-auto">
                  <span className="w-9 h-9 rounded-full bg-[#F6F1EA] text-[#443A32] font-extrabold text-[14px] flex items-center justify-center flex-none">H</span>
                  <div>
                    <div className={`text-[16px] font-bold ${INK}`}>Harold M.</div>
                    <div className={`text-[12.5px] ${BODY}`}>Male · 71 yr · 88 kg</div>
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
                {["Summary", "Notes", "Results", "Orders"].map((t) => (
                  <span key={t} className={`py-[11px] border-b-2 whitespace-nowrap ${t === "Notes" ? `${INK} border-[#1A1A1A]` : "border-transparent"}`}>{t}</span>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)]">
                <div className="hidden lg:block border-r border-[#E8E2DA] bg-[#FDFCFA] px-4 py-5">
                  <div className={`${LABEL} mb-2.5`}>Procedure note</div>
                  {["Indication", "Procedure", "Findings"].map((t) => (
                    <div key={t} className={`flex justify-between text-[13.5px] ${BODY} px-2.5 -mx-2.5 py-2`}>
                      {t}<span className="text-[#9A8F84] font-bold" aria-hidden="true">✓</span>
                    </div>
                  ))}
                  <div className={`flex justify-between items-center text-[13.5px] font-bold ${INK} bg-white border border-[#E8E2DA] rounded-[8px] px-2.5 -mx-2.5 py-2`}>
                    Plan<span className="w-2 h-2 rounded-full bg-[#EA2C00]" aria-hidden="true" />
                  </div>
                </div>

                <div className="px-4 sm:px-[26px] pt-[22px] pb-6">
                  <div className={`font-abridge text-[24px] ${INK}`}>Procedure note</div>
                  <div className="text-[12.5px] text-[#8A827C] mt-1">Electrical cardioversion · Dr. Patel · in progress</div>
                  {FILLED.map(([k, v]) => (
                    <div key={k} className="mt-[18px]">
                      <div className={SEC}>{k}</div>
                      <p className={`text-[15px] leading-[1.65] ${BODY}`}>{v}</p>
                    </div>
                  ))}

                  <div ref={noteRef} className="mt-[18px] border border-[#F3C2B3] rounded-[12px] px-3.5 py-3 bg-[#FFFCFA]" data-testid="dictation-plan">
                    <div className="flex justify-between gap-3 mb-1.5">
                      <span className="text-[10.5px] font-extrabold tracking-[0.1em] uppercase text-[#EA2C00]">Plan</span>
                      {d.status === "done" && (
                        <span className={`text-[12px] font-bold ${d.fixes ? "text-[#D9381E]" : INK}`} data-testid="dictation-fixes">
                          {d.fixes ? `${d.fixes} ${d.fixes > 1 ? "words" : "word"} to fix before signing` : "Nothing to fix before signing"}
                        </span>
                      )}
                    </div>
                    <p className={`text-[15px] leading-[1.65] ${INK} min-h-[52px]`} aria-live="polite">
                      {d.words.length === 0 && <span className="text-[#8A827C]">The Plan is empty. Press the mic to dictate it.</span>}
                      {d.words.map((w, i) => {
                        const glue = w.text === "." ? "" : i > 0 ? " " : "";
                        const cls = !w.final
                          ? "text-[#B8AC9C]"
                          : w.bad
                            ? "text-[#7A5E50] underline decoration-wavy decoration-[#D9381E] underline-offset-4"
                            : w.m
                              ? `font-bold border-b-2 border-[#EA2C00] transition-colors ${on(w.m) ? "bg-[#FDE7DF]" : ""}`
                              : "";
                        return (
                          <span key={w.k}>
                            {glue}
                            <span {...(w.final && w.m && !w.bad ? bind(w.m) : {})} className={`transition-colors duration-300 ${cls}`}>
                              {w.text}
                              {w.final && w.m && !w.bad && <sup className="text-[10px] font-extrabold text-[#EA2C00] ml-px">{w.m}</sup>}
                            </span>
                          </span>
                        );
                      })}
                      {d.status !== "idle" && (
                        <span className="inline-block w-[2px] h-[18px] bg-[#EA2C00] align-[-3px] ml-0.5 animate-pulse" aria-hidden="true" />
                      )}
                    </p>
                  </div>

                  {/* the dictation bar */}
                  <div className="mt-5 flex flex-wrap items-center gap-x-3.5 gap-y-2 bg-[#1A1A1A] text-white rounded-[14px] px-3.5 py-2.5 text-[13px] shadow-[0_16px_32px_-16px_rgba(0,0,0,0.45)]">
                    <button
                      type="button"
                      onClick={() => d.play(d.voiceprint)}
                      className="relative w-[38px] h-[38px] rounded-full bg-[#EA2C00] flex items-center justify-center flex-none"
                      aria-label="Dictate"
                      data-testid="dictation-mic"
                    >
                      {live && <span className="absolute -inset-[5px] rounded-full border-2 border-[#EA2C00] animate-ping opacity-60" aria-hidden="true" />}
                      <span className={`w-[10px] h-[10px] bg-white ${live ? "rounded-[2px]" : "rounded-full"}`} />
                    </button>
                    <span className="flex items-center gap-[3px] h-[24px]" aria-hidden="true">
                      {Array.from({ length: BARS }, (_, i) => (
                        <i
                          key={i}
                          className="block w-[3px] rounded-[2px] bg-[#F3C2B3] transition-[height] duration-100"
                          style={{ height: live ? 4 + Math.random() * 20 * (d.level || 0.25) : 4 }}
                        />
                      ))}
                    </span>
                    <span className="font-semibold min-w-[150px]">{stateText}</span>
                    <span className="text-[#8A827C] tabular-nums">0:{String(d.seconds).padStart(2, "0")}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={d.voiceprint}
                      onClick={flip}
                      className="ml-auto flex items-center gap-2.5"
                      data-testid="dictation-voiceprint"
                    >
                      <span className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#F3C2B3]">Voiceprint</span>
                      <span className={`relative w-[34px] h-5 rounded-[10px] transition-colors ${d.voiceprint ? "bg-[#EA2C00]" : "bg-[#4A4440]"}`}>
                        <span className={`absolute top-[3px] left-[3px] w-[14px] h-[14px] rounded-full bg-white transition-transform ${d.voiceprint ? "translate-x-[14px]" : ""}`} />
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* generic against Voiceprint, one row per number */}
          <div className="px-5 sm:px-10 pt-[30px] pb-[34px]">
            <div className="hidden md:grid grid-cols-[28px_150px_1fr_1fr] gap-6 px-3 pb-2.5">
              <span /><span />
              <span className={LABEL}>Generic speech to text</span>
              <span className="text-[11px] font-extrabold tracking-[0.1em] uppercase text-[#EA2C00]">Abridge, with Voiceprint</span>
            </div>
            {LEDGER.map((r) => (
              <div
                key={r.m}
                {...bind(r.m)}
                className={`grid grid-cols-[28px_minmax(0,1fr)] md:grid-cols-[28px_150px_minmax(0,1fr)_minmax(0,1fr)] gap-x-6 gap-y-1.5 items-baseline px-3 -mx-3 py-4 border-t border-[#E8E2DA] transition-colors ${on(r.m) || d.hits.includes(r.m) ? "bg-[#FFF8F5]" : ""}`}
                data-testid={`dictation-gap-${r.m}`}
              >
                <span className="translate-y-1"><Num n={r.m} /></span>
                <span className={`text-[15px] font-bold ${INK}`}>{r.what}</span>
                <span className={`col-start-2 md:col-start-auto text-[15px] ${BODY} transition-opacity ${d.voiceprint ? "opacity-50" : ""}`}>
                  <b className="md:hidden font-bold text-[#443A32]">Generic: </b>
                  <s className="decoration-[#C9A38F]">{r.generic}</s>
                </span>
                <span className={`col-start-2 md:col-start-auto text-[15px] font-bold ${INK} transition-opacity ${d.voiceprint ? "" : "opacity-40"}`}>{r.heard}</span>
              </div>
            ))}
          </div>

          <div className="px-5 sm:px-10 py-[22px] border-t border-[#E8E2DA]">
            <p className={`text-[15px] ${BODY}`}>
              <b className={`font-bold ${INK}`}>Recorded once.</b> A Voiceprint tunes recognition to the clinician's accent, cadence and
              the terms they reach for most, across both dictation and ambient.
            </p>
          </div>
        </div>

        <SoWhat title="Why the voice matters" rows={ROWS} testPrefix="dictation" active={active} setActive={setActive} />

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

