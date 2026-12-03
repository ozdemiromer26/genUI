// Splash as the page's HTML has it (the first render depends on the props only).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Splash } from "../dist/index.js";

const base = {
  name: "genarch",
  mark: { light: "/m-light.svg", dark: "/m-dark.svg" },
  label: "Hesap doğrulanıyor",
  range: [4, 38],
  slow: { text: "Beklenenden uzun sürüyor.", reloadLabel: "Sayfayı yenile" },
  offline: "İnternet bağlantısı yok.",
};

describe("Splash", () => {
  it("is a progress bar at the stage's start, with the stage in words", () => {
    const html = renderToStaticMarkup(createElement(Splash, { ...base, foot: "genarch.io · 0.2.0" }));
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-label="genarch"');
    expect(html).toContain('aria-valuenow="4"');
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("scaleX(0.04)");
    expect(html).toContain(">Hesap doğrulanıyor</p>");
    expect(html).toContain('src="/m-light.svg"');
    expect(html).toContain('class="gs-splash-foot">genarch.io · 0.2.0</div>');
    // neither a note nor a button while all is well
    expect(html).not.toContain("gs-splash-note");
    expect(html).not.toContain("<button");
  });

  it("replaces the bar with the reason, its detail and a retry button on a failure", () => {
    const error = { text: "Hesabın denetlenemedi.", detail: "Failed to fetch", retryLabel: "Yeniden dene", onRetry: () => {} };
    const html = renderToStaticMarkup(createElement(Splash, { ...base, error }));
    expect(html).not.toContain("gs-splash-track");
    expect(html).toContain('role="alert"');
    expect(html).toContain("<p>Hesabın denetlenemedi.</p>");
    expect(html).toContain('class="gs-splash-detail" title="Failed to fetch">Failed to fetch</code>');
    expect(html).toContain(">Yeniden dene</button>");
    expect(html).toContain('aria-busy="false"');
  });

  it("starts fading out when done", () => {
    const html = renderToStaticMarkup(createElement(Splash, { ...base, done: true }));
    expect(html).toContain('class="gs-splash out"');
  });
});
