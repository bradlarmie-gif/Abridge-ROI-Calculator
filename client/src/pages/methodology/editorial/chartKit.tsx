import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { BODY, INK, LABEL, Num } from "./caseKit";

/**
 * The playable chart window the Case stories share: a mock, on-brand EHR
 * screen (dark top bar, patient banner, underline tabs, no vendor names) with
 * the Abridge product shown working inside it, and a numbered ledger
 * underneath that sets today against Abridge.
 *
 * Hover linking works like caseKit: the story owns `active`, and anything
 * tagged with the same number lights together.
 */

export function useHover() {
  const [active, setActive] = useState<number | null>(null);
  const on = (m?: number | null) => m != null && active === m;
  const bind = (m?: number | null) =>
    m == null ? {} : { onMouseEnter: () => setActive(m), onMouseLeave: () => setActive(null) };
  return { active, setActive, on, bind };
}

export const lit = (onNow: boolean) => `transition-colors ${onNow ? "bg-[#FDE7DF]" : ""}`;

/**
 * Runs a list of [wait ms, step] pairs, with a clock. Restarting cancels the
 * previous run. Under reduced motion every step runs at once.
 */
export function useTimeline() {
  const [status, setStatus] = useState<"idle" | "live" | "done">("idle");
  const [seconds, setSeconds] = useState(0);
  const timers = useRef<number[]>([]);
  const stop = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => stop, []);

  const run = useCallback((steps: [number, () => void][], reset: () => void, done?: () => void) => {
    stop();
    reset();
    setSeconds(0);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      steps.forEach(([, fn]) => fn());
      done?.();
      setStatus("done");
      return;
    }
    setStatus("live");
    const t0 = Date.now();
    const tick = () => {
      setSeconds(Math.floor((Date.now() - t0) / 1000));
      timers.current.push(window.setTimeout(tick, 250));
    };
    tick();
    let at = 0;
    steps.forEach(([wait, fn]) => {
      at += wait;
      timers.current.push(window.setTimeout(fn, at));
    });
    timers.current.push(
      window.setTimeout(() => {
        stop();
        done?.();
        setStatus("done");
      }, at + 400),
    );
  }, []);

  return { status, seconds, run };
}

