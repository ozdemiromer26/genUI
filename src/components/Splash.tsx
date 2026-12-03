"use client";

// The splash of an app: from the first paint until the app is on screen. The
// app shows it while it checks the account, loads its code and starts its
// engine, and passes each stage in: its words (`label`) and its share of the
// bar (`range`). Inside a stage the bar creeps towards the stage's end, fast
// at first and slower as it gets near, so it never stands still; a new stage
// makes it jump; `done` fills it and fades the splash out. A long wait or a
// lost connection is said in words with a way out; a failure replaces the bar
// with the reason, its technical detail (small, for a support request) and
// "try again". Every text comes from the app.
//
// The first render depends on the props only, so the same markup can be in
// the page's HTML (server rendering, or written into index.html) and the
// splash is there from the first paint.

import { useEffect, useRef, useState, type ReactNode } from "react";

export interface SplashError {
  /** What went wrong, in the app's words. */
  text: string;
  /** The technical reason (an error message), shown small. */
  detail?: string;
  retryLabel: string;
  onRetry: () => void;
}

export interface SplashProps {
  /** The app's name: the splash's accessible name. */
  name: string;
  /** The app's mark for the light and the dark theme (image addresses). */
  mark: { light: string; dark: string };
  /** The current stage, in words ("Hesap doğrulanıyor"). */
  label: string;
  /** Where the bar starts in this stage and how far it may creep (percent, 0–100). */
  range: readonly [number, number];
  /** The app is on screen: the bar fills, the splash fades out and then renders nothing. */
  done?: boolean;
  /** The app cannot start. */
  error?: SplashError | null;
  /** Said after `slowAfter` ms without `done`, with a reload button. */
  slow: { text: string; reloadLabel: string };
  /** Said while the browser is offline. */
  offline: string;
  /** Milliseconds before the wait counts as long (12 s). */
  slowAfter?: number;
  /** Under everything, small: "genarch.io · 0.2.0". */
  foot?: ReactNode;
  /** Called once the splash has faded out. */
  onGone?: () => void;
}

/** How quickly the bar closes on the stage's end (ms; about two thirds of the way in this time). */
const CREEP_MS = 1800;
const FADE_DELAY_MS = 180;
const GONE_MS = 500;

export function Splash(p: SplashProps) {
  const [from, to] = p.range;
  const [shown, setShown] = useState(from);
  const [slow, setSlow] = useState(false);
  // online for the page's HTML; the real state is read once in the browser
  const [offline, setOffline] = useState(false);
  const [gone, setGone] = useState(false);
  const ceiling = useRef(to);
  const halted = !!p.done || !!p.error;

  // a new stage: the bar jumps to its start and may creep to its end (never back)
  useEffect(() => {
    ceiling.current = Math.max(ceiling.current, to);
    setShown((v) => Math.max(v, from));
  }, [from, to]);

  useEffect(() => {
    if (halted) return;
    let raf = 0;
    let last = 0;
    const step = (now: number) => {
      const dt = last ? Math.min(now - last, 100) : 16;
      last = now;
      setShown((v) => v + (ceiling.current - v) * (1 - Math.exp(-dt / CREEP_MS)));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [halted]);

  // done: the bar fills, then the splash fades out and leaves
  const onGone = useRef(p.onGone);
  useEffect(() => {
    onGone.current = p.onGone;
  });
  useEffect(() => {
    if (!p.done) return;
    setShown(100);
    const tm = setTimeout(() => {
      setGone(true);
      onGone.current?.();
    }, GONE_MS);
    return () => clearTimeout(tm);
  }, [p.done]);

  // a long wait, and the connection
  const slowAfter = p.slowAfter ?? 12_000;
  useEffect(() => {
    const tm = setTimeout(() => setSlow(true), slowAfter);
    const read = () => setOffline(!navigator.onLine);
    read();
    window.addEventListener("online", read);
    window.addEventListener("offline", read);
    return () => {
      clearTimeout(tm);
      window.removeEventListener("online", read);
      window.removeEventListener("offline", read);
    };
  }, [slowAfter]);

  if (gone) return null;
  const label = p.error ? "" : p.label;
  return (
    <div
      className={"gs-splash" + (p.done ? " out" : "")}
      style={p.done ? { transitionDelay: `${FADE_DELAY_MS}ms` } : undefined}
      role="progressbar"
      aria-label={p.name}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(shown)}
      aria-valuetext={label || undefined}
      aria-busy={!halted}
    >
      <div className="gs-splash-c">
        <span className="gs-splash-mark">
          <img className="gs-logo-light" src={p.mark.light} alt="" />
          <img className="gs-logo-dark" src={p.mark.dark} alt="" />
        </span>
        {p.error ? null : (
          <span className="gs-splash-track">
            <span className="gs-splash-fill" style={{ transform: `scaleX(${shown / 100})` }} />
          </span>
        )}
        <p className="gs-splash-stage" aria-live="polite">
          {label}
        </p>
        {p.error ? (
          <div className="gs-splash-note" role="alert">
            <p>{p.error.text}</p>
            {p.error.detail ? (
              <code className="gs-splash-detail" title={p.error.detail}>
                {p.error.detail}
              </code>
            ) : null}
            <button type="button" className="gs-btn primary" onClick={p.error.onRetry}>
              {p.error.retryLabel}
            </button>
          </div>
        ) : offline ? (
          <div className="gs-splash-note" role="alert">
            <p>{p.offline}</p>
          </div>
        ) : slow && !p.done ? (
          <div className="gs-splash-note" role="alert">
            <p>{p.slow.text}</p>
            <button type="button" className="gs-btn" onClick={() => location.reload()}>
              {p.slow.reloadLabel}
            </button>
          </div>
        ) : null}
      </div>
      {p.foot ? <div className="gs-splash-foot">{p.foot}</div> : null}
    </div>
  );
}
