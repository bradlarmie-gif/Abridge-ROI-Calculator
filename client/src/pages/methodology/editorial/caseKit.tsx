import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

/**
 * Shared beats for every story in The Case, so the five read as one argument:
 *
 *   the point (eyebrow, headline, lede)
 *   → the proof (two real records; numbered gaps on one side, the numbered
 *     spots that close them on the other)
 *   → so what (one row per number)
 *   → why only Abridge (a dependency, never a competitor comparison)
 *   → guardrails → see what it's worth.
 *
 * Hovering any number lights its gap, its fix and its row together. Each story
 * owns `active` (useState<number | null>) and passes it down.
 */

export const INK = "text-[#1A1A1A]";
export const BODY = "text-[#565250]";
export const LABEL = "text-[11px] font-extrabold tracking-[0.1em] uppercase text-[#443A32]";

export type Active = { active: number | null; setActive: (m: number | null) => void };

export function CaseHero({ eyebrow, title, lede }: { eyebrow: string; title: ReactNode; lede: ReactNode }) {
  return (
    <div className="pt-12 sm:pt-16">
      <div className="text-[11.5px] font-extrabold tracking-[0.15em] uppercase text-[#EA2C00]">{eyebrow}</div>
      <h1 className={`font-abridge text-[36px] sm:text-[48px] lg:text-[58px] leading-[1.04] ${INK} mt-4 max-w-[900px]`}>{title}</h1>
      <p className={`mt-5 text-[16px] sm:text-[18px] leading-[1.55] ${BODY} max-w-[660px]`}>{lede}</p>
    </div>
  );
}

/** The white card that holds the two records. */
export function ProofCard({ label, caption, children, testId }: { label: string; caption: ReactNode; children: ReactNode; testId?: string }) {
  return (
    <div className="mt-12 bg-white border border-[#E8E2DA] rounded-[28px] p-5 sm:p-[30px]" data-testid={testId}>
      <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5">
        <span className={LABEL}>{label}</span>
        <span className={`text-[13px] ${BODY} hidden sm:inline`}>Hover a number to see what it changes</span>
      </div>
      {children}
      <p className={`text-center text-[14px] ${BODY} mt-[22px]`}>{caption}</p>
    </div>
  );
}

/** Two records side by side, stacking on narrow screens. */
export function RecordPair({ before, after }: { before: ReactNode; after: ReactNode }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_44px_1fr] items-stretch gap-y-3">
      {before}
      <div className="hidden lg:flex items-center justify-center text-[#B39F87] text-[20px]" aria-hidden="true">&rarr;</div>
      <div className="lg:hidden flex justify-center text-[#B39F87] text-[20px]" aria-hidden="true">&darr;</div>
      {after}
    </div>
  );
}

export function RecordHead({ title, sub, abridge = false }: { title: string; sub: string; abridge?: boolean }) {
  return (
    <>
      <div className={abridge ? "text-[11px] font-extrabold tracking-[0.1em] uppercase text-[#EA2C00]" : LABEL}>{title}</div>
      <div className={`text-[13px] ${BODY} mt-1 mb-[18px]`}>{sub}</div>
    </>
  );
}

