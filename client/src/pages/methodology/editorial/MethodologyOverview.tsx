import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { METHODOLOGY_SETTINGS } from "@/lib/methodologyContent";
import { MethodologyHeader, type MethodologyNavKey } from "./MethodologyHeader";
import { BODY, INK, LABEL, CaseHero, SoWhat, WhyOnly, type SoWhatRow } from "./caseKit";
import { CardFoot, ChartCard, ChartWindow, Ledger, PaneHead, PlayBar, lit, useAutoplay, useHover, useTimeline, type LedgerRow } from "./chartKit";

interface Props {
  onBack: () => void;
  onHome: () => void;
  onNavigate?: (key: MethodologyNavKey) => void;
}

/**
 * The Case · Ambient Documentation, which is also "The Methodology" overview
 * every setting chapter builds on.
 *
 * One diabetes follow-up, played in a chart window: the conversation runs on
 * the left and the note drafts itself on the right as things are said. Three
 * numbered lines are the things a note typed from memory would have missed;
 * hovering one lights the moment in the conversation it came from. The
 * ledger underneath sets the typed note against the drafted one.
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

const TALK: { who: "Clinician" | "Patient"; text: string; m?: number }[] = [
  { who: "Clinician", text: "How have things been since last time?" },
  { who: "Patient", text: "Mostly okay. My feet have been tingling, mostly at night, since around the holidays.", m: 1 },
  { who: "Clinician", text: "Your A1c came back at 8.1, up from 7.4. I'd like to add a GLP-1." },
  { who: "Patient", text: "If insurance covers it I'll try it. I just can't take on another big bill right now.", m: 2 },
  { who: "Clinician", text: "You mentioned feeling down. Can we go through a few questions together?" },
  { who: "Patient", text: "Since my husband got sick I just haven't felt like myself.", m: 3 },
  { who: "Clinician", text: "I'd like you to talk with someone on our behavioral health team, and we'll check your feet today." },
];

/** Each drafted line appears once the conversation reaches line `at`. */
const NOTE: { section: "HPI" | "Plan"; text: string; at: number; m?: number }[] = [
  { section: "HPI", text: "Numbness in both feet, worse at night, since the holidays.", at: 1, m: 1 },
  { section: "Plan", text: "A1c 8.1, up from 7.4.", at: 2 },
  { section: "Plan", text: "Adding a GLP-1 once prior auth clears; cost is a concern.", at: 3, m: 2 },
  { section: "Plan", text: "PHQ-9 of 12, referred to behavioral health.", at: 5, m: 3 },
  { section: "Plan", text: "Monofilament foot exam today.", at: 6 },
];

