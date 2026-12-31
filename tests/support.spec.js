// @ts-check
// Trial filters, saved items, comparison, checklist, review dates, regulators and support, on desktop and mobile.
const fs = require("fs");
const path = require("path");
const { test, expect } = require("@playwright/test");

const data = (name) => JSON.parse(fs.readFileSync(path.join(__dirname, "..", "site", "data", name), "utf8"));
const CANCERS = data("cancers.json");
const GUIDE = data("guide.json");
const EMA = data("ema.json");
const trial = (n, title, extra) => ({ title, url: "https://clinicaltrials.gov/study/NCT0000000" + n, nctId: "NCT0000000" + n, status: "Recruiting", phase: "Phase 3",
  updated: "2026-10-01", posted: "2026-01-10", ages: "18 years and older", sex: "", countries: [], sites: 4, sponsor: "Sample Sponsor", tests: ["Sample drug"], ...extra });
const VACCINE = trial(1, "Sample vaccine study", { status: "Not yet recruiting", phase: "Phase 1", posted: "2026-10-05" });
const FRANCE = trial(2, "Sample radiotherapy study", { phase: "Phase 2/Phase 3", ages: "18 to 75 years", countries: ["France"] });
const KRAS = trial(3, "Sample KRAS study", { countries: ["United States", "France"], enrollment: 600, enrollmentEstimated: true });
const CHILDREN = trial(4, "Sample study for children", { ages: "6 months to 17 years", countries: ["Spain"] });
const ONGOING = trial(5, "Sample follow-up study", { status: "Active, not recruiting", countries: ["Germany"] });
const FIXTURE = { generatedAt: "2026-10-12T06:00:00Z", newTrialsSince: "2026-09-12", trialTotals: { new: 1, recruiting: 3, ongoing: 1 }, sources: {}, news: [],
  byType: {
    lung: { research: [{ title: "Sample lung paper", url: "https://pubmed.ncbi.nlm.nih.gov/1/", journal: "Sample Journal", date: "2026-10-09", kind: "", pmc: "", pmid: "1" }],
      newTrials: [VACCINE], trials: [FRANCE, KRAS, CHILDREN], ongoingTrials: [ONGOING], trialTotals: { new: 1, recruiting: 3, ongoing: 1 } },
    breast: { ongoingTrials: [ONGOING] },
  } };
const LUNG = [VACCINE, FRANCE, KRAS, CHILDREN, ONGOING];

const shot = (page, name, target = page) => target.screenshot({ path: `test-results/screenshots/${test.info().project.name}-${name}.png`, animations: "disabled" });
const shown = (page) => page.locator("#trials .items > li:visible");
const field = (page, name) => page.locator(`#trials .trial-filter [name="${name}"]`);

test.beforeEach(async ({ page }) => {
  await page.route("**/data/updates.json", (route) => route.fulfill({ json: FIXTURE }));
  await page.clock.setFixedTime(new Date("2026-12-29T12:00:00Z"));
});