/** A numbered marker: coral on the Abridge side, an outline on the gap side. */
export function Num({ n, quiet = false, on = false }: { n: number; quiet?: boolean; on?: boolean }) {
  if (quiet) {
    return (
      <span
        className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px] font-extrabold flex-none transition-colors bg-white border ${
          on ? "border-[#EA2C00] text-[#EA2C00]" : "border-[#CDBDA8] text-[#6E6157]"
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

/** A dashed gap on the "before" side. */
export function Gap({ m, children, active, setActive, testId }: Active & { m: number; children: ReactNode; testId?: string }) {
  const on = active === m;
  return (
    <div
      onMouseEnter={() => setActive(m)}
      onMouseLeave={() => setActive(null)}
      className={`mt-2.5 flex items-center gap-2.5 rounded-[10px] border-[1.5px] border-dashed px-3 py-[9px] text-[13px] font-semibold transition-colors ${
        on ? "border-[#EA2C00] text-[#EA2C00] bg-[#FFF8F5]" : "border-[#CDBDA8] text-[#6E6157]"
      }`}
      data-testid={testId}
    >
      <Num n={m} quiet on={on} />
      {children}
    </div>
  );
}

/** Wraps a spot on the Abridge side that closes gap `m`. */
export function Mark({ m, active, setActive, children, className = "" }: Active & { m: number; children: ReactNode; className?: string }) {
  return (
    <div
      onMouseEnter={() => setActive(m)}
      onMouseLeave={() => setActive(null)}
      className={`rounded-[8px] transition-colors ${active === m ? "bg-[#FDE7DF]" : ""} ${className}`}
      data-m={m}
    >
      {children}
    </div>
  );
}

export type SoWhatRow = { m: number | null; h: string; b: string; domain: string };

export function SoWhat({ title, rows, active, setActive, testPrefix }: Active & { title: string; rows: SoWhatRow[]; testPrefix: string }) {
  return (
    <div className="mt-16">
      <div className={LABEL}>So what</div>
      <h2 className={`font-abridge text-[28px] sm:text-[34px] ${INK} mt-2.5 mb-6`}>{title}</h2>
      <div className="border-t border-[#E8E2DA]">
        {rows.map((r) => {
          const on = r.m !== null && active === r.m;
          return (
            <div
              key={r.h}
              onMouseEnter={() => r.m !== null && setActive(r.m)}
              onMouseLeave={() => setActive(null)}
              className={`grid grid-cols-[34px_1fr] sm:grid-cols-[40px_1fr_110px] gap-x-4 gap-y-1 items-baseline py-5 border-b border-[#E8E2DA] transition-colors ${on ? "bg-[#FFF8F5]" : ""}`}
              data-testid={r.m ? `${testPrefix}-row-${r.m}` : undefined}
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
  );
}

/** Why only Abridge: a statement of what it is read from, with the path as plain text. */
export function WhyOnly({ big, body, flow, flowHere = 0 }: { big: ReactNode; body: ReactNode; flow: string[]; flowHere?: number }) {
  return (
    <div className="mt-16 grid grid-cols-1 lg:grid-cols-[1fr_1.25fr] gap-8 lg:gap-10 items-center rounded-[28px] bg-[#F6F1EA] p-7 sm:p-10">
      <div>
        <div className={LABEL}>Why only Abridge</div>
        <div className={`font-abridge text-[28px] sm:text-[34px] leading-[1.15] ${INK} mt-3`}>{big}</div>
      </div>
      <div>
        <p className={`text-[16px] leading-[1.6] ${BODY}`}>{body}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-bold">
          {flow.map((f, i) => (
            <span key={f} className="flex items-center gap-2">
              <span className={i === flowHere ? "text-[#EA2C00]" : INK}>{f}</span>
              {i < flow.length - 1 && <span className="text-[#B39F87] font-normal">&rarr;</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Guardrails({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-4 rounded-[20px] border border-[#E8E2DA] bg-white px-6 sm:px-7 py-[22px]">
      <div className={`font-abridge text-[22px] ${INK} min-w-[220px]`}>{title}</div>
      <ul className="flex-1 min-w-[260px] space-y-2">
        {items.map((g) => (
          <li key={g} className={`flex gap-2.5 text-[14px] leading-[1.5] ${BODY}`}>
            <span aria-hidden="true" className="mt-[8px] w-[5px] h-[5px] rounded-full bg-[#EA2C00] flex-none" />
            {g}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function NextUp({ text, onNumbers, testId }: { text: string; onNumbers?: () => void; testId?: string }) {
  return (
    <div className="mt-14 pt-7 border-t border-[#E8E2DA] flex flex-wrap items-center justify-between gap-5">
      <p className={`text-[16px] ${BODY}`}>{text}</p>
      {onNumbers && (
        <button
          type="button"
          onClick={onNumbers}
          className="inline-flex items-center gap-2 rounded-[12px] bg-[#EA2C00] hover:bg-[#d92800] transition-colors text-white text-[15px] font-bold px-[22px] py-3.5"
          data-testid={testId}
        >
          See what it's worth <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

/** The right-hand record writes itself in, one block at a time. */
export const reveal = (i: number) => ({
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay: 0.25 + i * 0.22, ease: "easeOut" as const },
});
