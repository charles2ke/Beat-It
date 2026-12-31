// @ts-check
const { test, expect } = require("@playwright/test");

const TRIAL = (n) => ({
  title: `Sample study ${n}`, url: `https://clinicaltrials.gov/study/NCT0000000${n}`, nctId: `NCT0000000${n}`,
  status: "Recruiting", phase: "Phase 3", updated: "2026-10-01", posted: "2026-01-10",
  ages: "18 years and older", sex: "", countries: ["France"], sites: 4, sponsor: "Sample Sponsor", tests: ["Sample drug"],
});

test("the active comparison bar reserves its measured height and stays clear of page controls", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.route("**/data/updates.json", (route) => route.fulfill({
    json: { generatedAt: "2026-10-12T06:00:00Z", byType: { lung: { trials: [TRIAL(1), TRIAL(2)] } } },
  }));
  await page.goto("/type/lung/");
  await page.getByRole("button", { name: "Compare Sample study 1", exact: true }).click();
  await page.getByRole("button", { name: "Compare Sample study 2", exact: true }).click();

  const bar = page.locator("#compare-bar");
  await expect(bar).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const toTop = page.locator("#to-top");
  await expect(toTop).toBeVisible();

  const layout = await page.evaluate(() => {
    const bar = document.querySelector("#compare-bar").getBoundingClientRect();
    const toTop = document.querySelector("#to-top").getBoundingClientRect();
    const footer = document.querySelector(".footer").getBoundingClientRect();
    return {
      barHeight: bar.height,
      barTop: bar.top,
      buttonBottom: toTop.bottom,
      footerBottom: footer.bottom,
      bodyPadding: parseFloat(getComputedStyle(document.body).paddingBottom),
      scrollPadding: parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom),
    };
  });
  const reserved = layout.barHeight + 32;
  expect(layout.bodyPadding).toBeCloseTo(reserved, 0);
  expect(layout.scrollPadding).toBeCloseTo(reserved, 0);
  expect(layout.buttonBottom).toBeLessThanOrEqual(layout.barTop);
  expect(layout.footerBottom).toBeLessThanOrEqual(layout.barTop);

  await page.setViewportSize({ width: 600, height: 700 });
  await expect.poll(async () => page.evaluate(() => parseFloat(getComputedStyle(document.body).paddingBottom)))
    .toBeCloseTo((await bar.boundingBox()).height + 32, 0);
});