test("trials can be filtered by country, phase, status and age, with counts that match the data", async ({ page }) => {
  await page.goto("/type/lung/");
  await expect(shown(page)).toHaveCount(LUNG.length);
  await expect(page.locator("#trials .filter-result")).toBeEmpty();
  for (const country of ["France", "Germany", "Spain", "United States"]) {
    const n = LUNG.filter((t) => t.countries.includes(country)).length;
    await expect(field(page, "country").locator(`option[value="${country}"]`)).toHaveText(`${country} (${n})`);
  }
  await field(page, "country").selectOption("France");
  await expect(shown(page)).toHaveCount(2);
  await expect(page.locator("#trials .filter-result")).toHaveText("2 of the 5 studies saved here match. 1 more lists no country yet.");
  await expect(page.locator("#trials-ongoing .no-match")).toBeVisible();
  // Counts in the other menus follow the choices already made, and a combined phase counts for both.
  await expect(field(page, "phase").locator('option[value="Phase 3"]')).toHaveText("Phase 3 (2)");
  await field(page, "phase").selectOption("Phase 2");
  await expect(shown(page)).toHaveCount(1);
  await expect(shown(page)).toContainText(FRANCE.title);
  await field(page, "age").fill("75");
  await expect(shown(page)).toHaveCount(1); // "18 to 75 years" includes a 75-year-old
  const link = await page.locator("#trials .trial-filter").getByRole("link", { name: /ClinicalTrials\.gov/ }).getAttribute("href");
  const params = new URL(link || "").searchParams;
  expect(params.get("country")).toBe("France");
  expect(params.get("ageRange")).toBe("75y_75y");
  expect(params.get("aggFilters")).toBe("status:rec,phase:2,studyType:int");
  await page.locator("#trials").scrollIntoViewIfNeeded();
  await shot(page, "trial-filters", page.locator("#trials"));
  await field(page, "age").fill("76");
  await expect(shown(page)).toHaveCount(0);

  await page.locator("#trials").getByRole("button", { name: "Clear filters" }).click();
  await expect(shown(page)).toHaveCount(LUNG.length);
  await expect(field(page, "age")).toHaveValue("");
  await field(page, "age").fill("10");
  await expect(shown(page)).toHaveCount(1);
  await expect(shown(page)).toContainText(CHILDREN.title);
  await field(page, "age").fill("10.5"); // ten and a half is still ten
  await expect(shown(page)).toHaveCount(1);
  await field(page, "age").fill("130");
  await expect(page.locator("#trials .filter-result")).toContainText("Age not used");
  await expect(field(page, "age")).toHaveAttribute("aria-invalid", "true");
  await page.locator("#trials").getByRole("button", { name: "Clear filters" }).click();
  await expect(field(page, "age")).not.toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#trials .filter-result")).toBeEmpty();
  await field(page, "status").selectOption("Active, not recruiting");
  await expect(shown(page)).toHaveCount(1);
  await expect(shown(page)).toContainText(ONGOING.title);
});

test("the home page trial finder carries its choices to the cancer type page", async ({ page }) => {
  await page.goto("/");
  const finder = page.locator(".finder");
  await finder.locator('[name="type"]').selectOption("lung");
  await finder.locator('[name="country"]').selectOption("France");
  await finder.locator('[name="age"]').fill("40");
  await expect(finder.locator(".filter-result")).toContainText("2 of the 5 studies");
  await finder.scrollIntoViewIfNeeded();
  await shot(page, "trial-finder", finder);
  await finder.getByRole("link", { name: /matching studies on the lung cancer page/ }).click();
  await expect(page).toHaveURL(/\/type\/lung\/?#trials$/);
  await expect(field(page, "country")).toHaveValue("France");
  await expect(field(page, "age")).toHaveValue("40");
  await expect(shown(page)).toHaveCount(2);
});

test("age filtering handles hour and minute limits", async ({ page }) => {
  const infants = [
    trial(6, "Hours maximum", { ages: "up to 72 hours" }),
    trial(7, "Minutes maximum", { ages: "up to 90 minutes" }),
    trial(8, "Hours minimum", { ages: "9000 hours and older" }),
    trial(9, "Minutes minimum", { ages: "530000 minutes and older" }),
  ];
  await page.route("**/data/updates.json", (route) => route.fulfill({ json: { ...FIXTURE, byType: { lung: { trials: infants } } } }));
  await page.goto("/type/lung/");
  await field(page, "age").fill("0");
  await expect(shown(page)).toHaveCount(2);
  await expect(shown(page)).toContainText(["Hours maximum", "Minutes maximum"]);
  await field(page, "age").fill("1");
  await expect(shown(page)).toHaveCount(2);
  await expect(shown(page)).toContainText(["Hours minimum", "Minutes minimum"]);
});

test("saved types, trials and papers stay on the device and can be removed", async ({ page }) => {
  const sent = [];
  page.on("request", (r) => { if (r.method() !== "GET" || !r.url().startsWith("http://127.0.0.1")) sent.push(r.url()); });
  await page.goto("/type/lung/");
  for (const name of ["Lung cancer", KRAS.title, "Sample lung paper"]) {
    const save = page.getByRole("button", { name: "Save " + name, exact: true });
    await save.click();
    await expect(save).toHaveAttribute("aria-pressed", "true");
  }
  await page.goto("/#saved");
  await page.reload();
  const saved = page.locator("#saved-list");
  await expect(saved.locator("li").filter({ has: page.locator('[data-action="save"]') })).toHaveCount(3);
  await expect(saved.getByRole("link", { name: "Lung cancer", exact: true })).toHaveAttribute("href", /type\/lung\/$/);
  await expect(saved).toContainText("Sample lung paper");
  await shot(page, "saved", page.locator("#saved"));

  // A saved trial that has left the weekly list is kept and labelled.
  await page.route("**/data/updates.json", (route) => route.fulfill({ json: { ...FIXTURE, byType: {} } }));
  await page.reload();
  await expect(saved).toContainText(KRAS.title);
  await expect(saved).toContainText("No longer in this site's weekly list");
  await saved.getByRole("button", { name: "Save " + KRAS.title, exact: true }).click();
  await expect(saved).not.toContainText(KRAS.title);
  await expect(page.locator("#saved-h")).toBeFocused();
  await page.reload();
  await expect(saved).toContainText("Sample lung paper");
  await expect(saved).not.toContainText(KRAS.title);
  expect(sent).toEqual([]);
});

test("unreadable saved data does not break the page", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("beat-it-saved", '[null,{"id":"trial:x","title":"<img src=x>","kind":"trial","url":"javascript:alert(1)"},{"id":1}]');
    localStorage.setItem("beat-it-asked", "{broken");
  });
  await page.goto("/");
  await expect(page.locator("#saved-list")).toContainText("<img src=x>");
  await expect(page.locator('#saved-list a[href^="javascript"], #saved-list img')).toHaveCount(0);
  await page.goto("/type/lung/");
  await expect(page.locator("#ask .checklist input").first()).not.toBeChecked();
});