const LEDGER: LedgerRow[] = [
  { m: 1, what: "Foot numbness", before: "Not in the note", after: "In the HPI, linked to what she said" },
  { m: 2, what: "Why the GLP-1 waits", before: "“Cont metformin.”", after: "Prior auth and cost, in the Plan" },
  { m: 3, what: "Depression screen", before: "Not in the note", after: "PHQ-9 of 12 and the referral" },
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
  const { active, setActive, on, bind } = useHover();
  const t = useTimeline();
  const [heard, setHeard] = useState(0);
  const [drafted, setDrafted] = useState(0);
  const playRef = useRef<HTMLDivElement>(null);

  const play = () =>
    t.run(
      TALK.flatMap((_, i) => [
        [i ? 1300 : 200, () => setHeard(i + 1)],
        [700, () => setDrafted(i + 1)],
      ] as [number, () => void][]),
      () => {
        setHeard(0);
        setDrafted(0);
      },
    );
  useAutoplay(playRef, play);

  const hits = TALK.slice(0, drafted).flatMap((l) => (l.m ? [l.m] : []));
  const live = t.status === "live";
  const noteStatus = t.status === "done" ? "Draft ready for review" : live ? (drafted ? "Drafting" : "Listening") : "Waiting for the visit";

  return (
    <div className="min-h-screen flow-root bg-[#FFFFFF] text-[#565250] antialiased" data-testid="ambient-story">
      <MethodologyHeader active="overview" activeLabel="The Methodology" onBack={onBack} onHome={onHome} onNavigate={onNavigate} />

      <div className="max-w-[1120px] mx-auto px-5 sm:px-8 lg:px-14 pb-20 sm:pb-24">
        <CaseHero
          eyebrow="The record"
          title={<>The note is written from <span className="text-[#EA2C00]">memory</span>.</>}
          lede="The note gets typed after the visit, in whatever time is left. Most of what happened never makes it in."
        />

        <ChartCard
          label="One diabetes follow-up, recorded as it happens"
          meta={<><b className={`font-bold ${INK}`}>Primary care</b> · 9:00 am</>}
          testId="ambient-proof"
          window={
            <ChartWindow
              crumb={["Clinic Schedule", "Exam Room 3"]}
              user="Dr. Alvarez · Primary care"
              initial="M"
              name="Maria L."
              sub="Female · 58 yr · Type 2 diabetes"
              fields={[["MRN", "00561204"], ["Allergies", "NKDA"], ["Visit", "Follow-up"]]}
              tabs={["Summary", "Notes", "Results", "Orders"]}
              tabOn="Notes"
            >
              <div ref={playRef} className="grid grid-cols-1 lg:grid-cols-2">
                <div className="bg-[#FDFCFA] px-5 sm:px-[22px] pt-5 pb-[22px] lg:min-h-[420px]">
                  <PaneHead label="The conversation" status="Exam room 3" />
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
                <div className="border-t lg:border-t-0 lg:border-l border-[#E8E2DA] px-5 sm:px-[22px] pt-5 pb-[22px]" data-testid="ambient-note">
                  <PaneHead label="The note, drafting" status={noteStatus} abridge ok={t.status === "done"} />
                  {(["HPI", "Plan"] as const).map((sec) => (
                    <div key={sec} className="mt-3.5 first:mt-0">
                      <div className="text-[10.5px] font-extrabold tracking-[0.1em] uppercase text-[#443A32] mb-1.5">{sec}</div>
                      {sec === "HPI" && <div className={`text-[14.5px] leading-[1.6] ${BODY} py-0.5`}>Type 2 diabetes follow-up.</div>}
                      {NOTE.filter((n) => n.section === sec).map((n) => (
                        <div
                          key={n.text}
                          {...bind(n.m)}
                          className={`text-[14.5px] leading-[1.6] ${INK} px-1.5 -mx-1.5 py-0.5 rounded-[6px] transition-all duration-500 ${n.at < drafted ? "opacity-100" : "opacity-0"} ${lit(on(n.m))}`}
                          data-testid={n.m ? `ambient-line-${n.m}` : undefined}
                        >
                          {n.m ? (
                            <>
                              <span className="font-bold border-b-2 border-[#EA2C00]">{n.text}</span>
                              <sup className="text-[10px] font-extrabold text-[#EA2C00] ml-0.5">{n.m}</sup>
                            </>
                          ) : (
                            n.text
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <PlayBar
                live={live}
                text={live ? "Recording the visit" : t.status === "done" ? "Visit ended. Press to play again" : "Press to play the visit"}
                seconds={t.seconds}
                onPlay={play}
                cta="Play the visit"
                testId="ambient-play"
              />
            </ChartWindow>
          }
        >
          <Ledger heads={["Typed from memory, 9:40 pm", "Drafted from the conversation"]} rows={LEDGER} on={on} bind={bind} hits={hits} testPrefix="ambient" />
          <CardFoot lead="Every line links back.">
            Each part of the draft is tied to the moment in the conversation it came from, so the clinician can check it before signing.
          </CardFoot>
        </ChartCard>

        <SoWhat title="What the missing lines cost" rows={ROWS} testPrefix="ambient" active={active} setActive={setActive} />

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
