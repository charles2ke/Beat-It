// @ts-check
const { test, expect } = require("@playwright/test");
const { atomFeed, trialEntries } = require("../scripts/build.js");

test("duplicate trial snapshots retain newest details and all cancer-type tags", () => {
  const cancers = [{ id: "breast" }, { id: "lung" }];
  const older = {
    title: "Older study title", url: "https://clinicaltrials.gov/study/NCT12345678", status: "Not yet recruiting",
    phase: "Phase 2", posted: "2020-03-04", updated: "2025-01-10", sponsor: "Old sponsor", countries: ["France"],
  };
  const newer = {
    title: "Current study title", url: older.url, status: "Recruiting",
    phase: "Phase 3", posted: "2020-03-04", updated: "2026-02-11", sponsor: "Current sponsor", countries: ["Germany"],
  };
  const entries = trialEntries(cancers, {
    breast: { newTrials: [older] },
    lung: { trials: [newer] },
  });

  expect(entries).toHaveLength(1);
  expect(entries[0].title).toBe("Current study title");
  expect(entries[0].date).toBe("2020-03-04");
  expect(entries[0].published).toBe("2020-03-04");
  expect(entries[0].updated).toBe("2026-02-11");
  expect(entries[0].types).toEqual(["breast", "lung"]);
  expect(entries[0].summary).toMatch(/Recruiting.*Phase 3.*Germany.*Current sponsor/);
});

test("trial snapshots with the same NCT ID merge even when their URLs differ", () => {
  const cancers = [{ id: "breast" }, { id: "lung" }];
  const older = {
    nctId: "NCT12345678", title: "Older title", url: "https://clinicaltrials.gov/ct2/show/NCT12345678",
    posted: "2020-03-04", updated: "2025-01-10", status: "Not yet recruiting",
  };
  const newer = {
    ...older, title: "Current title", url: "https://clinicaltrials.gov/study/NCT12345678?view=full",
    updated: "2026-02-11", status: "Recruiting",
  };
  const byType = { breast: { newTrials: [older] }, lung: { trials: [newer] } };

  for (const order of [cancers, [...cancers].reverse()]) {
    const entries = trialEntries(order, byType);
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      id: "https://clinicaltrials.gov/study/NCT12345678",
      link: newer.url, title: "Current title", published: "2020-03-04", updated: "2026-02-11",
    });
    expect(entries[0].types.slice().sort()).toEqual(["breast", "lung"]);
    expect(entries[0].summary).toBe("Recruiting");
  }
});

test("trial feeds use the newest snapshot across groups without including ongoing-only studies", () => {
  const cancers = [{ id: "breast" }, { id: "lung" }];
  const recruiting = {
    nctId: "NCT12345678", title: "Recruiting snapshot", url: "https://clinicaltrials.gov/study/NCT12345678",
    status: "Recruiting", posted: "2020-03-04", updated: "2025-01-10", countries: ["France"],
  };
  const ongoing = {
    ...recruiting, title: "Current snapshot", status: "Active, not recruiting",
    updated: "2026-02-11", countries: ["Germany"], sponsor: "Current sponsor",
  };
  const ongoingOnly = {
    nctId: "NCT87654321", title: "Ongoing-only study", url: "https://clinicaltrials.gov/study/NCT87654321",
    status: "Active, not recruiting", posted: "2021-01-01", updated: "2026-02-11",
  };

  const entries = trialEntries(cancers, {
    breast: { trials: [recruiting], ongoingTrials: [ongoing] },
    lung: { ongoingTrials: [ongoingOnly] },
  });

  expect(entries).toHaveLength(1);
  expect(entries[0]).toMatchObject({
    title: "Current snapshot", link: ongoing.url, date: "2020-03-04", published: "2020-03-04",
    updated: "2026-02-11", types: ["breast"],
  });
  expect(entries[0].summary).toMatch(/Active, not recruiting.*Germany.*Current sponsor/);
});

test("trial Atom timestamps distinguish first posting from modification", () => {
  const entries = trialEntries([{ id: "lung" }], {
    lung: { trials: [{
      title: "Study", url: "https://clinicaltrials.gov/study/NCT12345678", status: "Recruiting",
      posted: "2020-03", updated: "2026-02-11",
    }] },
  });
  const feed = atomFeed({
    rel: "trials.xml", title: "Trials", subtitle: "Trials", page: "https://example.org/",
    entries, names: { lung: "Lung cancer" }, fallbackDate: "2026-01-01",
  });

  expect(feed).toMatch(/<published>2020-03-01T00:00:00Z<\/published>/);
  expect(feed).toMatch(/<updated>2026-02-11T00:00:00Z<\/updated>/);
  expect(feed).toMatch(/<feed[\s\S]*?<updated>2026-02-11T00:00:00Z<\/updated>/);
});

test("feed-level updated uses latest modification even outside the 50 displayed entries", () => {
  const entries = Array.from({ length: 51 }, (_, index) => ({
    id: `study-${index}`, title: `Study ${index}`, link: `https://example.org/${index}`,
    date: "2026-01-01", updated: index === 50 ? "2026-12-01" : "2026-02-01",
    summary: "", types: ["lung"],
  }));
  const feed = atomFeed({
    rel: "trials.xml", title: "Trials", subtitle: "Trials", page: "https://example.org/",
    entries, names: { lung: "Lung cancer" }, fallbackDate: "2026-01-01",
  });

  expect(feed).toMatch(/<updated>2026-12-01T00:00:00Z<\/updated>/);
  expect(feed.match(/<entry>/g) || []).toHaveLength(50);
});