test("two trials can be compared side by side", async ({ page }) => {
  await page.goto("/type/lung/");
  const pick = (t) => page.getByRole("button", { name: "Compare " + t.title, exact: true }).click();
  await pick(VACCINE);
  const bar = page.locator("#compare-bar");
  await expect(bar).toContainText("Choose one more");
  await expect(bar.getByRole("button", { name: "Compare side by side" })).toBeHidden();
  await pick(FRANCE);
  await pick(KRAS); // replaces the oldest choice
  await bar.getByRole("button", { name: "Compare side by side" }).click();
  const dialog = page.getByRole("dialog", { name: "Compare two trials" });
  await expect(dialog.locator("thead")).toContainText(FRANCE.title);
  await expect(dialog.locator("thead")).toContainText(KRAS.title);
  await expect(dialog.locator("thead")).not.toContainText(VACCINE.title);
  await expect(dialog.getByRole("row", { name: /^Eligible ages/ })).toContainText("18 to 75 years");
  await expect(dialog.getByRole("row", { name: /^Participants/ })).toContainText("600 planned");
  await expect(dialog.getByRole("row", { name: /^Participants/ })).toContainText("Not listed");
  await expect(dialog.getByRole("row", { name: /^Eligible sex/ }).getByRole("cell")).toHaveText(["Any", "Any"]); // blank means no limit
  await expect(dialog.getByRole("heading", { name: "Compare two trials" })).toBeInViewport();
  expect(await dialog.locator(".table-wrap").evaluate((n) => n.scrollWidth - n.clientWidth)).toBeLessThanOrEqual(1); // both studies in view
  await shot(page, "compare");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await bar.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(bar).toBeHidden();
});

test("the questions checklist remembers ticks and prints on its own", async ({ page }) => {
  await page.addInitScript(() => { window.print = () => { window.dispatchEvent(new Event("beforeprint")); }; });
  await page.goto("/type/lung/");
  const boxes = page.locator("#ask .checklist input");
  await expect(boxes).toHaveCount(GUIDE.questions.flatMap((g) => g.items).length);
  await boxes.nth(1).check();
  await page.reload();
  await expect(boxes.nth(1)).toBeChecked();
  await expect(boxes.nth(0)).not.toBeChecked();
  await shot(page, "questions", page.locator("#ask"));

  await page.getByRole("button", { name: "Print checklist" }).click();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("#ask")).toBeVisible();
  for (const hidden of ["#overview", "#trials", "#approvals", ".type-header"]) await expect(page.locator(hidden)).toBeHidden();
  await expect(page.locator(".disclaimer").filter({ visible: true }).first()).toBeVisible();
  await page.screenshot({ path: `test-results/screenshots/${test.info().project.name}-questions-print.png`, fullPage: true });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await expect(page.locator("#overview")).toBeVisible();
});

test("the review date is shown and pages overdue for review carry a warning", async ({ page }) => {
  const reviewed = Date.parse(CANCERS.find((c) => c.id === "lung").reviewed + "T00:00:00Z");
  await page.clock.setFixedTime(new Date(reviewed + 180 * 864e5));
  await page.goto("/type/lung/");
  await expect(page.locator(".review-line")).toContainText("Last reviewed");
  await expect(page.locator(".review-line.stale")).toHaveCount(0);
  await page.clock.setFixedTime(new Date(reviewed + 181 * 864e5));
  await page.reload();
  await expect(page.locator(".review-line.stale")).toContainText("overdue for review");
  await shot(page, "overdue-review");
});

