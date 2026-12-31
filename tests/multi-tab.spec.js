// @ts-check
const { test, expect } = require("@playwright/test");

test("saved items stay in sync across tabs, including removal and clearing storage", async ({ page }) => {
  await page.goto("/type/lung/");
  const other = await page.context().newPage();
  await other.goto("/");

  const save = page.getByRole("button", { name: "Save Lung cancer", exact: true });
  await save.click();
  await expect(other.locator("#saved-list")).toContainText("Lung cancer");
  await expect(other.locator("#saved-list").getByRole("button", { name: "Save Lung cancer", exact: true })).toHaveAttribute("aria-pressed", "true");

  await other.locator("#saved-list").getByRole("button", { name: "Save Lung cancer", exact: true }).click();
  await expect(page.getByRole("button", { name: "Save Lung cancer", exact: true })).toHaveAttribute("aria-pressed", "false");
  await expect(other.locator("#saved-list")).toContainText("Nothing saved yet");

  await save.click();
  await expect(other.locator("#saved-list")).toContainText("Lung cancer");
  await page.evaluate(() => localStorage.removeItem("beat-it-saved"));
  await expect(other.locator("#saved-list")).toContainText("Nothing saved yet");

  await save.click();
  await expect(other.locator("#saved-list")).toContainText("Lung cancer");
  await page.evaluate(() => localStorage.clear());
  await expect(other.locator("#saved-list")).toContainText("Nothing saved yet");

  await other.evaluate(() => localStorage.setItem("beat-it-saved", JSON.stringify([
    { id: "type:lung", kind: "type", title: "Lung cancer", url: "type/lung/" },
  ])));
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await other.evaluate(() => localStorage.clear());
  await expect(save).toHaveAttribute("aria-pressed", "false");

  await other.close();
});

test("storage updates do not rebuild prerendered saved items before data loads", async ({ page }) => {
  let release;
  const loaded = new Promise((resolve) => { release = resolve; });
  await page.route("**/data/faq.json", async (route) => { await loaded; await route.continue(); });
  await page.route((url) => url.pathname === "/", async (route) => {
    const response = await route.fetch();
    const html = (await response.text()).replace('<div id="view">', `<div id="view">
      <section id="saved"><h2 id="saved-h" tabindex="-1">Your saved items</h2>
      <div id="saved-list"><p id="prerendered-marker">Nothing saved yet.</p></div></section>
      <button disabled data-action="save" data-id="type:lung" aria-pressed="false"><span>Save</span></button>`);
    await route.fulfill({ response, body: html });
  });
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-ready", "");
  const other = await page.context().newPage();
  await other.goto("/type/lung/");
  await other.getByRole("button", { name: "Save Lung cancer", exact: true }).click();
  await expect(page.locator('[data-action="save"][data-id="type:lung"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#prerendered-marker")).toBeAttached();
  release();
  await expect(page.locator("html")).toHaveAttribute("data-ready", "");
  await expect(page.locator("#saved-list")).toContainText("Lung cancer");
  await other.close();
});
