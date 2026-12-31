# Beat It 🎗️

[![Sponsor](https://img.shields.io/badge/Sponsor-charles2ke-ea4aaa?logo=githubsponsors)](https://github.com/sponsors/charles2ke)

**Cancer information from trusted sources, updated every week.**

[![CI](https://github.com/charles2ke/Beat-It/actions/workflows/ci.yml/badge.svg)](https://github.com/charles2ke/Beat-It/actions/workflows/ci.yml)
[![Deploy](https://github.com/charles2ke/Beat-It/actions/workflows/pages.yml/badge.svg)](https://github.com/charles2ke/Beat-It/actions/workflows/pages.yml)

Beat It is a free, fast, searchable website about cancer. It covers symptoms, risk factors, screening, treatments, approved medicines, new FDA approvals, new and ongoing clinical trials, the latest research and news for **22 cancer types**. Research, trials and news refresh automatically **every Monday**.

🌐 **Live site: https://charles2ke.github.io/Beat-It/**

> ⚠️ **Medical disclaimer:** This site is for general information only and is not medical advice. Always talk to a qualified healthcare professional about diagnosis and treatment.

## Features

- **Instant search.** Suggestions appear as you type and work with the keyboard. Press <kbd>/</kbd> or <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>K</kbd> to search from any page.
  - Search covers cancer types, medicines, treatments, biomarkers (`EGFR`, `HER2`, `BRCA`), questions, approvals, papers, trials and news. Trials can also be found by what they test, their sponsor, and whether they are recruiting or ongoing.
  - Small typos are corrected ("did you mean…"), and synonyms and abbreviations work (`chemo`, `NSCLC`, `CAR T`).
  - Results can be filtered by type.
  - Every search links to live results on PubMed, ClinicalTrials.gov, cancer.gov and WHO.
- **A page for every cancer type.** Each page has an overview, symptoms, risk factors, screening, treatment options and example medicines. Recently approved medicines get a **New** badge.
  - Pages also include an approvals timeline, the latest PubMed papers, clinical trials (new, recruiting and ongoing) and tagged news, with section navigation.
  - Papers are labelled by study type (guideline, meta-analysis, randomized trial…) and link to free full text when PubMed Central has it.
  - Trials show what they test, who can join (ages, and sex when only one is eligible), the countries where they run with the number of sites, the sponsor, the number of participants, the start and primary completion dates, and a short summary.
  - **Share** and **Print** buttons. Printed pages use a clean light layout and include the address of each paper and trial, and each trial's summary.
  - The date of the last review is shown at the top, with a warning when it is more than 180 days old. Every section has a **Report an error** link that opens a prefilled public GitHub issue.
  - **Stages and grades** explained for each type, and **Living with cancer**: side effects, feelings, work, money and carers (general information, the same for every type).
  - **Questions to ask.** A checklist to tick and print on its own for an appointment. Ticks stay on the device.
- **Trial filters.** Narrow the saved trials by country, phase, status and age, on a cancer type page or with **Find trials that may fit** on the home page. Each choice also builds a ClinicalTrials.gov search. Filters do not check eligibility. Without JavaScript the full lists are shown.
- **Compare and save.** Put two trials side by side. Save cancer types, trials and papers to a list kept only in the browser's local storage.
- **Regulator and country labels.** Approvals name the regulator (FDA, United States) and show whether and when the EU first authorised the medicine. Screening advice names its guideline body and country, or says that it is general information.
- **Support.** Cancer helplines in Australia, Canada, Ireland, New Zealand, the UK and the US, links to information in other languages and formats, where to look for cancer types not covered here, and a sourced glossary.
- **What's new.** FDA oncology approvals since 2024, each linked to the official announcement. Approvals that cover several cancer types are shown once.
- **New & ongoing research.** The home page lists the clinical trials saved for every cancer type, filterable into new, recruiting and ongoing studies, with ClinicalTrials.gov totals for all cancer studies.
- **Feeds.** Follow new approvals in any feed reader: [`feed.xml`](https://charles2ke.github.io/Beat-It/feed.xml) for all cancer types, or `type/<id>/feed.xml` for one (e.g. [lung](https://charles2ke.github.io/Beat-It/type/lung/feed.xml)). New and recruiting trials have `trials.xml` and `type/<id>/trials.xml`, and new papers have `type/<id>/research.xml`. The feeds are Atom and list up to 50 entries each; trial entries show when a study was first posted and separately report its latest modification. Month-only dates use the first day of the month in the feed.
- **Helpful 404 page.** A mistyped address such as `/type/lungs/` suggests the pages it probably meant.
- **News labelled by source.** Stories are marked **Official** (health agencies and cancer organisations such as WHO, NCI, FDA and Cancer Research UK), **Science** (research news services and journals) or **Press**. They can be filtered, and press coverage is capped so it never crowds out official sources.
- **Key facts.** Global cancer statistics from WHO / IARC (GLOBOCAN 2024, released July 2026), each linked to its source.
- **Design.**
  - Light and dark themes, responsive from 320 px phones to wide desktops.
  - Accessible: skip link, ARIA combobox search, visible focus, and respects reduced-motion settings.
  - Installable as an app (web manifest).
  - Self-hosted Inter font, no tracking, no third-party scripts, and a strict Content-Security-Policy.

## Easy to find in search engines

- **Clean URLs.** Each cancer type has its own page, e.g. [`/Beat-It/type/breast/`](https://charles2ke.github.io/Beat-It/type/breast/). Old `#/type/…` links redirect automatically.
- **Prerendered HTML.** Every page is rendered to static HTML at deploy time, so crawlers and visitors without JavaScript get the full content.
- **Rich metadata.** Each page has a unique title, description and canonical URL, plus Open Graph / Twitter cards with a share image. JSON-LD structured data includes `MedicalWebPage`, `MedicalCondition`, `Drug`, `BreadcrumbList`, `FAQPage`, `ItemList` and `WebSite`.
- **[`sitemap.xml`](https://charles2ke.github.io/Beat-It/sitemap.xml)** lists every page with its last-updated date.
- **OpenSearch.** Browsers can add Beat It as a search engine, and `?q=` links open search results directly.
- Search result pages are `noindex`. The 404 page returns a real 404 status.

**After deploying**, submit `https://charles2ke.github.io/Beat-It/sitemap.xml` in [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters). Crawlers only read `robots.txt` at a domain root, so on a `github.io/Beat-It/` project site the generated `robots.txt` only takes effect with a custom domain.

## Where the information comes from

| Content | Source | Updated |
| --- | --- | --- |
| Cancer type overviews, symptoms, screening, treatments | [NCI](https://www.cancer.gov/types), [WHO](https://www.who.int/health-topics/cancer), [USPSTF](https://www.uspreventiveservicestaskforce.org/), [HRSA](https://www.hrsa.gov/womens-guidelines) | Reviewed by hand (`reviewed` date per type) |
| Medicines and new approvals | [FDA oncology approvals](https://www.fda.gov/drugs/resources-information-approved-drugs/oncology-cancer-hematologic-malignancies-approval-notifications) | Reviewed by hand |
| EU authorisation dates | [EMA](https://www.ema.europa.eu/en/medicines) and European Commission decisions | Looked up by hand (`checked` date in `ema.json`) |
| Questions, support, staging, glossary, living with cancer, screening outside the US | [NCI](https://www.cancer.gov/), [NHS](https://www.nhs.uk/), [EUR-Lex](https://eur-lex.europa.eu/) and national cancer charities | Looked up by hand (`checked` date in `guide.json`) |
| Key facts | [IARC / WHO GLOBOCAN 2024](https://gco.iarc.who.int/today), [WHO cancer fact sheet](https://www.who.int/news-room/fact-sheets/detail/cancer) | Reviewed by hand |
| Latest research | [PubMed](https://pubmed.ncbi.nlm.nih.gov/) (NCBI E-utilities) | Weekly, automatic |
| New, recruiting and ongoing clinical trials | [ClinicalTrials.gov](https://clinicaltrials.gov/) API v2 | Weekly, automatic |
| News | RSS feeds from NCI, IARC, WHO, ScienceDaily, Medical Xpress and Google News, filtered for cancer topics and tagged by cancer type | Weekly, automatic |

- **Research** lists up to 6 papers per cancer type, newest first, from the latest added to PubMed in the last 30 days. Papers whose title names the cancer type are picked before broader papers that only mention it, and corrections, retraction notices, commentary and preprints are left out.
- **Trials** are interventional studies, which test a treatment or another intervention such as screening. Observational studies are left out. Each cancer type lists up to 5 studies in each of three groups:
  - **New studies**: first posted in the last 30 days and recruiting, not yet recruiting or enrolling by invitation, newest first.
  - **Recruiting now**: looking for participants, most recently updated first.
  - **Ongoing studies**: active, not recruiting. Enrollment has closed and participants are being treated or followed up, most recently updated first.

  Each group also shows how many matching studies ClinicalTrials.gov has and links to a search for them there. The home page shows the same totals for a ClinicalTrials.gov search for all cancer studies.

If a source is temporarily unavailable, the updater keeps the last good data for that source (news is kept per feed), so the site never goes blank.

### Latest content review (12 November 2026)

- **Approvals.** 134 FDA oncology approvals from 2024 onward, across 22 cancer types. Each was checked against the opening paragraph of FDA's approval notice: link, date, wording, and accelerated or full approval. The notices were read from a third-party archive of FDA's oncology announcements covering up to **26 October 2026**, so later approvals will be added at the next review. Approvals for a new formulation only (such as an under-the-skin version of an existing medicine) are not listed.
- **Screening.** USPSTF recommendations as currently published (breast 2024, skin 2023, lung 2021, colorectal 2021, prostate 2018) and HRSA's 2026 women's preventive services guidelines for cervical screening. Pages also cover newer options: self-collected HPV tests and blood tests for colorectal screening.
- **Key facts.** GLOBOCAN 2024 (IARC with the American Cancer Society, July 2026) and the WHO cancer fact sheet.
- **Links.** `scripts/check_links.py` requests every source link in the curated data. CI runs it on each pull request and lists broken or unverified links in the job summary.

### Support and EU information (29 December 2026)

The content of `guide.json` and `ema.json` was looked up through web search results; the source pages themselves could not be opened, so it still needs a check against each linked page.

- **EU status** is the date a medicine was first authorised in the EU for any use. It does not say whether the EU allows the same use as the FDA approval. "No authorisation found" means the search found none, not that there is none.
- **Not covered:** UK (MHRA) and other regulators' status per medicine, translated pages, and audio or easy-read versions. The site links to organisations that offer other languages and formats.

## Project layout

| Path | Purpose |
| --- | --- |
| `site/` | Website source (HTML shell, `assets/`, `data/`) |
| `site/data/cancers.json` | Curated information per cancer type |
| `site/data/faq.json` | Common questions with links to sources |
| `site/data/facts.json` | Key global statistics with sources |
| `site/data/guide.json` | Questions to ask, helplines, staging, glossary, living with cancer and screening outside the US, with sources |
| `site/data/ema.json` | First EU authorisation of the medicines in the FDA approvals |
| `site/data/updates.json` | Research, trials and news, **generated weekly**; don't edit by hand |
| `scripts/update_data.py` | Fetches the latest data (Python standard library only) |
| `scripts/check_links.py` | Checks that every source link in the curated data still works |
| `scripts/build.js` | Builds and prerenders the deployable site into `_site/`, plus `sitemap.xml` and the Atom feeds |
| `scripts/serve.py` | Local static server (dev mode, or GitHub Pages-like preview) |
| `scripts/generate-images.js` | Regenerates the PNG icons and social share image |
| `tests/` | Playwright end-to-end tests (`site.spec.js`, `support.spec.js`, `prerender.spec.js`) |
| `.github/workflows/pages.yml` | Weekly data refresh, build and deploy to GitHub Pages |
| `.github/workflows/ci.yml` | PR checks: unit tests, live-source smoke test, source link check, build, Playwright |

## Run locally

Requires Node.js 22.x (the version used in CI) and Python 3.10+.

```bash
npm ci
npx playwright install chromium   # used by the build (prerendering) and tests

npm run serve          # source site → http://localhost:8080
npm run build          # prerender into _site/ (set SITE_URL=https://example.org/path/ to change the deploy URL)
npm run preview        # serve _site/ like GitHub Pages → http://localhost:8080/Beat-It/
npm run update-data    # refresh site/data/updates.json from the live sources (needs internet)
npm run images         # regenerate icons and the social share image
```

### Configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `SITE_URL` | Public site URL used to generate canonical links and the base path during build | The `site-url` meta value in `site/index.html` |
| `OUT_DIR` | Build output directory | `_site` |
| `NCBI_API_KEY` | Optional PubMed API key for higher request limits; set it as a GitHub Actions secret for deployment | Unset |

## Tests

```bash
npm run test:py        # offline unit tests for the data updater and link checker
python3 scripts/check_links.py   # check every source link in site/data (needs internet)
npm test               # build, then Playwright on desktop, mobile and the prerendered site
```

Screenshots are saved to `test-results/screenshots/`. In CI they are uploaded as the `playwright-screenshots` artifact, with the HTML report as `playwright-report` and a sample of the live data fetch as `live-updates-json`.

## Deployment

`.github/workflows/pages.yml` runs on every push to `main`, **every Monday at 06:00 UTC**, and on manual dispatch. It:

1. fetches the latest research, trials and news, and commits `site/data/updates.json` on scheduled and manual runs;
2. builds and prerenders the site with the GitHub Pages URL;
3. deploys `_site/` to GitHub Pages.

One-time setup: in **Settings → Pages**, set **Source** to **GitHub Actions**. Optionally add an `NCBI_API_KEY` repository secret for higher PubMed rate limits.

**Renaming the repository** moves the site to `https://charles2ke.github.io/<new-name>/`. The path is case-sensitive, and GitHub does not redirect the old address. The deployed pages still load their styles and scripts from the old path, so they appear unstyled until the site is rebuilt: run this workflow from the **Actions** tab right after renaming. Then replace the old address in the code, docs and tests, and run `npm run images` to update the address printed on the share image.

## Data model

`site/data/cancers.json` is an array of cancer types:

| Field | Description |
| --- | --- |
| `id`, `name`, `group`, `aliases` | Identity, page URL (`type/<id>/`), group (`Solid tumors`, `Blood cancers`, `Childhood cancers`) and search synonyms |
| `summary`, `symptoms`, `riskFactors`, `screening`, `treatments` | Overview content |
| `medicines` | `[{ name, use, since? }]`. `since` (ISO date of FDA approval) shows a **New** badge for 24 months |
| `screeningSource` | Optional `{ name, url }` of the screening guideline, shown under the screening text |
| `approvals` | Optional `[{ date, drug, text, url, source }]` timeline, also shown under **What's new**. Approvals shared by several types are merged by `url`, so keep their `drug` and `text` identical |
| `nci` | Link to the NCI page for the cancer type |
| `query` | PubMed / ClinicalTrials.gov search query used by the updater |
| `reviewed` | Optional ISO date the content was last checked against its sources |

`site/data/ema.json` lists medicines by the US brand name that `approvals[].drug` gives in brackets, so add an entry when adding an approval (a test checks this): `{ name?, date?, conditional?, note?, url? }`. `name` is the EU brand when it differs, `date` the first EU authorisation, `conditional` marks one that was conditional at first, and `note` replaces the date text. An entry with neither `date` nor `note` shows "no authorisation found".

`site/data/guide.json` has `questions`, `support`, `formats`, `living`, `glossary` (`match` is the pattern that finds a term in the text), and `screening` and `staging` by cancer type `id`. Update `checked` in both files after checking them against their sources.

`site/data/updates.json` is written by the updater. `byType.<id>` holds the research and trials for each cancer type, and `news` holds the tagged stories:

| Field | Description |
| --- | --- |
| `research` | `[{ title, url, journal, date, kind, pmc, pmid }]`. `date` is an ISO date (`YYYY-MM` when PubMed gives no day) and never in the future. `kind` is the study type, e.g. `Randomized trial`. `pmc` is the PubMed Central ID for free full text. Both are `""` when unknown |
| `trials` | Recruiting studies: `[{ title, url, nctId, status, phase, updated, ages, sex, countries, sites, posted, start, startEstimated, completion, completionEstimated, enrollment, enrollmentEstimated, sponsor, tests, summary }]`. `ages` reads like `18 years and older` and `sex` is `Female` or `Male`; `""` means no limit. `countries` lists the countries with the most sites first, and `sites` counts all study locations. `posted` (first posted), `start` and `completion` (primary completion) are ISO dates (`YYYY-MM` when only the month is known) or `""`, and `startEstimated` / `completionEstimated` mark the sponsor's estimates. `enrollment` is the number of participants, a target when `enrollmentEstimated` is true, and `0` when unknown. `tests` lists what the study tests, leaving out comparison arms such as placebo and routine procedures such as biopsies unless nothing else is listed. `summary` is ClinicalTrials.gov's brief summary, cut to about 300 characters |
| `newTrials` | Studies first posted on or after `newTrialsSince` that are recruiting, not yet recruiting or enrolling by invitation, with the same fields |
| `ongoingTrials` | Active, not recruiting studies, with the same fields |
| `trialTotals` | `{ new, recruiting, ongoing }`: how many matching studies ClinicalTrials.gov has for the cancer type; `null` when unknown |

At the top level, `newTrialsSince` is the ISO date 30 days before the update, and `trialTotals` holds the same counts for a ClinicalTrials.gov search for all cancer studies. Data saved before trials were grouped only has `trials` with the first ten fields; the site still shows it.

## Contributing content

Medicines listed are examples of approved therapies, not a complete list or a recommendation. When proposing changes, cite authoritative sources (NCI, WHO, FDA or EMA labels and announcements, USPSTF or the national screening body) and update the `reviewed` date.

## License

[AGPL-3.0](LICENSE)

## Production readiness

| Area | Status |
| --- | --- |
| Dependencies and known vulnerabilities | Playwright is pinned in `package.json` and `package-lock.json`; CI runs `npm audit --audit-level=high`. |
| Dependency updates | Dependabot checks npm and GitHub Actions weekly. |
| CI, lint and tests | Pull requests and pushes to `main` run syntax lint, Python unit tests, dependency audit, build and Playwright. The live-source smoke test is informational because its upstream services can be unavailable. |
| Test coverage | Offline Python unit tests and desktop, mobile and prerendered browser tests cover core data and site paths. |
| Secrets | The site has no embedded credentials. The optional NCBI key is read from the environment and supplied to deployment from a GitHub Actions secret. Repository secret-scanning settings and historical scans must be verified by an administrator. |
| Application security | The site is static, has no accounts or privileged API, and uses a restrictive Content Security Policy. Authentication and authorization are N/A because there is no user identity or server-side access control. |
| Observability and health checks | Server-side structured logs, metrics, error tracking and health endpoints are N/A: GitHub Pages serves static files and this repository runs no application server. |
| Environments | Local development/tests and the production GitHub Pages deployment are documented. A separate staging environment is N/A because there is no independently deployed service. |
| Documentation | Setup, architecture, configuration and deployment are in this README; see [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) and [CHANGELOG.md](CHANGELOG.md). |
| Releases and reproducibility | The source and dependency lockfile are versioned, and `npm ci` installs the locked dependency tree. Deployable output is built from source on GitHub Actions; there are no separately distributed application packages to sign or publish. |
| Performance and reliability | The data updater uses timeouts and retries. Graceful server shutdown and server load testing are N/A because there is no application server; GitHub Pages hosts the generated static site. |
