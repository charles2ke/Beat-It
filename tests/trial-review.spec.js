// @ts-check
const { test, expect } = require("@playwright/test");

const OLD_STUDY = {
  title: "Older snapshot of a study",
  url: "https://clinicaltrials.gov/study/NCT90000001",
  nctId: "NCT90000001",
  status: "Recruiting",
  phase: "Phase 2",
  updated: "2026-10-01",
  ages: "18 years and older",
  countries: ["France"],
};
const CURRENT_STUDY = {
  ...OLD_STUDY,
  title: "Current snapshot of a study",
  status: "Active, not recruiting",
  phase: "Phase 3",
  updated: "2026-10-02",
  countries: ["Germany"],
  sponsor: "Current sponsor",
};
const BREAST_STUDY = {
  title: "Breast cancer follow-up study",
  url: "https://clinicaltrials.gov/study/NCT90000002",
  nctId: "NCT90000002",
  status: "Active, not recruiting",
  phase: "Phase 3",
  updated: "2026-10-03",
  ages: "18 years and older",
  countries: ["Germany"],
};
const FRANCE_STUDY = {
  title: "Separate recruiting France study",
  url: "https://clinicaltrials.gov/study/NCT90000003",
  nctId: "NCT90000003",
  status: "Recruiting",
  phase: "Phase 2",
  updated: "2026-10-05",
  ages: "18 years and older",
  countries: ["France"],
};
const CROSS_TYPE_STUDY = {
  ...CURRENT_STUDY,
  title: "Newest snapshot listed for another cancer type",
  status: "Not yet recruiting",
  phase: "Phase 1",
  updated: "2026-10-04",
  countries: ["Italy"],
  sponsor: "Cross-type sponsor",
};
const FIXTURE = {
  generatedAt: "2026-10-12T06:00:00Z",
  newTrialsSince: "2026-09-12",
  trialTotals: {},
  sources: {},
  news: [],
  byType: {
    lung: { newTrials: [OLD_STUDY], trials: [CURRENT_STUDY] },
    breast: { ongoingTrials: [BREAST_STUDY] },
    melanoma: { trials: [FRANCE_STUDY] },
  },
};

test.beforeEach(async ({ page }) => {
  await page.route("**/data/updates.json", (route) => route.fulfill({ json: FIXTURE }));
});

test("type-page trial groups use the newest duplicate snapshot", async ({ page }) => {
  await page.goto("/");
  const finder = page.locator(".finder");
  await finder.locator('[name="type"]').selectOption("lung");
  await finder.locator('[name="country"]').selectOption("Germany");
  await finder.locator('[name="phase"]').selectOption("Phase 3");
  await finder.locator('[name="status"]').selectOption("Active, not recruiting");
  await expect(finder.locator(".filter-result")).toContainText("1 of the 3 studies saved here matches.");
  await finder.getByRole("link", { name: /matching studies on the lung cancer page/ }).click();

  await expect(page.locator("#trials-new .items li")).toHaveCount(1);
  await expect(page.locator("#trials-new .items li")).toContainText("Current snapshot of a study");
  await expect(page.locator("#trials-new .items li .trial-facts")).toContainText("Current sponsor");
  await expect(page.locator("#trials-new .items li .where")).toHaveAttribute("title", "Germany");
  await expect(page.locator("#trials .filter-result")).toContainText("1 of the 1 study saved here matches.");
});

test("type-page filters retain unavailable country, phase and status choices", async ({ page }) => {
  await page.goto("/");
  const finder = page.locator(".finder");
  await finder.locator('[name="type"]').selectOption("breast");
  await finder.locator('[name="country"]').selectOption("France");
  await finder.locator('[name="phase"]').selectOption("Phase 2");
  await finder.locator('[name="status"]').selectOption("Recruiting");
  await finder.getByRole("link", { name: /matching studies on the breast cancer page/ }).click();

  for (const [name, value] of [["country", "France"], ["phase", "Phase 2"], ["status", "Recruiting"]]) {
    const select = page.locator(`#trials .trial-filter [name="${name}"]`);
    await expect(select).toHaveValue(value);
    await expect(select.locator(`option[value="${value}"]`)).toHaveText(`${value} (0)`);
  }
  await expect(page.locator("#trials .filter-result")).toContainText("0 of the 1 study saved here match.");

  const search = new URL(await page.locator("#trials .trial-filter").getByRole("link", { name: /ClinicalTrials\.gov/ }).getAttribute("href") || "");
  expect(search.searchParams.get("country")).toBe("France");
  expect(search.searchParams.get("locStr")).toBe("France");
  expect(search.searchParams.get("aggFilters")).toBe("status:rec,phase:2,studyType:int");
});

