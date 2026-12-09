import { expect, test } from "@playwright/test";

// WCAG 2.2 AA 2.4.11 Focus Not Obscured: the sticky banner and header must not cover the control
// keyboard focus lands on. The banner wraps on narrow screens, so both widths are checked.
const HEADER = 'header:has([aria-label="Ask BankIntelli"])';
for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`keyboard focus is never hidden under the sticky header at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    // The header's height is measured once React owns the page.
    await expect
      .poll(
        () =>
          page
            .locator(HEADER)
            .evaluate((h) => Object.keys(h).some((k) => k.startsWith("__reactProps"))),
        { timeout: 30_000 },
      )
      .toBe(true);

    const parked = await page.evaluate((header) => {
      const visible = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
      };
      const tabbable = [
        ...document.querySelectorAll<HTMLElement>(
          'main a[href], main button:not([disabled]), main [tabindex="0"]',
        ),
      ].filter(visible);
      const maxScroll = document.documentElement.scrollHeight - innerHeight;
      const deep = tabbable.findIndex((el) => {
        const y = el.getBoundingClientRect().top + scrollY;
        return y > innerHeight && y < maxScroll;
      });
      const target = tabbable[deep];
      const next = tabbable[deep + 1];
      if (deep < 0 || !target || !next) throw new Error("page too short to scroll");
      const bottom = document.querySelector(header)!.getBoundingClientRect().bottom;
      target.setAttribute("data-parked", "");
      next.focus({ preventScroll: true });
      // Park the previous control under the header, then Shift+Tab onto it.
      scrollTo(0, target.getBoundingClientRect().top + scrollY - bottom / 2);
      return { bottom, parkedTop: target.getBoundingClientRect().top };
    }, HEADER);
    expect(parked.parkedTop, "the control was not parked under the header").toBeLessThan(
      parked.bottom,
    );
    const headerBottom = parked.bottom;

    await page.keyboard.press("Shift+Tab");
    await expect(page.locator("[data-parked]")).toBeFocused();
    const top = await page.evaluate(() => document.activeElement!.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(headerBottom - 1);
  });
}
