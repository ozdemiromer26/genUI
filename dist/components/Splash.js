"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
import { useEffect, useRef, useState } from "react";
/** How quickly the bar closes on the stage's end (ms; about two thirds of the way in this time). */
const CREEP_MS = 1800;
const FADE_DELAY_MS = 180;
const GONE_MS = 500;
export function Splash(p) {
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
        if (halted)
            return;
        let raf = 0;
        let last = 0;
        const step = (now) => {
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
        if (!p.done)
            return;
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
    if (gone)
        return null;
    const label = p.error ? "" : p.label;
    return (_jsxs("div", { className: "gs-splash" + (p.done ? " out" : ""), style: p.done ? { transitionDelay: `${FADE_DELAY_MS}ms` } : undefined, role: "progressbar", "aria-label": p.name, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(shown), "aria-valuetext": label || undefined, "aria-busy": !halted, children: [_jsxs("div", { className: "gs-splash-c", children: [_jsxs("span", { className: "gs-splash-mark", children: [_jsx("img", { className: "gs-logo-light", src: p.mark.light, alt: "" }), _jsx("img", { className: "gs-logo-dark", src: p.mark.dark, alt: "" })] }), p.error ? null : (_jsx("span", { className: "gs-splash-track", children: _jsx("span", { className: "gs-splash-fill", style: { transform: `scaleX(${shown / 100})` } }) })), _jsx("p", { className: "gs-splash-stage", "aria-live": "polite", children: label }), p.error ? (_jsxs("div", { className: "gs-splash-note", role: "alert", children: [_jsx("p", { children: p.error.text }), p.error.detail ? (_jsx("code", { className: "gs-splash-detail", title: p.error.detail, children: p.error.detail })) : null, _jsx("button", { type: "button", className: "gs-btn primary", onClick: p.error.onRetry, children: p.error.retryLabel })] })) : offline ? (_jsx("div", { className: "gs-splash-note", role: "alert", children: _jsx("p", { children: p.offline }) })) : slow && !p.done ? (_jsxs("div", { className: "gs-splash-note", role: "alert", children: [_jsx("p", { children: p.slow.text }), _jsx("button", { type: "button", className: "gs-btn", onClick: () => location.reload(), children: p.slow.reloadLabel })] })) : null] }), p.foot ? _jsx("div", { className: "gs-splash-foot", children: p.foot }) : null] }));
}