test("type-page groups and filters use the global newest snapshot across cancer types", async ({ page }) => {
  await page.route("**/data/updates.json", (route) => route.fulfill({ json: {
    ...FIXTURE,
    byType: {
      lung: { newTrials: [OLD_STUDY] },
      breast: { ongoingTrials: [CROSS_TYPE_STUDY] },
    },
  } }));

  for (const [type, group] of [["lung", "new"], ["breast", "ongoing"]]) {
    await page.goto(`/type/${type}/`);
    const item = page.locator(`#trials-${group} .items li`);
    await expect(item).toHaveCount(1);
    await expect(item).toContainText("Newest snapshot listed for another cancer type");
    await expect(item).toContainText("Cross-type sponsor");
    await expect(item.locator(".where")).toHaveAttribute("title", "Italy");

    await page.locator('#trials .trial-filter [name="country"]').selectOption("Italy");
    await expect(page.locator("#trials .filter-result")).toContainText("1 of the 1 study saved here matches.");
  }
});

test("modified or cancelled finder clicks do not apply choices in the original tab", async ({ page }) => {
  for (const event of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }, { cancelled: true }]) {
    await page.goto("/");
    const finder = page.locator(".finder");
    await finder.locator('[name="type"]').selectOption("lung");
    await finder.locator('[name="country"]').selectOption("Germany");
    const link = finder.getByRole("link", { name: /matching studies on the lung cancer page/ });
    await link.evaluate((a, options) => {
      if (options.cancelled) a.addEventListener("click", (e) => e.preventDefault(), { capture: true, once: true });
      a.addEventListener("click", (e) => e.preventDefault(), { once: true });
      a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ...options }));
    }, event);
    await page.locator('.type-grid a[href="type/lung/"]').first().click();
    await expect(page.locator('#trials .trial-filter [name="country"]')).toHaveValue("");
    await expect(page.locator("#trials .filter-result")).toBeEmpty();
  }
});

test("empty type pages preserve finder choices for a live search", async ({ page }) => {
  await page.goto("/");
  const finder = page.locator(".finder");
  await finder.locator('[name="type"]').selectOption("prostate");
  await finder.locator('[name="country"]').selectOption("France");
  await finder.locator('[name="phase"]').selectOption("Phase 2");
  await finder.locator('[name="status"]').selectOption("Recruiting");
  await finder.locator('[name="age"]').fill("40");
  await finder.getByRole("link", { name: /matching studies on the prostate cancer page/ }).click();

  const filters = page.locator("#trials .trial-filter");
  for (const [name, value] of [["country", "France"], ["phase", "Phase 2"], ["status", "Recruiting"]]) {
    await expect(filters.locator(`[name="${name}"]`)).toHaveValue(value);
    await expect(filters.locator(`[name="${name}"] option[value="${value}"]`)).toHaveText(`${value} (0)`);
  }
  await expect(filters.locator('[name="age"]')).toHaveValue("40");
  await expect(filters.locator(".filter-result")).toHaveText("0 of the 0 studies saved here match.");
  const search = new URL(await filters.getByRole("link", { name: /ClinicalTrials\.gov/ }).getAttribute("href") || "");
  expect(search.searchParams.get("cond")).toBe("prostate cancer");
  expect(search.searchParams.get("country")).toBe("France");
  expect(search.searchParams.get("locStr")).toBe("France");
  expect(search.searchParams.get("ageRange")).toBe("40y_40y");
  expect(search.searchParams.get("aggFilters")).toBe("status:rec,phase:2,studyType:int");
  await expect(page.locator("#trials-new .empty")).toContainText("No studies saved yet.");

  await filters.getByRole("button", { name: "Clear filters" }).click();
  await expect(filters.locator(".filter-result")).toBeEmpty();
  await expect(filters.locator('[name="country"]')).toHaveValue("");
  await expect(filters.locator('[name="age"]')).toHaveValue("");
  const cleared = new URL(await filters.getByRole("link", { name: /ClinicalTrials\.gov/ }).getAttribute("href") || "");
  expect(cleared.searchParams.has("country")).toBe(false);
  expect(cleared.searchParams.has("ageRange")).toBe(false);
});