/** Calls `fn` once, the first time `ref` is half on screen. */
export function useAutoplay(ref: RefObject<HTMLElement>, fn: () => void) {
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (e) => {
        if (e[0].isIntersecting) {
          io.disconnect();
          window.setTimeout(() => fnRef.current(), 500);
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}

/** The outer card: a label band, the tan stage holding the window, then whatever follows. */
export function ChartCard({ label, meta, window: win, children, testId }: { label: string; meta: ReactNode; window: ReactNode; children: ReactNode; testId?: string }) {
  return (
    <div className="mt-12 border border-[#E8E2DA] rounded-[28px] overflow-hidden" data-testid={testId}>
      <div className="px-5 sm:px-10 py-[22px] flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E8E2DA]">
        <span className={LABEL}>{label}</span>
        <span className={`text-[13.5px] ${BODY}`}>{meta}</span>
      </div>
      <div className="bg-[#F6F1EA] p-4 sm:p-8 lg:px-10">{win}</div>
      {children}
    </div>
  );
}

export function ChartWindow({
  crumb, user, initial, name, sub, fields, tabs, tabOn, children,
}: {
  crumb: [string, string];
  user: string;
  initial: string;
  name: string;
  sub: ReactNode;
  fields: [string, string][];
  tabs: string[];
  tabOn: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-white border border-[#DED6CB] rounded-[16px] overflow-hidden shadow-[0_24px_48px_-28px_rgba(26,26,26,0.28)]">
      <div className="flex justify-between px-[18px] py-[9px] bg-[#1A1A1A] text-[#D9D2C9] text-[12px]">
        <span>{crumb[0]} <span className="text-[#8A827C] mx-1">›</span> {crumb[1]}</span>
        <span className="hidden sm:inline">{user}</span>
      </div>
      <div className="flex flex-wrap items-center gap-x-7 gap-y-3 px-[18px] py-3.5 border-b border-[#E8E2DA] bg-[#FDFCFA]">
        <div className="flex items-center gap-3 mr-auto min-w-0">
          <span className="w-9 h-9 rounded-full bg-[#F6F1EA] text-[#443A32] font-extrabold text-[14px] flex items-center justify-center flex-none">{initial}</span>
          <div className="min-w-0">
            <div className={`text-[16px] font-bold ${INK}`}>{name}</div>
            <div className={`text-[12.5px] ${BODY}`}>{sub}</div>
          </div>
        </div>
        {fields.map(([k, v]) => (
          <div key={k} className="hidden md:flex flex-col text-[12.5px]">
            <span className="text-[10px] font-extrabold tracking-[0.08em] uppercase text-[#8A827C]">{k}</span>
            <b className={`font-bold ${INK} mt-0.5`}>{v}</b>
          </div>
        ))}
      </div>
      <div className={`flex gap-4 sm:gap-[26px] px-[18px] border-b border-[#E8E2DA] text-[13px] font-semibold ${BODY} overflow-x-auto`}>
        {tabs.map((t) => (
          <span key={t} className={`py-[11px] border-b-2 whitespace-nowrap ${t === tabOn ? `${INK} border-[#1A1A1A]` : "border-transparent"}`}>{t}</span>
        ))}
      </div>
      {children}
    </div>
  );
}

export function PaneHead({ label, status, abridge = false, ok = false }: { label: string; status?: ReactNode; abridge?: boolean; ok?: boolean }) {
  return (
    <div className="flex justify-between items-baseline gap-3 mb-3.5">
      <span className={abridge ? "text-[11px] font-extrabold tracking-[0.1em] uppercase text-[#EA2C00]" : LABEL}>{label}</span>
      {status != null && <span className={`text-[12px] font-bold ${ok ? INK : BODY}`}>{status}</span>}
    </div>
  );
}

/** The dark recording bar along the bottom of the window. */
export function PlayBar({ live, text, seconds, onPlay, cta, testId }: { live: boolean; text: string; seconds: number; onPlay: () => void; cta: string; testId?: string }) {
  const [, force] = useState(0);
  useEffect(() => {
    if (!live) return;
    const t = window.setInterval(() => force((n) => n + 1), 110);
    return () => window.clearInterval(t);
  }, [live]);
  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 bg-[#1A1A1A] text-white px-4 py-2.5 text-[13px]">
      <button type="button" onClick={onPlay} className="relative w-[38px] h-[38px] rounded-full bg-[#EA2C00] flex items-center justify-center flex-none" aria-label={cta}>
        {live && <span className="absolute -inset-[5px] rounded-full border-2 border-[#EA2C00] animate-ping opacity-60" aria-hidden="true" />}
        <span className={`w-[10px] h-[10px] bg-white ${live ? "rounded-[2px]" : "rounded-full"}`} />
      </button>
      <span className="flex items-center gap-[3px] h-[24px]" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <i key={i} className="block w-[3px] rounded-[2px] bg-[#F3C2B3] transition-[height] duration-100" style={{ height: live ? 4 + Math.random() * 20 : 4 }} />
        ))}
      </span>
      <span className="font-semibold">{text}</span>
      <span className="text-[#8A827C] tabular-nums">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span>
      <button type="button" onClick={onPlay} className={`ml-auto rounded-[10px] bg-white ${INK} text-[13px] font-bold px-3.5 py-[9px]`} data-testid={testId}>
        {cta}
      </button>
    </div>
  );
}

export type LedgerRow = { m: number; what: string; before: ReactNode; after: ReactNode };

/** Today against Abridge, one row per number. */
export function Ledger({ heads, rows, on, bind, hits = [], testPrefix }: {
  heads: [string, string];
  rows: LedgerRow[];
  on: (m: number) => boolean;
  bind: (m: number) => object;
  hits?: number[];
  testPrefix: string;
}) {
  return (
    <div className="px-5 sm:px-10 pt-[30px] pb-[34px]">
      <div className="hidden md:grid grid-cols-[28px_170px_1fr_1fr] gap-6 px-3 pb-2.5">
        <span /><span />
        <span className={LABEL}>{heads[0]}</span>
        <span className="text-[11px] font-extrabold tracking-[0.1em] uppercase text-[#EA2C00]">{heads[1]}</span>
      </div>
      {rows.map((r) => (
        <div
          key={r.m}
          {...bind(r.m)}
          className={`grid grid-cols-[28px_minmax(0,1fr)] md:grid-cols-[28px_170px_minmax(0,1fr)_minmax(0,1fr)] gap-x-6 gap-y-1.5 items-baseline px-3 -mx-3 py-4 border-t border-[#E8E2DA] transition-colors ${on(r.m) || hits.includes(r.m) ? "bg-[#FFF8F5]" : ""}`}
          data-testid={`${testPrefix}-gap-${r.m}`}
        >
          <span className="translate-y-1"><Num n={r.m} /></span>
          <span className={`text-[15px] font-bold ${INK}`}>{r.what}</span>
          <span className={`col-start-2 md:col-start-auto text-[15px] leading-[1.5] ${BODY}`}>
            <b className="md:hidden font-bold text-[#443A32]">{heads[0]}: </b>{r.before}
          </span>
          <span className={`col-start-2 md:col-start-auto text-[15px] leading-[1.5] font-semibold ${INK}`}>{r.after}</span>
        </div>
      ))}
    </div>
  );
}

export function CardFoot({ lead, children }: { lead: string; children: ReactNode }) {
  return (
    <div className="px-5 sm:px-10 py-[22px] border-t border-[#E8E2DA]">
      <p className={`text-[15px] ${BODY}`}><b className={`font-bold ${INK}`}>{lead}</b> {children}</p>
    </div>
  );
}