test("errors can be reported for a page and for each section", async ({ page }) => {
  await page.goto("/type/lung/");
  await expect(page.locator("html")).toHaveAttribute("data-ready", "");
  const sections = page.locator(".type-section");
  await expect(sections.locator(".report a")).toHaveCount(await sections.count());
  const url = new URL(await page.locator("#trials .report a").getAttribute("href") || "");
  expect(url.origin + url.pathname).toBe("https://github.com/charles2ke/Beat-It/issues/new");
  expect(url.searchParams.get("title")).toBe("Content error: Lung cancer – Clinical trials");
  expect(url.searchParams.get("body")).toContain("/type/lung/#trials");
  expect(new URL(await page.locator("#report-link").getAttribute("href") || "").searchParams.get("title")).toContain("Lung cancer");
});

test("every approval names its regulator and country, with EU status alongside", async ({ page }) => {
  for (const id of ["lung", "breast"]) {
    await page.goto(`/type/${id}/`);
    await expect(page.locator("html")).toHaveAttribute("data-ready", "");
    const approvals = page.locator("#approvals .timeline > li");
    const n = await approvals.count();
    expect(n).toBeGreaterThan(0);
    await expect(approvals.filter({ hasText: "FDA (United States)" })).toHaveCount(n);
    await expect(approvals.filter({ hasText: "EMA (European Union)" })).toHaveCount(n);
    await expect(page.locator("#approvals")).not.toContainText("not checked");
  }
  // Track approvals without a lookup, including names without a bracketed brand.
  const names = CANCERS.flatMap((c) => c.approvals || []).flatMap((a) => {
    const brands = [...a.drug.matchAll(/\(([^)]+)\)/g)].map((m) => m[1]);
    return brands.length ? brands : [a.drug];
  });
  expect([...new Set(names.filter((name) => !Object.hasOwn(EMA.medicines, name)))]).toEqual(["Penpulimab-kcqx"]);
  await page.goto("/type/head-neck/");
  const generic = page.locator("#approvals .timeline > li").filter({ hasText: "Penpulimab-kcqx" });
  await expect(generic).toContainText("EMA (European Union): Penpulimab-kcqx not checked");
});

test("every cancer type names the country or lack of one for screening, and explains staging", async ({ page }) => {
  for (const c of CANCERS) {
    await page.goto(`/type/${c.id}/`);
    const screening = page.locator("#overview .card").filter({ hasText: "Screening & early detection" });
    await expect(screening).toContainText(/United States|England|European Union|General information, not the advice of a named guideline body/);
    await expect(page.locator("#overview .card").filter({ hasText: "Stages & grades" }).getByRole("link", { name: /^Source/ })).toBeVisible();
    await expect(page.locator(".disclaimer").first()).toBeVisible();
  }
});

test("the home page lists helplines by country, a glossary and where to look for other cancers", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#support .source")).toHaveCount(GUIDE.support.length);
  for (const x of GUIDE.support) await expect(page.locator("#support")).toContainText(x.country);
  await expect(page.locator("#glossary dt")).toHaveCount(GUIDE.glossary.length);
  await expect(page.locator("#types")).toContainText(/rare/i);
  await page.locator("#support").scrollIntoViewIfNeeded();
  await shot(page, "support", page.locator("#support"));
});

test("new sections fit a 320 px screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const route of ["/", "/type/lung/"]) {
    await page.goto(route);
    await expect(page.locator("html")).toHaveAttribute("data-ready", "");
    const controls = page.locator(route === "/" ? ".finder .field select, .finder .field input" : "#trials .field select, #trials .field input");
    expect(await controls.count()).toBeGreaterThan(0);
    for (const control of await controls.all()) await expect(control).toHaveCSS("font-size", "16px");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
  await page.getByRole("button", { name: "Compare " + FRANCE.title, exact: true }).click();
  await page.getByRole("button", { name: "Compare " + KRAS.title, exact: true }).click();
  const box = await page.locator("#compare-bar").boundingBox();
  expect(box && box.x >= 0 && box.x + box.width <= 320).toBe(true);
  await page.locator("#compare-bar").getByRole("button", { name: "Compare side by side" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
