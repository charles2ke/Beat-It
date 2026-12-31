/* Beat It – client app: routing, rendering, search and SEO metadata. No external dependencies. */
(function () {
  "use strict";

  const doc = document;
  const root = doc.documentElement;
  const $ = (sel, ctx) => (ctx || doc).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || doc).querySelectorAll(sel));
  const BASE = new URL(doc.baseURI);
  const SITE = (() => {
    const meta = $('meta[name="site-url"]');
    const s = (meta && meta.content) || BASE.href;
    return s.endsWith("/") ? s : s + "/";
  })();
  const SITE_NAME = "Beat It";
  const HOME_TITLE = "Beat It – Cancer information, treatments & latest research";
  const HOME_DESC = "Free, searchable guide to 22 cancer types: symptoms, screening, treatments, approved medicines, new FDA approvals, new and ongoing clinical trials and the latest research and news, refreshed weekly from trusted sources.";
  const NCI_DRUGS = "https://www.cancer.gov/about-cancer/treatment/drugs/cancer-type";
  const REPO = "https://github.com/charles2ke/Beat-It";

  const state = {
    cancers: [], faq: [], facts: null, guide: {}, ema: {}, updates: { byType: {}, news: [] },
    byId: {}, docs: [], vocab: new Map(), vocabKeys: [], approvals: [], trials: [], compare: [], trialChoice: null, ready: false, route: null, key: "",
  };

  // ---------------------------------------------------------------- icons
  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    ribbon: '<path d="M6 21 13.6 10.2C14.6 8.8 15 7.6 15 6.5a3 3 0 0 0-6 0c0 1.1.4 2.3 1.4 3.7L18 21"/>',
    pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
    flask: '<path d="M9 3h6M10 3v6.5L4.6 18.4A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.4-2.6L14 9.5V3"/><path d="M7.5 15h9"/>',
    book: '<path d="M4 19.5V5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2Zm0 0A2 2 0 0 0 6 22h14"/><path d="M9 7h7M9 11h5"/>',
    news: '<path d="M4 5h13v14a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2Z"/><path d="M17 9h3v10a2 2 0 0 1-2 2M8 9h5M8 13h5M8 17h3"/>',
    activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.4 8.3 8 9 4.6-.7 8-4 8-9V6Z"/><path d="m9 12 2 2 4-4"/>',
    scan: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/>',
    heart: '<path d="M19.5 12.6 12 20l-7.5-7.4A4.9 4.9 0 0 1 12 6a4.9 4.9 0 0 1 7.5 6.6Z"/>',
    sparkles: '<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4ZM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.6c-.6.3-1 .9-1 1.6v.5M12 17h.01"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    home: '<path d="m3 11 9-8 9 8M5 9.5V20h5v-6h4v6h5V9.5"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    rss: '<path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/>',
    bookmark: '<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
    flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  };
  const SVG_NS = "http://www.w3.org/2000/svg";
  function icon(name, cls) {
    const svg = doc.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "ico" + (cls ? " " + cls : ""));
    svg.innerHTML = ICONS[name] || ICONS.ribbon; // static, trusted markup only
    return svg;
  }

  // ---------------------------------------------------------------- DOM helpers
  function el(tag, attrs, ...children) {
    const node = doc.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === "class") node.className = v;
        else if (k === "href") node.setAttribute("href", safeHref(v));
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? "" : String(v));
      }
    }
    for (const c of children.flat(Infinity)) {
      if (c == null || c === false || c === "") continue;
      node.append(c instanceof Node ? c : doc.createTextNode(String(c)));
    }
    return node;
  }
  // Only http(s) and same-site relative links are allowed; anything else (javascript:, data:, …) becomes "#".
  function safeHref(url) {
    const s = String(url == null ? "" : url).trim();
    if (!s) return "#";
    if (s.startsWith("#")) return s;
    try {
      const u = new URL(s, BASE);
      if (u.protocol !== "https:" && u.protocol !== "http:") return "#";
      return /^[a-z][a-z0-9+.-]*:/i.test(s) || s.startsWith("//") ? u.href : s;
    } catch (_) { return "#"; }
  }
  function extLink(url, text, cls, withIcon) {
    const a = el("a", { href: url, class: cls, target: "_blank", rel: "noopener noreferrer" }, text);
    if (withIcon) a.append(icon("external"));
    return a;
  }
  function setStatus(text, visible) {
    const s = $("#status");
    s.textContent = text || "";
    s.classList.toggle("sr-only", !visible);
  }

  // ---------------------------------------------------------------- formatting
  const noun = (n, word, many) => (n === 1 ? word : many || word + "s");
  const plural = (n, word, many) => n + " " + noun(n, word, many);
  const firstSentence = (s) => { const m = String(s || "").match(/^.*?[.!?](?=\s|$)/); return m ? m[0] : String(s || ""); };
  const shortName = (c) => c.name.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+cancers?$/i, "").trim();
  const slug = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (_) { return ""; } };
  const truncate = (s, n) => (s && s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s);
  const typeHref = (id, hash) => "type/" + encodeURIComponent(id) + "/" + (hash ? "#" + hash : "");
  const searchHref = (q) => "./?" + new URLSearchParams({ q });
  const pubmedSearch = (q) => "https://pubmed.ncbi.nlm.nih.gov/?" + new URLSearchParams({ term: q, sort: "date" });
  const trialsSearch = (q) => "https://clinicaltrials.gov/search?" + new URLSearchParams({ cond: q, aggFilters: "status:rec" });
  const pmcHref = (id) => (/^PMC\d+$/.test(String(id || "")) ? "https://pmc.ncbi.nlm.nih.gov/articles/" + id + "/" : "");
  const feedHref = (id, name) => (id ? typeHref(id) : "") + (name || "feed") + ".xml";
  const strings = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x) : []);

  function parseDate(s) {
    const str = String(s || "");
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return new Date(str + "T00:00:00Z");
    if (/^\d{4}-\d{2}$/.test(str)) return new Date(str + "-01T00:00:00Z");
    if (/^\d{4}-\d{2}-\d{2}T/.test(str)) return new Date(str);
    return null;
  }
  // Dates are rendered in UTC with a fixed locale so prerendered HTML matches the client render.
  function fmtDate(s) {
    const d = parseDate(s);
    if (!d || isNaN(d)) return s ? String(s) : "";
    const opts = { year: "numeric", month: "short", timeZone: "UTC" };
    if (!/^\d{4}-\d{2}$/.test(s)) opts.day = "numeric";
    return d.toLocaleDateString("en-US", opts);
  }
  const byDateDesc = (a, b) => String(b.date || "").localeCompare(String(a.date || ""));
  function prettyPhase(p) {
    const s = String(p || "").trim();
    return !s || /^(n\/?a|na)$/i.test(s) ? "" : s.replace(/_/g, " ").replace(/\bPHASE(\d)/gi, "Phase $1");
  }
  function dataDate() { return parseDate(state.updates.generatedAt) || new Date(); }
  function isRecent(dateStr, months) {
    const d = parseDate(dateStr);
    if (!d) return false;
    const ref = dataDate();
    const cutoff = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth() - months, ref.getUTCDate()));
    return d >= cutoff;
  }

  // ---------------------------------------------------------------- news helpers
  const CAT_LABEL = { official: "Official", research: "Science", media: "Press" };
  // Fallback for data written before the updater recorded categories (mirrors classify_source).
  const OFFICIAL_ACRONYMS = /\b(WHO|NCI|NIH|FDA|CDC|IARC|NHS|ESMO|ASCO|AACR)\b/;
  const OFFICIAL_RE = /world health|national cancer institute|national institutes of health|food and drug|centers for disease control|cancer research uk|american cancer society|macmillan/i;
  const RESEARCH_RE = /science ?daily|medical ?xpress|eurekalert|newswise|asco post|ecancer|nature|lancet|nejm|jama|bmj|cell press|technology networks|news-medical|bioengineer|scitechdaily/i;
  function newsCat(n) {
    if (n.category && CAT_LABEL[n.category]) return n.category;
    const src = n.source || "";
    if (RESEARCH_RE.test(src)) return "research";
    if (OFFICIAL_ACRONYMS.test(src) || OFFICIAL_RE.test(src)) return "official";
    return "media";
  }
  function cleanTitle(n) {
    const t = String(n.title || "");
    if (!n.source) return t;
    const src = String(n.source).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return t.replace(new RegExp("(?:\\s+[-|–—]\\s+" + src + ")+$"), "") || t;
  }
  function initials(source) {
    const s = String(source || "?").replace(/\s*[-–|].*$/, "").trim();
    if (/^[A-Z0-9&]{2,4}$/.test(s)) return s;
    const words = s.replace(/([a-z])([A-Z])/g, "$1 $2").split(/[^A-Za-z0-9]+/).filter(Boolean);
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return (words[0] || "?").slice(0, 2).replace(/^./, (c) => c.toUpperCase());
  }

  // ---------------------------------------------------------------- clinical trial helpers
  // Studies are saved in three groups per cancer type (TRIAL_GROUPS in scripts/update_data.py). `status` has the
  // recruitment status keys that ClinicalTrials.gov's search page uses for the same group.
  const TRIAL_GROUPS = [
    { id: "new", key: "newTrials", label: "New studies", icon: "sparkles", status: "not rec enr", one: "new study", many: "new studies" },
    { id: "recruiting", key: "trials", label: "Recruiting now", icon: "activity", status: "rec", one: "recruiting study", many: "recruiting studies" },
    { id: "ongoing", key: "ongoingTrials", label: "Ongoing studies", icon: "calendar", status: "act", one: "ongoing study", many: "ongoing studies" },
  ];
  const ALL_CANCERS_QUERY = "cancer"; // the search behind the site-wide totals (ALL_CANCERS_QUERY in update_data.py)
  const COMPLETION_HELP = "When the last participant is examined for the study's main question. Results usually follow later.";
  // Indexed instead of the status itself so that a search for "recruiting" does not find "Active, not recruiting".
  const STATUS_WORDS = { "Active, not recruiting": "active ongoing", "Not yet recruiting": "upcoming" };
  const records = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []);
  const trialKey = (t) => t.nctId || t.url || t.title;
  const trialUpdated = (t) => /^\d{4}-\d{2}(?:-\d{2})?$/.test(t.updated || "") ? t.updated : "";
  // Studies first posted on ClinicalTrials.gov on or after this date count as new.
  function newSince() {
    const s = String(state.updates.newTrialsSince || "");
    return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "";
  }
  // ClinicalTrials.gov's own search for a group of interventional studies, e.g. those first posted since newSince().
  function trialsGroupSearch(q, g) {
    const since = g.id === "new" ? newSince() : "";
    return "https://clinicaltrials.gov/search?cond=" + encodeURIComponent(q) + "&aggFilters=status:" + g.status.replace(/ /g, "%20") +
      ",studyType:int" + (since ? "&firstPost=" + since + "_" : "");
  }
  function trialIntro(g) {
    if (g.id === "new") {
      return (newSince() ? "First posted on ClinicalTrials.gov since " + fmtDate(newSince()) : "Recently posted on ClinicalTrials.gov") +
        ", open or about to open to participants.";
    }
    if (g.id === "recruiting") return "Recently updated studies looking for participants now.";
    return "Enrollment has closed. Participants are being treated or followed up, and results usually come after the primary completion date.";
  }
  // Every saved study once, with the cancer types and groups it is listed under.
  function collectTrials() {
    const map = new Map();
    for (const c of state.cancers) {
      const u = state.updates.byType[c.id] || {};
      for (const g of TRIAL_GROUPS) {
        for (const t of records(u[g.key])) {
          const k = trialKey(t);
          if (!map.has(k)) map.set(k, { t, types: [], groups: new Set() });
          const e = map.get(k);
          if (trialUpdated(t) > trialUpdated(e.t)) e.t = t;
          if (!e.types.includes(c.id)) e.types.push(c.id);
          e.groups.add(g.id);
        }
      }
    }
    return [...map.values()];
  }

  // Ages such as "18 to 75 years", "12 months to 21 years" or "up to 18 years", as years: [from, before].
  const AGE_UNITS = { year: 1, month: 1 / 12, week: 7 / 365.25, day: 1 / 365.25, hour: 1 / (24 * 365.25), minute: 1 / (60 * 24 * 365.25) };
  function ageRange(ages) {
    const text = String(ages || "").toLowerCase();
    const found = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(year|month|week|day|hour|minute)?/g)];
    if (!found.length) return [0, Infinity];
    const last = found[found.length - 1][2] || "year";
    const from = (m) => m[1] * AGE_UNITS[m[2] || last];
    const before = (m) => (Number(m[1]) + 1) * AGE_UNITS[m[2] || last]; // "75 years" lasts until the 76th birthday
    if (found.length > 1) return [from(found[0]), before(found[1])];
    return /up to|younger/.test(text) ? [0, before(found[0])] : /older|and over/.test(text) ? [from(found[0]), Infinity] : [from(found[0]), before(found[0])];
  }
  const NO_PHASE = "No phase listed";
  const trialPhases = (t) => { const p = prettyPhase(t.phase).split(/\s*[,/]\s*/).filter(Boolean); return p.length ? p : [NO_PHASE]; };
  const NO_FILTER = { type: "", country: "", phase: "", status: "", age: "" };
  // `e` is a study with the cancer types it is listed under: { t, types }.
  function trialMatches(e, f) {
    if (f.type && !e.types.includes(f.type)) return false;
    if (f.country && !strings(e.t.countries).includes(f.country)) return false;
    if (f.phase && !trialPhases(e.t).includes(f.phase)) return false;
    if (f.status && e.t.status !== f.status) return false;
    if (f.age === "") return true;
    const [from, before] = ageRange(e.t.ages);
    return from < f.age + 1 && before > f.age; // someone aged 12 can be anything from 12 to almost 13
  }
  const CT_STATUS = { Recruiting: "rec", "Not yet recruiting": "not", "Enrolling by invitation": "enr", "Active, not recruiting": "act" };
  const CT_PHASE = { "Early Phase 1": "0", "Phase 1": "1", "Phase 2": "2", "Phase 3": "3", "Phase 4": "4" };
  // ClinicalTrials.gov's own search with the reader's choices filled in; recruiting studies unless a status is chosen.
  function filteredTrialsSearch(q, f) {
    const agg = ["status:" + (CT_STATUS[f.status] || "rec"), CT_PHASE[f.phase] ? "phase:" + CT_PHASE[f.phase] : "", "studyType:int"].filter(Boolean);
    const params = { cond: q, aggFilters: agg.join(",") };
    if (f.country) Object.assign(params, { locStr: f.country, country: f.country });
    if (f.age !== "") params.ageRange = f.age + "y_" + f.age + "y";
    return "https://clinicaltrials.gov/search?" + new URLSearchParams(params);
  }

  // ---------------------------------------------------------------- saved items (this device only)
  const SAVED_KEY = "beat-it-saved";
  const ASKED_KEY = "beat-it-asked";
  function readList(key) {
    try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : []; } catch (_) { return []; }
  }
  function writeList(key, list) {
    try { localStorage.setItem(key, JSON.stringify(list)); return true; } catch (_) { return false; }
  }
  const savedItems = () => readList(SAVED_KEY).filter((x) => x && typeof x.id === "string" && typeof x.title === "string" && SAVED_KINDS[x.kind]);
  const SAVED_KINDS = { type: "Cancer types", trial: "Clinical trials", paper: "Research papers" };
  const saveable = new Map(); // what each Save button on the page stands for
  const comparable = new Map();
  function saveButton(item) {
    saveable.set(item.id, item);
    const on = savedItems().some((x) => x.id === item.id);
    return el("button", { type: "button", class: "mini js-only", "data-action": "save", "data-id": item.id, "aria-pressed": on ? "true" : "false", "aria-label": "Save " + item.title },
      icon("bookmark"), el("span", null, on ? "Saved" : "Save"));
  }
  function trialRecord(t) {
    const copy = Object.assign({}, t);
    delete copy.summary; // the list only needs the facts
    return { id: "trial:" + trialKey(t), kind: "trial", title: t.title, url: t.url, trial: copy };
  }
  function toggleSaved(id) {
    const list = savedItems();
    const had = list.some((x) => x.id === id);
    if (!had && !saveable.has(id)) return; // prerendered button, data not loaded yet
    const next = had ? list.filter((x) => x.id !== id) : list.concat(saveable.get(id));
    if (!writeList(SAVED_KEY, next)) { setStatus("This browser does not allow saving on this device.", true); return; }
    syncSavedUI();
    setStatus(had ? "Removed from your saved items." : "Saved on this device. See “Saved” on the home page.");
  }
  function syncSavedUI() {
    const saved = new Set(savedItems().map((x) => x.id));
    $$('button[data-action="save"]').forEach((b) => {
      const on = saved.has(b.getAttribute("data-id"));
      b.setAttribute("aria-pressed", on ? "true" : "false");
      $("span", b).textContent = on ? "Saved" : "Save";
    });
    const box = state.ready && $("#saved-list");
    if (box) {
      const inside = box.contains(doc.activeElement);
      box.replaceChildren(...savedContent());
      if (inside) $("#saved-h").focus(); // the button that had focus is gone
    }
  }
  function savedContent() {
    const list = savedItems();
    if (!list.length) return [el("p", { class: "empty" }, "Nothing saved yet. Use the Save buttons on cancer types, trials and papers.")];
    return Object.keys(SAVED_KINDS).map((kind) => {
      const items = list.filter((x) => x.kind === kind);
      if (!items.length) return null;
      return el("div", { class: "card" }, el("h3", null, SAVED_KINDS[kind]), el("ul", { class: "items" }, items.map((x) => {
        if (kind === "trial") {
          const current = state.trials.find((e) => "trial:" + trialKey(e.t) === x.id);
          const li = trialItem(current ? current.t : Object.assign({}, x.trial, { title: x.title, url: x.url }));
          if (!current) li.append(el("p", { class: "meta" }, "No longer in this site's weekly list. These details are from when you saved it, so check the link for its current status."));
          return li;
        }
        saveable.set(x.id, x);
        const type = kind === "type" && state.byId[x.id.slice(5)];
        return el("li", null, type ? el("a", { class: "title", href: typeHref(type.id) }, type.name) : extLink(x.url, x.title, "title"),
          el("div", { class: "row-tools" }, saveButton(x)));
      })));
    }).filter(Boolean);
  }

  // ---------------------------------------------------------------- compare two trials
  function compareButton(t) {
    const key = trialKey(t);
    comparable.set(key, t);
    return el("button", { type: "button", class: "mini js-only", "data-action": "compare", "data-id": key,
      "aria-pressed": state.compare.some((x) => trialKey(x) === key) ? "true" : "false", "aria-label": "Compare " + t.title }, icon("grid"), el("span", null, "Compare"));
  }
  let compareBarObserver;
  function syncCompareBarLayout(bar) {
    const active = !bar.hidden;
    doc.body.classList.toggle("compare-active", active);
    doc.documentElement.classList.toggle("compare-active", active);
    doc.documentElement.style.setProperty("--compare-bar-height", `${active ? bar.getBoundingClientRect().height : 0}px`);
  }
  function setCompare(list) {
    state.compare = list;
    const keys = list.map(trialKey);
    $$('button[data-action="compare"]').forEach((b) => b.setAttribute("aria-pressed", keys.includes(b.getAttribute("data-id")) ? "true" : "false"));
    let bar = $("#compare-bar");
    if (!bar) {
      bar = el("div", { id: "compare-bar", class: "compare-bar", role: "region", "aria-label": "Compare trials" },
        el("span", { "aria-live": "polite" }),
        el("button", { type: "button", class: "btn primary", "data-action": "compare-open" }, "Compare side by side"),
        el("button", { type: "button", class: "btn", "data-action": "compare-clear" }, "Clear"));
      doc.body.append(bar);
      if (typeof ResizeObserver !== "undefined") {
        compareBarObserver = new ResizeObserver(() => syncCompareBarLayout(bar));
        compareBarObserver.observe(bar);
      }
    }
    bar.hidden = !list.length;
    $("span", bar).textContent = list.length === 1 ? "1 trial chosen. Choose one more to compare." : list.length ? "2 trials chosen." : "";
    $('[data-action="compare-open"]', bar).hidden = list.length < 2;
    syncCompareBarLayout(bar);
  }
  function toggleCompare(key) {
    const t = comparable.get(key);
    if (!t) return;
    const rest = state.compare.filter((x) => trialKey(x) !== key);
    setCompare(rest.length < state.compare.length ? rest : rest.slice(-1).concat(t)); // a third choice replaces the oldest
  }
  function openCompare() {
    const [a, b] = state.compare;
    if (!b) return;
    const people = (t) => (Number.isInteger(t.enrollment) && t.enrollment > 0 ? t.enrollment.toLocaleString("en-US") + (t.enrollmentEstimated ? " planned" : " enrolled") : "");
    const when = (d, estimated) => (d ? fmtDate(d) + (estimated ? " (estimated)" : "") : "");
    const rows = [
      ["Status", (t) => t.status], ["Phase", (t) => prettyPhase(t.phase)], ["Testing", (t) => strings(t.tests).join(", ")],
      ["Eligible ages", (t) => (t.ages === "" ? "No age limit listed" : t.ages)], ["Eligible sex", (t) => (t.sex === "" ? "Any" : t.sex)], ["Countries", (t) => strings(t.countries).join(", ")],
      ["Sites", (t) => (Number.isInteger(t.sites) && t.sites > 0 ? t.sites : "")], ["Sponsor", (t) => t.sponsor], ["Participants", people],
      ["Start", (t) => when(t.start, t.startEstimated)], ["Primary completion", (t) => when(t.completion, t.completionEstimated)],
      ["First posted", (t) => fmtDate(t.posted)], ["Last updated", (t) => fmtDate(t.updated)],
    ];
    const cell = (v) => el("td", { role: "cell" }, v || el("span", { class: "meta" }, "Not listed"));
    const dialog = el("dialog", { id: "compare", class: "compare", "aria-labelledby": "compare-h" },
      el("h2", { id: "compare-h", tabindex: "-1", autofocus: "" }, "Compare two trials"),
      el("div", { class: "table-wrap", tabindex: "0", role: "region", "aria-labelledby": "compare-h" }, el("table", { class: "compare-table", role: "table" }, // roles stay when phones lay the rows out as a grid
        el("thead", { role: "rowgroup" }, el("tr", { role: "row" }, el("td", { role: "cell" }), [a, b].map((t) => el("th", { scope: "col", role: "columnheader" }, extLink(t.url, t.title), el("span", { class: "meta" }, t.nctId))))),
        el("tbody", { role: "rowgroup" }, rows.map(([label, get]) => el("tr", { role: "row" }, el("th", { scope: "row", role: "rowheader" }, label), cell(get(a)), cell(get(b))))))),
      el("p", { class: "meta" }, "From ClinicalTrials.gov. The full eligibility rules are on each study's page; the study team decides who can join."),
      el("button", { type: "button", class: "btn", "data-action": "compare-close" }, "Close"));
    dialog.addEventListener("close", () => dialog.remove());
    doc.body.append(dialog);
    dialog.showModal();
  }

  // ---------------------------------------------------------------- search engine
  const STOP = new Set(["a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does", "for", "from", "how",
    "i", "in", "is", "it", "me", "my", "of", "on", "or", "the", "to", "what", "when", "where", "which", "who",
    "why", "with", "about", "any", "there", "new", "latest", "best", "your", "you", "should", "get", "will"]);
  const BRITISH = [[/tumour/g, "tumor"], [/leukaem/g, "leukem"], [/oesophag/g, "esophag"], [/paediatr/g, "pediatr"],
    [/haem/g, "hem"], [/anaem/g, "anem"], [/oestr/g, "estr"], [/colour/g, "color"], [/centre/g, "center"], [/foetal/g, "fetal"]];
  // Null prototype so query words such as "constructor" don't match inherited Object properties.
  const SYN = Object.assign(Object.create(null), {
    chemo: ["chemotherapy"], immuno: ["immunotherapy"], radiotherapy: ["radiation"], radiation: ["radiotherapy"],
    bowel: ["colorectal", "colon"], colon: ["colorectal"], rectal: ["colorectal"], rectum: ["colorectal"],
    skin: ["melanoma"], blood: ["leukemia", "lymphoma", "myeloma"], kidney: ["renal"], renal: ["kidney"],
    stomach: ["gastric"], gastric: ["stomach"], womb: ["uterine", "endometrial"], uterus: ["uterine"], endometrial: ["uterine"],
    cervix: ["cervical"], ovary: ["ovarian"], ovaries: ["ovarian"], pancreas: ["pancreatic"], prostrate: ["prostate"],
    esophagus: ["esophageal"], gullet: ["esophageal"], throat: ["head", "esophageal"], mouth: ["oral", "head"],
    brain: ["glioma", "glioblastoma"], bone: ["sarcoma", "myeloma"], kids: ["childhood", "pediatric", "children"],
    children: ["childhood", "pediatric"], child: ["childhood", "pediatric"], pediatric: ["childhood"],
    drug: ["medicine", "medicines"], drugs: ["medicine", "medicines"], medication: ["medicine"], medications: ["medicine"],
    meds: ["medicine"], study: ["trial", "studies"], studies: ["trial", "trials"], tumor: ["cancer"], tumors: ["cancer"],
    experiment: ["trial", "study"], experiments: ["trial", "study"], experimental: ["trial"],
    carcinoma: ["cancer"], liver: ["hepatocellular"], hcc: ["hepatocellular", "liver"], nsclc: ["nonsmall"],
    tnbc: ["triplenegative"], hpv: ["papillomavirus"], mammogram: ["mammography"], mammograms: ["mammography"],
    pap: ["cytology", "smear"], cart: ["car"], symptom: ["symptoms", "signs"], signs: ["symptoms"],
    treat: ["treatment", "therapy"], treatments: ["treatment", "therapy"], therapy: ["treatment"],
    vaccine: ["vaccines", "vaccination"], gene: ["genetic", "mutation"], genetic: ["inherited", "gene", "mutation"],
    hereditary: ["inherited", "genetic"], screen: ["screening"], test: ["screening", "testing"], tests: ["screening", "test"],
    adc: ["antibodydrug", "conjugate"], adcs: ["antibodydrug", "conjugate"], lymph: ["lymphoma"], marrow: ["myeloma", "leukemia"],
    bispecific: ["bispecifics"], bispecifics: ["bispecific"],
  });
  const KINDS = ["Cancer type", "Medicine", "Approval", "Treatment", "Question", "Research", "Clinical trial", "News"];
  const KIND_ORDER = Object.fromEntries(KINDS.map((k, i) => [k, i]));
  const KIND_WEIGHT = { "Cancer type": 2, Medicine: 1.5, Approval: 1.5, Treatment: 1, Question: 1 };
  const KIND_ICON = { "Cancer type": "ribbon", Medicine: "pill", Approval: "sparkles", Treatment: "heart", Question: "help",
    Research: "book", "Clinical trial": "flask", News: "news" };

  function fold(s) {
    let t = String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    for (const [re, rep] of BRITISH) t = t.replace(re, rep);
    return t;
  }
  // Splits text into searchable words; hyphenated terms are indexed whole ("pdl1") and by part ("pd", "l1").
  function words(s) {
    const out = [];
    for (let raw of fold(s).split(/[^a-z0-9α-ω'’\-\/]+/)) {
      raw = raw.replace(/^[-\/'’]+|[-\/'’]+$/g, "");
      if (!raw) continue;
      if (/[-\/'’]/.test(raw)) {
        const parts = raw.split(/[-\/'’]+/).filter(Boolean);
        out.push({ whole: parts.join(""), parts });
      } else out.push({ whole: raw, parts: null });
    }
    return out;
  }
  function indexTokens(s) {
    const out = [];
    for (const w of words(s)) {
      out.push(w.whole);
      if (w.parts) out.push(...w.parts);
    }
    return out.filter((t) => !STOP.has(t));
  }
  const hasPrefix = (t) => state.vocabKeys.some((w) => w.startsWith(t));
  const inVocab = (t) => state.vocab.has(t) || (t.length >= 3 && hasPrefix(t));
  function queryTokens(q) {
    const out = [];
    for (const w of words(q)) {
      if (!w.parts || inVocab(w.whole)) out.push(w.whole);
      else out.push(...w.parts);
    }
    return out.filter((t) => !STOP.has(t));
  }

  // Optimal string alignment distance with an early exit once `max` is exceeded.
  function editDistance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev2 = null, prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let best = i;
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
        cur.push(v);
        if (v < best) best = v;
      }
      if (best > max) return max + 1;
      prev2 = prev;
      prev = cur;
    }
    return prev[b.length];
  }
  function closestWord(t) {
    if (t.length < 4 || /\d/.test(t)) return null;
    const max = t.length <= 6 ? 1 : 2;
    let best = null, bestD = max + 1, bestF = 0;
    for (const w of state.vocabKeys) {
      if (w.length < 3 || Math.abs(w.length - t.length) > max) continue;
      const d = editDistance(t, w, max);
      const f = state.vocab.get(w);
      if (d < bestD || (d === bestD && f > bestF)) { best = w; bestD = d; bestF = f; }
    }
    return bestD <= max ? best : null;
  }

  // "brca1" also matches a search for "brca": gene and biomarker names often end in a number.
  function withStems(tokens) {
    const set = new Set(tokens);
    for (const t of tokens) {
      const stem = t.replace(/\d+$/, "");
      if (stem !== t && stem.length >= 3 && !/\d/.test(stem)) set.add(stem);
    }
    return set;
  }
  function addDoc(d) {
    d.types = d.types || [];
    d.titleFold = fold(d.title);
    d.titleTokens = indexTokens(d.title);
    d.textTokens = indexTokens(d.text || "");
    d.titleSet = withStems(d.titleTokens);
    d.textSet = withStems(d.textTokens);
    d.longTitle = d.titleTokens.length > 8; // paper and trial titles: a single word match means less
    for (const t of new Set(d.titleTokens.concat(d.textTokens))) state.vocab.set(t, (state.vocab.get(t) || 0) + 1);
    state.docs.push(d);
  }

  function buildIndex() {
    state.docs = [];
    state.vocab = new Map();
    // The same medicine or treatment is listed for many cancer types: index each once.
    const medicines = new Map();
    const treatments = new Map();
    const group = (map, name, entry) => {
      const key = fold(name);
      if (!map.has(key)) map.set(key, { title: name, entries: [] });
      map.get(key).entries.push(entry);
    };
    const typeNames = (c) => [c.name, c.aliases.join(" ")].join(" ");
    for (const c of state.cancers) {
      const names = typeNames(c);
      addDoc({ kind: "Cancer type", title: c.name, href: typeHref(c.id), types: [c.id], desc: c.summary,
        text: [c.aliases, c.summary, c.symptoms, c.riskFactors, c.screening, c.treatments, c.group,
          c.medicines.map((m) => m.name), "symptoms signs risk factors causes screening early detection treatment options"].flat().join(" ") });
      for (const m of c.medicines) group(medicines, m.name, { type: c.id, use: m.use, names });
      for (const t of c.treatments) group(treatments, t, { type: c.id, names });
      for (const a of state.approvals) {
        if (a.types[0] !== c.id) continue;
        addDoc({ kind: "Approval", title: a.drug, href: typeHref(c.id, "approvals"), types: a.types,
          desc: [fmtDate(a.date), regulator(a), a.text].filter(Boolean).join(" · "),
          text: [a.text, a.source, a.types.map((id) => typeNames(state.byId[id])), "approval approved fda new"].flat().join(" ") });
      }
      const u = state.updates.byType[c.id] || {};
      for (const r of u.research || []) {
        addDoc({ kind: "Research", title: r.title, url: r.url, types: [c.id], desc: [r.kind, r.journal, fmtDate(r.date)].filter(Boolean).join(" · "),
          text: [r.kind, r.journal, names, "research study paper"].join(" ") });
      }
    }
    // A study can be listed for several cancer types and in more than one group: index it once.
    for (const e of state.trials) {
      const t = e.t;
      const tests = strings(t.tests);
      addDoc({ kind: "Clinical trial", title: t.title, url: t.url, types: e.types,
        desc: [t.nctId, prettyPhase(t.phase), t.status, tests.length ? "testing " + tests.join(", ") : "", t.ages ? "ages " + t.ages : ""].filter(Boolean).join(" · "),
        text: [t.nctId, t.phase, STATUS_WORDS[t.status] || t.status, tests, t.sponsor, strings(t.countries),
          e.types.map((id) => typeNames(state.byId[id])), "clinical trial research study"].flat().join(" ") });
    }
    for (const m of medicines.values()) {
      const types = [...new Set(m.entries.map((e) => e.type))];
      const one = types.length === 1;
      addDoc({ kind: "Medicine", title: m.title, href: one ? typeHref(types[0], "medicines") : searchHref(m.title), types,
        desc: one ? m.entries.map((e) => e.use).join(" · ") : "", uses: one ? null : m.entries,
        text: m.entries.map((e) => e.use + " " + e.names).join(" ") + " medicine drug" });
    }
    for (const t of treatments.values()) {
      const types = [...new Set(t.entries.map((e) => e.type))];
      const one = types.length === 1 ? state.byId[types[0]] : null;
      addDoc({ kind: "Treatment", title: t.title, href: one ? typeHref(one.id, "overview") : searchHref(t.title), types,
        desc: "Treatment option for " + (one ? one.name.charAt(0).toLowerCase() + one.name.slice(1) : types.length + " cancer types"),
        text: t.entries.map((e) => e.names).join(" ") + " treatment" });
    }
    for (const f of state.faq) {
      addDoc({ kind: "Question", title: f.q, href: "./#faq-" + slug(f.q), url: f.link, desc: f.a, text: f.a });
    }
    for (const n of state.updates.news || []) {
      addDoc({ kind: "News", title: cleanTitle(n), url: n.url, types: n.types || [],
        desc: [n.source, fmtDate(n.date)].filter(Boolean).join(" · "), text: [n.summary, n.source, "news"].join(" ") });
    }
    state.vocabKeys = Array.from(state.vocab.keys());
  }

  function mentionedTypes(q) {
    const low = fold(q);
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return state.cancers.filter((c) => [c.name.split("(")[0].trim(), c.id.replace("-", " "), ...c.aliases]
      .some((n) => n.length >= 3 && new RegExp("\\b" + esc(fold(n)) + "\\b").test(low))).map((c) => c.id);
  }

  function matchScore(d, alts, prefixMin) {
    let best = 0;
    for (const t of alts) {
      if (d.titleSet.has(t)) return d.longTitle ? 4 : 6;
      if (d.textSet.has(t)) best = Math.max(best, 3);
      if (t.length >= prefixMin) {
        if (best < 4 && d.titleTokens.some((w) => w.startsWith(t))) best = d.longTitle ? 3 : 4;
        else if (best < 2 && d.textTokens.some((w) => w.startsWith(t))) best = 2;
      }
    }
    return best;
  }

  // live=true is used while typing: the last word is treated as a prefix and not spell-corrected.
  function runSearch(q, live) {
    const toks = queryTokens(q);
    const empty = { results: [], corrected: "", re: null };
    if (!toks.length) return empty;
    let changed = false;
    const fixed = [];
    const groups = toks.map((t, i) => {
      const last = live && i === toks.length - 1;
      const alts = new Set([t]);
      if (t.length >= 5 && t.endsWith("ies")) alts.add(t.slice(0, -3) + "y");
      if (t.length >= 4 && t.endsWith("s") && !t.endsWith("ss")) alts.add(t.slice(0, -1));
      for (const s of SYN[t] || []) alts.add(s);
      let shown = t;
      if (!last && ![...alts].some(inVocab)) {
        const fix = closestWord(t);
        if (fix) { alts.add(fix); shown = fix; changed = true; }
      }
      fixed.push(shown);
      return { alts: [...alts], prefixMin: last ? 2 : 3 };
    });
    const phrase = fold(q).replace(/\s+/g, " ").trim();
    const typeHits = new Set(mentionedTypes(q));
    const scored = [];
    for (const d of state.docs) {
      let score = 0;
      let ok = true;
      for (const g of groups) {
        const s = matchScore(d, g.alts, g.prefixMin);
        if (!s) { ok = false; break; }
        score += s;
      }
      if (!ok) continue;
      if (phrase.includes(" ") && d.titleFold.includes(phrase)) score += d.longTitle ? 4 : 8;
      if (d.titleFold === phrase) score += 6;
      else if (groups.length === 1 && d.titleTokens.length === 1 && groups[0].alts.includes(d.titleTokens[0])) score += 6; // "chemo" → Chemotherapy
      if (d.types.some((id) => typeHits.has(id))) score += 2;
      if (d.kind === "Cancer type" && typeHits.has(d.types[0])) score += 6;
      score += KIND_WEIGHT[d.kind] || 0;
      scored.push({ d, score });
    }
    scored.sort((a, b) => b.score - a.score || KIND_ORDER[a.d.kind] - KIND_ORDER[b.d.kind]);
    const terms = new Set();
    groups.forEach((g) => g.alts.forEach((t) => { if (t.length >= 2) terms.add(t); }));
    const esc = [...terms].sort((a, b) => b.length - a.length).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return {
      results: scored.map((r) => r.d),
      corrected: changed ? fixed.join(" ") : "",
      re: esc.length ? new RegExp("\\b(?:" + esc.join("|") + ")", "gi") : null,
    };
  }

  function highlight(text, re) {
    const s = String(text || "");
    if (!re) return s;
    const frag = doc.createDocumentFragment();
    let last = 0;
    for (const m of s.matchAll(re)) {
      if (m.index > last) frag.append(s.slice(last, m.index));
      frag.append(el("mark", null, m[0]));
      last = m.index + m[0].length;
    }
    if (last < s.length) frag.append(s.slice(last));
    return frag;
  }

  // ---------------------------------------------------------------- shared view parts
  function typeTag(id) {
    const c = state.byId[id];
    return c ? el("a", { class: "tag", href: typeHref(id), "data-accent": id }, c.name) : null;
  }
  const bullets = (arr) => el("ul", { class: "list" }, arr.map((x) => el("li", null, x)));
  function card(title, ic, ...content) {
    return el("section", { class: "card reveal" }, el("h3", null, el("span", { class: "card-ico" }, icon(ic)), title), ...content);
  }
  function section(id, ic, kicker, title, desc, aside, ...content) {
    return el("section", { class: "section", id, "aria-labelledby": id + "-h" },
      el("div", { class: "section-head" },
        el("div", null, el("span", { class: "kicker" }, icon(ic), kicker), el("h2", { id: id + "-h" }, title), desc ? el("p", null, desc) : null),
        aside),
      ...content);
  }
  // Every approval names the regulator and where its decision applies.
  const REGULATORS = { FDA: "FDA (United States)", EMA: "EMA (European Union)", MHRA: "MHRA (United Kingdom)" };
  const regulator = (a) => REGULATORS[a.source] || a.source || host(a.url);
  // First EU authorisation of the medicines in an FDA approval.
  function euStatus(a) {
    const meds = state.ema.medicines || {};
    const brands = [...String(a.drug).matchAll(/\(([^)]+)\)/g)].map((m) => m[1]);
    if (!brands.length) brands.push(a.drug);
    return el("p", { class: "meta eu" }, el("b", null, "EMA (European Union): "), brands.map((brand, i) => {
      const m = Object.prototype.hasOwnProperty.call(meds, brand) ? meds[brand] : null;
      const name = m && m.name ? m.name + " (" + brand + " in the US)" : brand;
      const text = !m ? brand + " not checked"
        : m.note ? name + " " + m.note
        : m.date ? name + " first authorised " + fmtDate(m.date) + (m.conditional ? " (conditional at first)" : "")
          : "no authorisation found for " + brand;
      return [i ? "; " : "", m && m.url ? extLink(m.url, text) : text];
    }));
  }
  const euNote = () => (state.ema.checked ? el("p", { class: "meta" }, "EU dates are when a medicine was first authorised in the EU for any use, looked up " + fmtDate(state.ema.checked) +
    ". The uses allowed in the EU can differ from the FDA approval shown, and other countries, including the UK, decide separately.") : null);

  // Hand-reviewed content older than this gets a warning. Compared with today's date, not the data's.
  const REVIEW_MAX_DAYS = 180;
  function reviewLine(c) {
    const d = parseDate(c.reviewed);
    const stale = !d || (Date.now() - d) / 864e5 > REVIEW_MAX_DAYS;
    return el("div", { class: "review-line" + (stale ? " notice stale" : "") },
      el("p", null, el("b", null, d ? "Last reviewed " + fmtDate(c.reviewed) + "." : "Review date unknown."), " ",
        stale ? ["This page is overdue for review, so screening advice, medicines and approvals may have changed. Check ", extLink(c.nci, "the NCI overview"), " or ask your care team."]
          : "FDA approvals after this date may not be listed yet."));
  }
  function reportHref(page, part, path) {
    return REPO + "/issues/new?" + new URLSearchParams({ title: "Content error: " + page + (part ? " – " + part : ""),
      body: "Page: " + new URL(path, SITE).href + "\nSection: " + (part || "whole page") + "\n\nWhat is wrong?\n\n\nA source for the correct information (link):\n\n\n" +
        "This report is public. Please do not include personal or health details." });
  }
  const reportLink = (page, part, path) => el("p", { class: "report" }, el("a", { href: reportHref(page, part, path), target: "_blank", rel: "noopener noreferrer",
    title: "Opens a public GitHub issue (needs a GitHub account)" }, icon("flag"), "Report an error", el("span", { class: "sr-only" }, " in " + part)));

  // Definitions of the glossary terms used in a section's text.
  function termsUsed(texts) {
    const text = texts.filter(Boolean).join(" \n ");
    const used = (state.guide.glossary || []).filter((g) => new RegExp("\\b(?:" + g.match + ")", "i").test(text));
    return used.length ? el("details", { class: "terms" }, el("summary", null, "What do these terms mean?"), glossaryList(used)) : null;
  }
  const glossaryList = (terms) => el("dl", { class: "glossary" }, terms.map((g) => el("div", null, el("dt", null, g.term),
    el("dd", null, g.text, " ", extLink(g.url, "Source: " + g.source, "src-link", true)))));

  // Screening advice always says whose it is and where it applies.
  function screeningCard(c) {
    const info = (state.guide.screening || {})[c.id] || {};
    const own = c.screeningSource || info.source;
    return card("Screening & early detection", "scan", el("p", null, c.screening),
      own ? el("p", { class: "meta" }, el("b", null, own.country || "United States"), " · ", extLink(own.url, "Source: " + own.name, "src-link", true))
        : el("p", { class: "meta" }, "General information, not the advice of a named guideline body or country. Ask your doctor what is offered where you live."),
      (info.elsewhere || []).length ? el("ul", { class: "list" }, info.elsewhere.map((x) => el("li", null, el("b", null, x.where + ": "), x.text, " ", extLink(x.url, "Source: " + x.source, "src-link", true)))) : null);
  }
  function stagingCard(c) {
    const s = (state.guide.staging || {})[c.id];
    return s ? card("Stages & grades", "chart", el("p", null, s.text), el("p", { class: "meta" }, extLink(s.url, "Source: " + s.source, "src-link", true))) : null;
  }
  // Works without JavaScript too: the boxes can be ticked and printed, they just aren't remembered.
  function questionList(groups) {
    const asked = readList(ASKED_KEY);
    return el("div", { class: "two-col" }, groups.map((g) => card(g.title, "help", el("ul", { class: "checklist" }, g.items.map((x) => {
      const box = el("input", { type: "checkbox", value: x.id, checked: asked.includes(x.id) });
      return el("li", null, el("label", null, box, el("span", null, x.q)));
    })))));
  }

  // Listens on the document so ticks on the prerendered list are remembered before the data has loaded.
  function onTick(e) {
    const box = e.target;
    if (!box.matches(".checklist input")) return;
    const rest = readList(ASKED_KEY).filter((id) => id !== box.value);
    writeList(ASKED_KEY, box.checked ? rest.concat(box.value) : rest);
  }
  function onStorage(e) {
    if (e.key === SAVED_KEY || e.key === null) syncSavedUI();
  }

  // Choices made in the prerendered filters while the data was loading.
  function earlyChoice() {
    const form = root.hasAttribute("data-ready") ? null : $(".trial-filter");
    if (!form) return null;
    const f = {};
    for (const x of $$("select, input", form)) f[x.name] = x.value;
    f.age = /^\d+(\.\d+)?$/.test(f.age) && Number(f.age) < 121 ? Math.floor(Number(f.age)) : "";
    return Object.assign({}, NO_FILTER, f);
  }

  // Filters for saved studies, plus a ClinicalTrials.gov search with the same choices. Needs JavaScript; without it
  // the full lists stay visible. `entries` are { t, types }; `query(f)` is the condition to search for.
  function trialFilters({ entries, query, initial, withType, onChange }) {
    const f = Object.assign({}, NO_FILTER, initial);
    const uniq = (get) => [...new Set(entries.flatMap(get))].filter(Boolean).sort((a, b) => a.localeCompare(b));
    const fields = [
      withType ? ["type", "Cancer type", state.cancers.map((c) => [c.id, c.name])] : null,
      ["country", "Country", uniq((e) => strings(e.t.countries)).map((x) => [x, x])],
      ["phase", "Phase", uniq((e) => trialPhases(e.t)).map((x) => [x, x])],
      ["status", "Status", uniq((e) => e.t.status).map((x) => [x, x])],
    ].filter(Boolean);
    const selects = fields.map(([key, label, options]) => {
      if (key !== "type" && f[key] && !options.some(([value]) => value === f[key])) options.push([f[key], f[key]]);
      const select = el("select", { name: key }, el("option", { value: "" }, "Any"), options.map(([value, text]) => el("option", { value, "data-label": text }, text)));
      select.value = f[key];
      if (select.selectedIndex < 0) { select.value = ""; f[key] = ""; }
      select.addEventListener("change", () => { f[key] = select.value; apply(); });
      return [key, select, el("label", { class: "field" }, el("span", null, label), select)];
    });
    const age = el("input", { type: "number", name: "age", min: "0", max: "120", step: "1", inputmode: "numeric", placeholder: "Any" });
    age.value = f.age;
    let badAge = false;
    function readAge() {
      const n = age.value === "" ? NaN : Math.floor(Number(age.value)); // 12 and a half counts as 12
      f.age = n >= 0 && n <= 120 ? n : "";
      badAge = f.age === "" && (age.value !== "" || age.validity.badInput);
      if (badAge) age.setAttribute("aria-invalid", "true"); else age.removeAttribute("aria-invalid");
    }
    age.addEventListener("input", () => { readAge(); apply(); });
    const reset = el("button", { type: "button", class: "btn" }, "Clear filters");
    reset.addEventListener("click", () => {
      Object.assign(f, NO_FILTER);
      selects.forEach(([, select]) => { select.value = ""; });
      age.value = "";
      readAge();
      apply();
      selects[0][1].focus();
    });
    const result = el("p", { class: "filter-result", role: "status" });
    const live = el("p", { class: "meta" });
    function apply() {
      const count = (g) => entries.filter((e) => trialMatches(e, g)).length;
      for (const [key, select] of selects) {
        for (const o of select.options) if (o.value) o.textContent = o.getAttribute("data-label") + " (" + count(Object.assign({}, f, { [key]: o.value })) + ")";
      }
      const on = Object.values(f).some((x) => x !== "");
      const noPlace = f.country ? entries.filter((e) => !strings(e.t.countries).length && trialMatches(e, Object.assign({}, f, { country: "" }))).length : 0;
      reset.hidden = !on && !badAge;
      result.textContent = (badAge ? "Age not used: enter a number from 0 to 120. " : "") + (on ? count(f) + " of the " + plural(entries.length, "study", "studies") + " saved here " + (count(f) === 1 ? "matches" : "match") + "." +
        (noPlace ? " " + noPlace + " more " + (noPlace === 1 ? "lists" : "list") + " no country yet." : "") : "");
      const words = [f.country, f.phase in CT_PHASE ? f.phase : "", f.age === "" ? "" : "age " + f.age].filter(Boolean).join(", ");
      live.replaceChildren(extLink(filteredTrialsSearch(query(f), f), "Search all " + (f.status && CT_STATUS[f.status] ? "“" + f.status + "”" : "recruiting") + " studies on ClinicalTrials.gov" + (words ? " (" + words + ")" : ""), "src-link", true));
      onChange(f, on);
    }
    const node = el("div", { class: "trial-filter" },
      el("div", { class: "filter-fields js-only", role: "group", "aria-label": "Filter studies" }, selects.map((x) => x[2]), el("label", { class: "field" }, el("span", null, "Age (years)"), age), reset),
      result, el("div", { class: "js-only" }, live,
        el("p", { class: "meta" }, "This narrows a list; it does not check whether you can join. The study team decides that from your medical details.")));
    apply();
    return node;
  }

  function pendingNotice() {
    return state.updates.generatedAt ? null
      : el("p", { class: "notice" }, "Latest research, trials and news are fetched automatically every week. The first update has not run yet — use the PubMed and ClinicalTrials.gov links to search live.");
  }
  function newsItem(n) {
    const cat = newsCat(n);
    return el("article", { class: "news-item reveal", "data-cat": cat },
      el("span", { class: "src-badge", "data-cat": cat, "aria-hidden": "true" }, initials(n.source)),
      el("div", null,
        extLink(n.url, cleanTitle(n), "title"),
        el("div", { class: "news-meta" },
          el("span", { class: "badge " + cat }, CAT_LABEL[cat]),
          n.source ? el("span", null, n.source) : null,
          n.date ? el("time", { datetime: n.date }, fmtDate(n.date)) : null),
        (n.types || []).length ? el("div", { class: "news-tags" }, n.types.map(typeTag)) : null));
  }
  // Show-more + filter state for lists of [data-cat]/[data-kind] items.
  function pagedList(container, items, step, attr) {
    let limit = step;
    let filter = "all";
    const more = el("button", { type: "button", class: "btn" }, "Show more");
    const row = el("div", { class: "more-row" }, more);
    function apply() {
      let shown = 0;
      let total = 0;
      for (const node of items) {
        const match = filter === "all" || node.getAttribute(attr) === filter;
        if (match) total++;
        const vis = match && shown < limit;
        node.hidden = !vis;
        if (vis) shown++;
      }
      row.hidden = shown >= total;
      more.textContent = "Show more (" + (total - shown) + ")";
    }
    more.addEventListener("click", () => { limit += step; apply(); });
    container.append(...items);
    apply();
    return { row, setFilter(f) { filter = f; limit = step; apply(); } };
  }
  function filterBar(label, options, onChange) {
    const bar = el("div", { class: "news-tools", role: "group", "aria-label": label },
      options.map(([value, text, count], i) => el("button", { type: "button", class: "filter", "data-value": value, "aria-pressed": i === 0 ? "true" : "false" },
        text, count != null ? el("span", { class: "count" }, count) : null)));
    bar.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-value]");
      if (!b) return;
      $$("button", bar).forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      onChange(b.getAttribute("data-value"));
    });
    return bar;
  }

  // ---------------------------------------------------------------- home
  const SOURCES = [
    ["National Cancer Institute", "https://www.cancer.gov/", "Cancer type overviews, treatment summaries and drug information (NIH)."],
    ["U.S. FDA", "https://www.fda.gov/drugs/resources-information-approved-drugs/oncology-cancerhematologic-malignancies-approval-notifications", "Official oncology and hematology approval notifications."],
    ["WHO & IARC", "https://gco.iarc.who.int/", "Global cancer statistics (GLOBOCAN) and prevention guidance."],
    ["PubMed", "https://pubmed.ncbi.nlm.nih.gov/", "Newest peer-reviewed papers for every cancer type, refreshed weekly."],
    ["ClinicalTrials.gov", "https://clinicaltrials.gov/", "New, recruiting and ongoing interventional studies with what they test, eligibility and locations, refreshed weekly."],
  ];
  const POPULAR = ["Immunotherapy", "CAR T-cell therapy", "HPV vaccine", "Lung cancer screening", "BRCA", "Antibody-drug conjugate"];

  function totals() {
    let papers = 0;
    for (const u of Object.values(state.updates.byType || {})) papers += (u.research || []).length;
    return { papers, trials: state.trials.length, news: (state.updates.news || []).length };
  }
  // A type's saved studies by group, each study only in the first group that lists it (new, recruiting, ongoing).
  function typeTrialGroups(u) {
    const groups = TRIAL_GROUPS.map((g) => records(u[g.key]));
    const latest = new Map();
    groups.flat().forEach((t) => {
      const key = trialKey(t);
      if (!latest.has(key) || trialUpdated(t) > trialUpdated(latest.get(key))) latest.set(key, t);
    });
    // collectTrials() resolves duplicate snapshots across all cancer types for the home finder.
    state.trials.forEach((e) => latest.set(trialKey(e.t), e.t));
    const seen = new Map();
    return TRIAL_GROUPS.map((g, index) => {
      const all = groups[index];
      const items = all.filter((t) => !seen.has(trialKey(t)) && seen.set(trialKey(t), g))
        .map((t) => latest.get(trialKey(t)));
      return { g, items, shownIn: all.length && !items.length ? seen.get(trialKey(all[0])) : null };
    });
  }

  function typeCard(c) {
    const u = state.updates.byType[c.id] || {};
    const fresh = (c.approvals || []).some((a) => isRecent(a.date, 12));
    const trials = typeTrialGroups(u).reduce((n, x) => n + x.items.length, 0);
    return el("article", { class: "type-card reveal", "data-type": c.id, "data-accent": c.id },
      el("div", { class: "type-top" }, el("span", { class: "card-ico" }, icon("ribbon")), el("span", { class: "go" }, icon("arrow"))),
      el("h4", null, el("a", { href: typeHref(c.id) }, c.name)),
      el("p", null, firstSentence(c.summary)),
      el("ul", { class: "pills", "aria-label": "Highlights" },
        fresh ? el("li", { class: "hot" }, "New approvals") : null,
        el("li", null, plural(c.medicines.length, "medicine group")),
        (u.research || []).length ? el("li", null, plural(u.research.length, "new paper")) : null,
        trials ? el("li", null, plural(trials, "trial")) : null));
  }

  function approvalCard(a) {
    return el("article", { class: "approval reveal", "data-accent": a.types[0] },
      el("time", { class: "approval-date", datetime: a.date }, fmtDate(a.date)),
      el("h3", null, a.drug),
      el("p", null, a.text),
      el("div", { class: "row" }, a.types.map(typeTag), a.url ? extLink(a.url, regulator(a), "src-link", true) : regulator(a)),
      euStatus(a));
  }

  // A type's approvals, newest first. Not paged, so search results that link here always land on a visible item.
  function timeline(approvals) {
    return el("div", { class: "card reveal" }, el("ol", { class: "timeline" }, approvals.map((a) => el("li", null,
      el("time", { datetime: a.date }, fmtDate(a.date)),
      el("p", null, a.drug),
      el("div", { class: "meta" }, a.text, " ", a.url ? extLink(a.url, regulator(a), "src-link", true) : regulator(a)), euStatus(a)))));
  }
  function feedLink(href, what) {
    return el("a", { class: "feed-link", href, type: "application/atom+xml", title: "Follow " + what + " in a feed reader (Atom)" }, icon("rss"), "RSS feed");
  }
  // Share and print work on prerendered pages before the data loads; hidden when JavaScript is off.
  function pageTools() {
    return el("div", { class: "page-tools js-only" },
      el("button", { type: "button", class: "tool", "data-action": "share" }, icon("share"), el("span", null, "Share")),
      el("button", { type: "button", class: "tool", "data-action": "print" }, icon("print"), el("span", null, "Print")));
  }
  const rowTools = (...buttons) => el("div", { class: "row-tools" }, buttons);
  function researchItem(r) {
    const pmc = pmcHref(r.pmc);
    return el("li", null, extLink(r.url, r.title, "title"),
      el("div", { class: "meta" },
        r.kind ? el("span", { class: "badge paper" }, r.kind) : null,
        r.journal ? el("span", null, r.journal) : null,
        r.date ? el("span", null, "· " + fmtDate(r.date)) : null,
        pmc ? extLink(pmc, "Free full text", "src-link", true) : null),
      rowTools(saveButton({ id: "paper:" + r.url, kind: "paper", title: r.title, url: r.url })));
  }
  function trialItem(t, opts) {
    const o = opts || {};
    const countries = strings(t.countries);
    const where = countries.slice(0, 3).join(", ") + (countries.length > 3 ? " +" + (countries.length - 3) + " more" : "");
    const sites = Number.isInteger(t.sites) && t.sites > 0 ? plural(t.sites, "site") : "";
    const tests = strings(t.tests);
    const details = [
      t.ages ? el("span", null, "Ages " + t.ages) : null,
      t.sex ? el("span", null, t.sex + " only") : null,
      countries.length ? el("span", { class: "where", title: countries.join(", ") }, icon("pin"), where + (sites ? " · " + sites : "")) : null,
    ].filter(Boolean);
    const when = (date, estimated) => (date ? fmtDate(date) + (estimated ? " (estimated)" : "") : "");
    const fact = (label, value, title) => (value ? el("span", { title }, el("b", null, label + ": "), value) : null);
    const facts = [
      fact("Sponsor", typeof t.sponsor === "string" ? t.sponsor : ""),
      fact("Participants", Number.isInteger(t.enrollment) && t.enrollment > 0
        ? t.enrollment.toLocaleString("en-US") + (t.enrollmentEstimated ? " planned" : " enrolled") : ""),
      fact("Start", when(t.start, t.startEstimated)),
      fact("Primary completion", when(t.completion, t.completionEstimated), COMPLETION_HELP),
    ].filter(Boolean);
    const status = typeof t.status === "string" ? t.status : "";
    const tone = status === "Recruiting" ? "" : /^(Not yet recruiting|Enrolling by invitation)$/.test(status) ? " soon" : " closed";
    const posted = o.group === "new" && t.posted;
    return el("li", { "data-group": o.group }, extLink(t.url, t.title, "title"),
      el("div", { class: "meta" },
        prettyPhase(t.phase) ? el("span", { class: "badge phase" }, prettyPhase(t.phase)) : null,
        status ? el("span", { class: "badge status" + tone }, status) : null,
        t.nctId ? el("span", null, t.nctId) : null,
        posted ? el("span", null, "· first posted " + fmtDate(t.posted)) : t.updated ? el("span", null, "· updated " + fmtDate(t.updated)) : null),
      tests.length ? el("p", { class: "trial-tests" }, el("b", null, "Testing: "), tests.join(", ")) : null,
      details.length ? el("div", { class: "meta trial-details" }, details) : null,
      facts.length ? el("div", { class: "meta trial-facts" }, facts) : null,
      t.summary ? el("details", { class: "trial-summary" }, el("summary", null, "About this study"), el("p", null, t.summary)) : null,
      (o.types || []).length ? el("div", { class: "news-tags" }, o.types.map(typeTag)) : null,
      rowTools(saveButton(trialRecord(t)), compareButton(t)));
  }
  // Like pagedList, but builds items only when they are shown: the full lists would make the prerendered page heavy.
  function lazyList(container, lists, step, initial) {
    let key = initial;
    let shown = 0;
    const more = el("button", { type: "button", class: "btn" }, "Show more");
    const row = el("div", { class: "more-row" }, more);
    function show(reset) {
      const list = lists[key] || [];
      if (reset) { container.replaceChildren(); shown = 0; }
      container.append(...list.slice(shown, shown + step).map((make) => make()));
      shown = Math.min(list.length, shown + step);
      row.hidden = shown >= list.length;
      more.textContent = "Show more (" + (list.length - shown) + ")";
    }
    more.addEventListener("click", () => show(false));
    show(true);
    return { row, setFilter(f) { key = f; show(true); } };
  }
  // Home: the newest saved studies for all cancer types, and how many ClinicalTrials.gov lists in each group.
  function trialsSection() {
    const counts = state.updates.trialTotals && typeof state.updates.trialTotals === "object" ? state.updates.trialTotals : {};
    const known = TRIAL_GROUPS.filter((g) => Number.isInteger(counts[g.id]) && counts[g.id] >= 0);
    const lists = {};
    for (const g of TRIAL_GROUPS) {
      const date = (e) => String((g.id === "new" ? e.t.posted : e.t.updated) || "");
      lists[g.id] = state.trials.filter((e) => e.groups.has(g.id)).sort((a, b) => date(b).localeCompare(date(a)))
        .map((e) => () => trialItem(e.t, { group: g.id, types: e.types }));
    }
    const groups = TRIAL_GROUPS.filter((g) => lists[g.id].length);
    const list = el("ul", { class: "items" });
    const paged = groups.length ? lazyList(list, lists, 6, groups[0].id) : null;
    const since = newSince();
    const go = el("p", { class: "meta js-only" });
    const finder = state.trials.length ? el("div", { class: "card reveal finder" }, el("h3", null, el("span", { class: "card-ico" }, icon("search")), "Find trials that may fit"),
      trialFilters({ entries: state.trials, withType: true, initial: earlyChoice(), query: (f) => (f.type ? state.byId[f.type].query : ALL_CANCERS_QUERY), onChange(f, on) {
        const c = state.byId[f.type];
        go.replaceChildren(...(c ? [el("a", { href: typeHref(c.id, "trials"), onclick(e) {
          if (!e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) state.trialChoice = Object.assign({}, f);
        } },
          "Show the matching studies on the " + c.name.charAt(0).toLowerCase() + c.name.slice(1) + " page")] : on ? ["Choose a cancer type to see the matching studies."] : []));
      } }), go) : null;
    if (finder) finder.classList.add("js-only");
    return section("trials", "flask", "Clinical trials", "New & ongoing research",
      "Studies testing new treatments, screening and prevention in people (interventional studies), from ClinicalTrials.gov." +
        (since ? " New studies were first posted since " + fmtDate(since) + "." : "") +
        (known.length ? " Totals are for a ClinicalTrials.gov search for “cancer”" + (state.updates.generatedAt ? " on " + fmtDate(state.updates.generatedAt) : "") + "." : ""),
      groups.length > 1 ? filterBar("Show studies", groups.map((g) => [g.id, g.label]), (f) => paged.setFilter(f)) : null,
      known.length ? el("div", { class: "trial-totals" }, known.map((g) =>
        el("a", { class: "trial-total reveal", href: trialsGroupSearch(ALL_CANCERS_QUERY, g), target: "_blank", rel: "noopener noreferrer",
          title: "See them on ClinicalTrials.gov" },
        el("b", null, counts[g.id].toLocaleString("en-US")), el("span", null, g.label, icon("external"))))) : null,
      finder,
      groups.length ? [el("div", { class: "card reveal" }, list), paged.row, el("p", { class: "meta" }, feedLink(feedHref("", "trials"), "new and recruiting trials"))]
        : [pendingNotice(), el("p", { class: "empty" }, "No studies saved yet. ", extLink(trialsSearch(ALL_CANCERS_QUERY), "Search ClinicalTrials.gov"))]);
  }
  // Type page: one card per group, with the number of matching studies on ClinicalTrials.gov.
  function trialGroupCard(c, g, items, shownIn, total) {
    const n = Number.isInteger(total) && total >= 0 ? total : null;
    const id = "trials-" + g.id;
    const empty = shownIn ? "Listed under " + shownIn.label + " above."
      : n === 0 ? "None listed on ClinicalTrials.gov at the last update." : "No studies saved yet.";
    return el("section", { class: "card reveal", id, "aria-labelledby": id + "-h" },
      el("h3", { id: id + "-h" }, el("span", { class: "card-ico" }, icon(g.icon)), g.label,
        n != null ? [" ", el("span", { class: "count" }, n.toLocaleString("en-US"), el("span", { class: "sr-only" }, " on ClinicalTrials.gov"))] : null),
      el("p", { class: "meta trial-intro" }, trialIntro(g)),
      items.length ? el("ul", { class: "items" }, items.map((t) => trialItem(t, { group: g.id }))) : el("p", { class: "empty" }, empty),
      items.length ? el("p", { class: "empty no-match", hidden: true }, "No studies in this list match your filters.") : null,
      el("p", { class: "meta" }, extLink(trialsGroupSearch(c.query, g),
        n ? (n > 1 ? "All " : "") + n.toLocaleString("en-US") + " " + noun(n, g.one, g.many) + " on ClinicalTrials.gov" : "Search ClinicalTrials.gov",
        "src-link", true)));
  }

  function renderHome(v) {
    const t = totals();
    const groups = [...new Set(state.cancers.map((c) => c.group))];
    const recent = state.approvals.filter((a) => isRecent(a.date, 24));
    const stats = [
      ["grid", state.cancers.length, "cancer type explained", "cancer types explained"],
      ["sparkles", recent.length, "recent FDA approval"],
      ["book", t.papers, "new research paper"],
      ["flask", t.trials, "clinical trial"],
    ].filter((s, i) => i !== 1 || s[1] > 0);
    if (stats.length < 4) stats.push(["news", t.news, "news story", "news stories"]);
    const parts = [
      el("div", { class: "stats" }, stats.map(([ic, n, word, many]) => el("div", { class: "stat reveal" }, icon(ic), el("b", null, n.toLocaleString("en-US")), el("span", null, noun(n, word, many))))),
      state.updates.generatedAt
        ? el("p", { class: "updated-chip" }, "Research, trials and news updated " + fmtDate(state.updates.generatedAt) + " · refreshed every Monday")
        : pendingNotice(),
      section("types", "grid", "Explore", "Explore by cancer type",
        "Symptoms, screening, treatment options, approved medicines, the newest research and clinical trials for each type.", null,
        groups.map((g) => {
          const list = state.cancers.filter((c) => c.group === g);
          return [el("h3", { class: "group-title" }, g, el("span", { class: "count" }, list.length)), el("div", { class: "type-grid" }, list.map(typeCard))];
        }),
        otherTypes()),
    ];

    if (recent.length) {
      const grid = el("div", { class: "approvals" });
      const paged = pagedList(grid, recent.map(approvalCard), 6, "data-none");
      parts.push(section("whats-new", "sparkles", "What's new", "Recent FDA approvals",
        "New medicines and new uses approved by the U.S. Food and Drug Administration, each linked to the official announcement.",
        feedLink(feedHref(), "new FDA approvals"), euNote(), grid, paged.row));
    }

    parts.push(trialsSection());

    const news = state.updates.news || [];
    const list = el("div", { class: "news-list" });
    const pagedNews = pagedList(list, news.map(newsItem), 10, "data-cat");
    const counts = { official: 0, research: 0, media: 0 };
    news.forEach((n) => { counts[newsCat(n)]++; });
    const opts = [["all", "All", news.length]].concat(Object.keys(CAT_LABEL).filter((k) => counts[k]).map((k) => [k, CAT_LABEL[k], counts[k]]));
    parts.push(section("news", "news", "News", "Latest cancer news",
      "Headlines from health agencies, science news services and the press. Stories are tagged by cancer type where possible.",
      opts.length > 2 ? filterBar("Filter news", opts, (f) => pagedNews.setFilter(f)) : null,
      news.length ? list : el("p", { class: "empty" }, "No news items yet."), pagedNews.row));

    parts.push(el("section", { class: "section js-only", id: "saved", "aria-labelledby": "saved-h" },
      el("div", { class: "section-head" }, el("div", null, el("span", { class: "kicker" }, icon("bookmark"), "Saved"), el("h2", { id: "saved-h", tabindex: "-1" }, "Your saved items"),
        el("p", null, "Kept in this browser on this device only. Nothing is sent anywhere, and clearing your browser data removes them."))),
      el("div", { id: "saved-list", class: "saved" }, savedContent())));

    const support = state.guide.support || [];
    if (support.length) {
      parts.push(section("support", "heart", "Support", "Talk to someone", "Free cancer helplines run by national organisations. Beat It does not provide support itself." +
        (state.guide.checked ? " Numbers and hours looked up " + fmtDate(state.guide.checked) + "; confirm them on the linked page." : ""), null,
      el("div", { class: "sources" }, support.map((x) => el("div", { class: "source reveal" }, el("h3", null, x.country), el("p", null, extLink(x.url, x.name)),
        x.phone ? el("p", { class: "phone" }, x.phone) : null, x.hours ? el("p", { class: "meta" }, x.hours) : null))),
      (state.guide.formats || []).length ? [el("h3", { class: "group-title" }, "Other languages and formats"),
        el("ul", { class: "list" }, state.guide.formats.map((x) => el("li", null, extLink(x.url, x.name), ": " + x.text)))] : null));
    }

    const facts = (state.facts && state.facts.facts) || [];
    if (facts.length) {
      parts.push(section("facts", "chart", "By the numbers", state.facts.title || "Cancer worldwide", state.facts.intro || "", null,
        el("div", { class: "facts" }, facts.map((f) => el("div", { class: "fact reveal" },
          el("b", null, f.value), el("p", null, f.label), f.url ? extLink(f.url, f.source || host(f.url), "src-link", true) : null)))));
    }

    parts.push(section("questions", "help", "Questions", "Common questions", "Plain-language answers, each linked to the original source.", null,
      el("div", { class: "faq-grid" }, state.faq.map((f) => el("details", { class: "faq reveal", id: "faq-" + slug(f.q) },
        el("summary", null, f.q), el("p", null, f.a), extLink(f.link, "Learn more at " + host(f.link), null, true))))));

    const glossary = state.guide.glossary || [];
    if (glossary.length) {
      parts.push(section("glossary", "book", "Glossary", "What the words mean", "Terms used on this site, each linked to its source.", null, el("div", { class: "card reveal" }, glossaryList(glossary))));
    }

    parts.push(section("sources", "shield", "Sources", "Where the information comes from",
      "Every item links back to its original source. Automated sections are refreshed every Monday by an open-source workflow.", null,
      el("div", { class: "sources" }, SOURCES.map(([name, url, text]) => el("div", { class: "source reveal" },
        el("h3", null, extLink(url, name, null, false)), el("p", null, text))),
      el("div", { class: "source reveal" }, el("h3", null, extLink(REPO, "Open source", null, false)),
        el("p", null, "News comes from public RSS feeds" + ((state.updates.sources || {}).news ? " (" + [].concat(state.updates.sources.news).join(", ") + ")" : "") + ".")))));
    v.replaceChildren(...parts.filter(Boolean));
  }

  function otherTypes() {
    return el("p", { class: "notice other-types" }, "Can't find a cancer type here? This site covers " + state.cancers.length + ". See ",
      extLink("https://www.cancer.gov/types", "NCI's A to Z list of cancer types"), ", which includes rare cancers, or ", el("a", { href: "./#support" }, "call a cancer helpline"), ".");
  }

  // ---------------------------------------------------------------- cancer type page
  function renderType(v, c) {
    const u = state.updates.byType[c.id] || {};
    const research = u.research || [];
    const trialGroups = typeTrialGroups(u);
    const trials = trialGroups.reduce((n, x) => n + x.items.length, 0);
    const trialCounts = u.trialTotals && typeof u.trialTotals === "object" ? u.trialTotals : {};
    const news = (state.updates.news || []).filter((n) => (n.types || []).includes(c.id));
    const approvals = (c.approvals || []).slice().sort(byDateDesc);
    const questions = state.guide.questions || [];
    const living = state.guide.living || [];
    const listed = trialGroups.flatMap((x) => x.items).map((t) => ({ t, types: [c.id] }));
    const choice = state.trialChoice && state.trialChoice.type === c.id ? Object.assign({}, state.trialChoice, { type: "" }) : earlyChoice();
    state.trialChoice = null;
    const tabs = [["overview", "Overview", "activity"], ["medicines", "Medicines", "pill"],
      approvals.length ? ["approvals", "What's new", "sparkles"] : null,
      ["research", "Research", "book"], ["trials", "Trials", "flask"],
      questions.length ? ["ask", "Questions to ask", "help"] : null, living.length ? ["living", "Living with cancer", "heart"] : null, ["news", "News", "news"]].filter(Boolean);
    const sec = (id, title, ic, ...content) => el("section", { class: "type-section", id, "aria-labelledby": id + "-h" },
      el("h2", { id: id + "-h" }, el("span", { class: "card-ico" }, icon(ic)), title), ...content, reportLink(c.name, title, typeHref(c.id, id)));
    const quick = (n, word, many) => el("span", null, el("b", null, n), " " + noun(n, word, many));

    const groupCards = trialGroups.map(({ g, items, shownIn }) => trialGroupCard(c, g, items, shownIn, trialCounts[g.id]));
    function filterCards(f, on) {
      trialGroups.forEach(({ items }, i) => {
        if (!items.length) return;
        const show = items.map((t) => trialMatches({ t, types: [c.id] }, f));
        $$(".items > li", groupCards[i]).forEach((li, j) => { li.hidden = !show[j]; });
        $(".no-match", groupCards[i]).hidden = !on || show.includes(true);
      });
    }

    v.replaceChildren(el("article", { class: "type-page", "data-accent": c.id },
      el("header", { class: "type-header reveal" },
        el("div", { class: "header-row" },
          el("nav", { "aria-label": "Breadcrumb" }, el("ol", { class: "crumbs" },
            el("li", null, el("a", { href: "./" }, "Home")),
            el("li", null, el("a", { href: "./#types" }, c.group)),
            el("li", { "aria-current": "page" }, c.name))),
          pageTools()),
        el("div", { class: "type-title" }, el("span", { class: "type-badge" }, icon("ribbon")), el("h1", null, c.name)),
        el("p", { class: "type-summary" }, c.summary),
        c.aliases.length ? el("div", { class: "aka" }, el("span", { class: "aka-label" }, "Also searched as"), c.aliases.map((a) => el("span", null, a))) : null,
        reviewLine(c),
        el("div", { class: "actions" },
          extLink(c.nci, "NCI overview", "btn primary", true),
          extLink(pubmedSearch(c.query), "Search PubMed", "btn", true),
          extLink(trialsSearch(c.query), "Find recruiting trials", "btn", true),
          extLink(NCI_DRUGS, "NCI drug lists", "btn", true),
          saveButton({ id: "type:" + c.id, kind: "type", title: c.name, url: SITE + typeHref(c.id) })),
        el("div", { class: "quick-stats" },
          quick(c.medicines.length, "medicine group"),
          approvals.length ? quick(approvals.length, "recent approval") : null,
          quick(research.length, "new paper"), quick(trials, "clinical trial"), quick(news.length, "news story", "news stories"))),
      el("nav", { class: "subnav", "aria-label": "On this page" },
        el("ul", null, tabs.map(([id, label, ic]) => el("li", null, el("a", { href: typeHref(c.id, id), "data-spy": id }, icon(ic), label))))),
      sec("overview", "Overview", "activity", el("div", { class: "two-col" },
        card("Common symptoms", "activity", bullets(c.symptoms)),
        card("Risk factors", "shield", bullets(c.riskFactors)),
        screeningCard(c),
        card("Treatment options", "heart", bullets(c.treatments)),
        stagingCard(c))),
      sec("medicines", "Medicines", "pill", el("div", { class: "card reveal" },
        el("div", { class: "table-wrap" }, el("table", { class: "meds" },
          el("thead", null, el("tr", null, el("th", { scope: "col" }, "Medicine"), el("th", { scope: "col" }, "How it is used"))),
          el("tbody", null, c.medicines.map((m) => el("tr", null,
            el("td", null, m.name, m.since && isRecent(m.since, 24) ? el("span", { class: "badge new", title: "New FDA approval: " + fmtDate(m.since) }, "New") : null),
            el("td", null, m.use)))))),
        el("p", { class: "meta" }, "Examples of medicines approved in the United States (FDA), not a complete list or a recommendation. Other countries may differ. Eligibility depends on stage, biomarkers and prior treatment. ",
          extLink(NCI_DRUGS, "See NCI's drug lists"))), termsUsed(c.medicines.map((m) => m.use))),
      approvals.length ? sec("approvals", "What's new", "sparkles", euNote(), timeline(approvals), termsUsed(approvals.map((a) => a.text)),
        el("p", { class: "meta" }, feedLink(feedHref(c.id), "new FDA approvals for " + c.name.charAt(0).toLowerCase() + c.name.slice(1)))) : null,
      sec("research", "Latest research", "book", pendingNotice(), el("div", { class: "card reveal" }, research.length
        ? [el("ul", { class: "items" }, research.map(researchItem)),
          el("p", { class: "meta" }, extLink(pubmedSearch(c.query), "More on PubMed", "src-link", true)), el("p", { class: "meta" }, feedLink(feedHref(c.id, "research"), "new research on " + c.name.charAt(0).toLowerCase() + c.name.slice(1)))]
        : el("p", { class: "empty" }, "No recent papers saved yet. ", extLink(pubmedSearch(c.query), "Search PubMed now")))),
      sec("trials", "Clinical trials", "flask", trialFilters({ entries: listed, query: () => c.query, initial: choice, onChange: filterCards }),
        el("div", { class: "trial-groups" }, groupCards),
        listed.length ? el("p", { class: "meta" }, feedLink(feedHref(c.id, "trials"), "new and recruiting trials for " + c.name.charAt(0).toLowerCase() + c.name.slice(1))) : null),
      questions.length ? sec("ask", "Questions to ask", "help",
        el("p", null, "Tick the ones you want to ask and take the list to your appointment. Ticks stay on this device."),
        questionList(questions),
        el("p", { class: "meta" }, "Our wording, based on the topics in ", extLink(state.guide.questionsSource.url, state.guide.questionsSource.name), "."),
        el("p", { class: "js-only" }, el("button", { type: "button", class: "btn", "data-action": "print-questions" }, icon("print"), "Print checklist"))) : null,
      living.length ? sec("living", "Living with cancer", "heart", el("div", { class: "two-col" },
        living.map((x) => card(x.title, x.icon, el("p", null, x.text), el("p", { class: "meta" }, extLink(x.url, "Source: " + x.source, "src-link", true))))),
        el("p", null, "This is general information for any cancer type. To talk to someone, see ", el("a", { href: "./#support" }, "cancer helplines by country"), ".")) : null,
      sec("news", "News", "news", news.length ? el("div", { class: "news-list" }, news.map(newsItem))
        : el("div", { class: "card" }, el("p", { class: "empty" }, "No recent news tagged for this cancer type. ", el("a", { href: "./#news" }, "See all cancer news")))),
      el("p", { class: "reviewed" },
        c.reviewed ? "Medicines and approvals last updated from official sources (FDA, NCI) on " + fmtDate(c.reviewed) + ". " : "",
        state.guide.checked ? "Staging, support and non-US screening information looked up " + fmtDate(state.guide.checked) + ". " : "",
        state.updates.generatedAt ? "Research, trials and news refreshed " + fmtDate(state.updates.generatedAt) + "." : "")));
  }

  // ---------------------------------------------------------------- search page
  // Shows the first `max` items and a "+N more" button that reveals the rest.
  function collapsible(box, items, max, noun) {
    if (items.length <= max + 1) { box.append(...items); return box; }
    box.append(...items.slice(0, max));
    const rest = items.length - max;
    const more = el("button", { type: "button", class: "tag more", "aria-label": "Show " + rest + " more " + noun }, "+" + rest + " more");
    more.addEventListener("click", () => {
      box.append(...items.slice(max));
      more.remove();
      const next = items[max];
      (next.matches("a") ? next : next.querySelector("a") || next).focus();
    });
    if (box.tagName === "UL") return [box, more];
    box.append(more);
    return box;
  }
  function resultCard(d, re, q) {
    const title = highlight(d.title, re);
    // A merged medicine or treatment links to a search for its own name; don't link back to the page we're on.
    const here = d.href === searchHref(d.title) && fold(d.title) === fold(q).trim();
    return el("article", { class: "card result", "data-kind": d.kind, "data-accent": d.types[0] || null },
      el("span", { class: "kind" }, icon(KIND_ICON[d.kind]), d.kind),
      el("h3", null, here ? title : d.href ? el("a", { class: "title", href: d.href }, title) : extLink(d.url, title, "title")),
      d.desc ? el("p", { class: "meta" }, highlight(truncate(d.desc, 240), re)) : null,
      d.uses ? collapsible(el("ul", { class: "uses" }), d.uses.map((u) => el("li", null,
        el("a", { class: "tag", href: typeHref(u.type, "medicines"), "data-accent": u.type }, state.byId[u.type].name),
        el("span", null, highlight(u.use, re)))), 3, "uses")
        : d.types.length ? collapsible(el("div"), d.types.map(typeTag).filter(Boolean), 4, "cancer types") : null,
      d.kind === "Question" && d.url ? el("div", null, extLink(d.url, "Source: " + host(d.url), "src-link", true)) : null);
  }

  function renderSearch(v, q) {
    const { results, corrected, re } = runSearch(q, false);
    setStatus(results.length ? results.length + " result" + (results.length === 1 ? "" : "s") + " for “" + q + "”" : "No results on this site for “" + q + "”.");
    const live = el("div", { class: "ext" }, el("span", { class: "meta" }, "Search live:"),
      extLink(pubmedSearch(q), "PubMed", null, true),
      extLink(trialsSearch(q), "ClinicalTrials.gov", null, true),
      extLink("https://www.cancer.gov/search/results?swKeyword=" + encodeURIComponent(q), "cancer.gov", null, true),
      extLink("https://www.who.int/home/search-results?indexCatalogue=genericsearchindex1&searchQuery=" + encodeURIComponent(q), "WHO", null, true));
    const head = el("div", { class: "search-head reveal" },
      el("h1", null, results.length ? "Results for “" + q + "”" : "No results for “" + q + "”"),
      corrected && results.length ? el("p", { class: "did-you-mean" }, "Including results for ", el("strong", null, corrected), ".") : null,
      live);
    if (!results.length) {
      v.replaceChildren(head, el("div", { class: "empty-state" },
        el("h2", null, "Try another search"),
        el("p", { class: "meta" }, "Check the spelling, use a broader term, or try one of these:"),
        el("div", { class: "filters" }, POPULAR.map((p) => el("a", { class: "filter", href: searchHref(p) }, p))), otherTypes()));
      return;
    }
    const counts = {};
    results.forEach((d) => { counts[d.kind] = (counts[d.kind] || 0) + 1; });
    const grid = el("div", { class: "results", id: "results" });
    const paged = pagedList(grid, results.map((d) => resultCard(d, re, q)), 24, "data-kind");
    const kinds = KINDS.filter((k) => counts[k]);
    v.replaceChildren(...[head,
      kinds.length > 1 ? el("div", { class: "filters" }, filterBar("Filter results by type", [["all", "All", results.length]].concat(kinds.map((k) => [k, k, counts[k]])), (f) => paged.setFilter(f))) : null,
      grid, paged.row].filter(Boolean));
  }

  // Words from a mistyped or outdated URL, e.g. "type/lungs/" → "lungs".
  function notFoundWords() {
    let p = location.pathname;
    if (p.startsWith(BASE.pathname)) p = p.slice(BASE.pathname.length);
    try { p = decodeURIComponent(p); } catch (_) { /* keep the raw path */ }
    return p.split(/[\/_\-.+\s]+/).filter((w) => w && !/^\d+$/.test(w) && !/^(types?|index|html?|www|php|aspx?|search)$/i.test(w)).slice(0, 6);
  }
  function notFoundSuggestions() {
    const words = notFoundWords();
    // All words first; if together they match nothing, each word on its own (without spelling corrections, which
    // would turn ordinary words like "page" into unrelated medical terms like "age").
    const queries = [words.join(" ")].concat(words.length > 1 ? words : []);
    for (let i = 0; i < queries.length; i++) {
      const s = queries[i] ? runSearch(queries[i], false) : null;
      if (!s || !s.re || (i > 0 && s.corrected)) continue;
      // Only pages whose title has a searched word: a match deep in the text is too weak to suggest.
      const inTitle = new RegExp(s.re.source + "\\b", "i");
      const hits = s.results.filter((d) => d.href && inTitle.test(d.title)).slice(0, 3);
      if (hits.length) return { q: queries[i], hits };
    }
    return null;
  }
  function renderNotFound(v) {
    setStatus("Page not found.");
    const s = notFoundSuggestions();
    v.replaceChildren(el("div", { class: "search-head empty-state reveal" },
      el("h1", null, "Page not found"),
      el("p", null, "Sorry, that page doesn't exist. It may have moved — try searching above or browse all cancer types."),
      s ? el("div", { class: "nf-suggest" },
        el("h2", null, "Were you looking for…"),
        el("ul", { class: "nf-list" }, s.hits.map((d) => el("li", { "data-accent": d.types[0] || null },
          el("a", { href: d.href }, el("span", { class: "card-ico" }, icon(KIND_ICON[d.kind])), el("span", null, d.title)),
          el("span", { class: "kind" }, d.kind)))),
        el("p", { class: "meta" }, el("a", { href: searchHref(s.q) }, "See all results for “" + s.q + "”"))) : null,
      el("div", { class: "actions" }, el("a", { class: "btn primary", href: "./" }, icon("home"), "Home page"), el("a", { class: "btn", href: "./#types" }, icon("grid"), "All cancer types"))));
  }

  // ---------------------------------------------------------------- SEO metadata
  function setHead(sel, create, attr, value) {
    let node = $(sel, doc.head);
    if (!node) { node = create(); doc.head.append(node); }
    node.setAttribute(attr, value);
  }
  const metaName = (name, value) => setHead('meta[name="' + name + '"]', () => el("meta", { name }), "content", value);
  const metaProp = (prop, value) => setHead('meta[property="' + prop + '"]', () => el("meta", { property: prop }), "content", value);

  function applyMeta(r) {
    let title = HOME_TITLE;
    let desc = HOME_DESC;
    let url = SITE;
    let robots = "index, follow, max-snippet:-1, max-image-preview:large";
    let ld;
    const website = { "@type": "WebSite", "@id": SITE + "#website", url: SITE, name: SITE_NAME, inLanguage: "en",
      description: "Searchable cancer information, treatments, medicines, clinical trials and the latest research, grouped by cancer type and refreshed weekly.",
      publisher: { "@id": SITE + "#org" } };
    const org = { "@type": "Organization", "@id": SITE + "#org", name: SITE_NAME, url: SITE, logo: SITE + "assets/icon-512.png", sameAs: [REPO] };
    const modified = state.updates.generatedAt || undefined;
    const typeRoute = r.name === "type" ? state.byId[r.id] : null;
    $("#report-link").href = reportHref(typeRoute ? typeRoute.name : r.name === "home" ? "Home page" : "Site", "",
      typeRoute ? typeHref(typeRoute.id) : location.pathname + location.search);
    if (r.name === "home") {
      ld = [website, org,
        { "@type": "MedicalWebPage", "@id": SITE + "#webpage", url: SITE, name: title, description: desc, inLanguage: "en",
          isPartOf: { "@id": SITE + "#website" }, about: { "@type": "MedicalCondition", name: "Cancer", sameAs: "https://www.cancer.gov/about-cancer/understanding/what-is-cancer" },
          audience: { "@type": "PeopleAudience", audienceType: "Patients, caregivers and the public" }, dateModified: modified },
        { "@type": "ItemList", "@id": SITE + "#types", name: "Cancer types", numberOfItems: state.cancers.length,
          itemListElement: state.cancers.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: SITE + typeHref(c.id) })) },
        { "@type": "FAQPage", "@id": SITE + "#faq", mainEntity: state.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a, url: f.link } })) }];
    } else if (r.name === "type") {
      const c = state.byId[r.id];
      url = SITE + typeHref(c.id);
      title = c.name + ": symptoms, treatment, medicines & latest research | " + SITE_NAME;
      desc = truncate(firstSentence(c.summary) + " Symptoms, risk factors, screening, treatment options, approved medicines, new FDA approvals, new and ongoing clinical trials and the latest research.", 300);
      const drugs = [...new Set(c.medicines.flatMap((m) => m.name.split(/\s*(?:\/|,|\+)\s*/))
        .map((s) => s.replace(/\s*\(.*$/, "").replace(/[()]/g, "").trim()).filter((s) => s.length > 2 && !/^chemo(therapy)?$/i.test(s)))];
      ld = [website, org,
        { "@type": "MedicalWebPage", "@id": url + "#webpage", url, name: title, description: desc, inLanguage: "en",
          isPartOf: { "@id": SITE + "#website" }, about: { "@id": url + "#condition" }, breadcrumb: { "@id": url + "#breadcrumb" },
          lastReviewed: c.reviewed || undefined, dateModified: modified,
          audience: { "@type": "PeopleAudience", audienceType: "Patients, caregivers and the public" } },
        { "@type": "MedicalCondition", "@id": url + "#condition", name: c.name, alternateName: c.aliases, description: c.summary, url, sameAs: c.nci,
          signOrSymptom: c.symptoms.map((s) => ({ "@type": "MedicalSignOrSymptom", name: s })),
          riskFactor: c.riskFactors.map((s) => ({ "@type": "MedicalRiskFactor", name: s })),
          possibleTreatment: c.treatments.map((s) => ({ "@type": "MedicalTherapy", name: s })),
          drug: drugs.map((name) => ({ "@type": "Drug", name })) },
        { "@type": "BreadcrumbList", "@id": url + "#breadcrumb", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE },
          { "@type": "ListItem", position: 2, name: c.name, item: url }] }];
    } else if (r.name === "search") {
      url = SITE + searchHref(r.q).slice(2);
      title = "“" + r.q + "” – search | " + SITE_NAME;
      desc = "Search results for “" + r.q + "” across cancer types, medicines, treatments, approvals, questions, research, trials and news.";
      robots = "noindex, follow";
      ld = [website, org];
    } else {
      title = "Page not found | " + SITE_NAME;
      robots = "noindex, follow";
      ld = [website, org];
    }
    doc.title = title;
    metaName("description", desc);
    metaName("robots", robots);
    const known = r.name === "home" || r.name === "type" || r.name === "search";
    if (known) setHead('link[rel="canonical"]', () => el("link", { rel: "canonical" }), "href", url);
    else { const canonical = $('link[rel="canonical"]', doc.head); if (canonical) canonical.remove(); }
    // Each type page also advertises its own approvals feed; the site-wide feed link is static in index.html.
    const typeFeed = $('link[rel="alternate"][data-feed="type"]', doc.head);
    if (r.name === "type") {
      const c = state.byId[r.id];
      setHead('link[rel="alternate"][data-feed="type"]', () => el("link", { rel: "alternate", type: "application/atom+xml", "data-feed": "type" }), "href", SITE + feedHref(c.id));
      $('link[data-feed="type"]', doc.head).setAttribute("title", c.name + " – new FDA approvals | " + SITE_NAME);
    } else if (typeFeed) typeFeed.remove();
    metaProp("og:title", title);
    metaProp("og:description", desc);
    metaProp("og:url", url);
    metaProp("og:type", r.name === "type" ? "article" : "website");
    metaName("twitter:title", title);
    metaName("twitter:description", desc);
    const json = JSON.stringify({ "@context": "https://schema.org", "@graph": ld }).replace(/</g, "\\u003c");
    setHead("#ld-json", () => el("script", { type: "application/ld+json", id: "ld-json" }), "type", "application/ld+json");
    $("#ld-json").textContent = json;
  }

  // ---------------------------------------------------------------- chrome (hero, nav)
  function heroText() {
    return el("div", { id: "hero-text", class: "hero-text" },
      el("p", { class: "eyebrow" }, "Free · Open source · Updated every week"),
      el("h1", { class: "hero-title" }, "Cancer information from trusted sources, ", el("span", { class: "grad" }, "updated every week.")),
      el("p", { class: "tagline" }, "Search symptoms, treatments, approved medicines, new and ongoing clinical trials and the latest research for " + state.cancers.length + " cancer types — sourced from NCI, FDA, WHO, PubMed and ClinicalTrials.gov."));
  }

  function updateChrome(r, initial) {
    const home = r.name === "home";
    const hero = $("#hero");
    const existing = $("#hero-text");
    if (home) {
      hero.removeAttribute("data-compact");
      const fresh = heroText();
      if (existing) existing.replaceWith(fresh); else $(".hero-inner", hero).prepend(fresh);
    } else {
      hero.setAttribute("data-compact", "");
      if (existing) existing.remove();
    }
    const extra = $("#hero-extra");
    extra.replaceChildren();
    if (home) extra.append(el("span", { class: "label" }, "Popular:"), ...POPULAR.map((p) => el("a", { class: "pill-link", href: searchHref(p) }, p)));
    const nav = $("#type-nav");
    nav.hidden = home;
    nav.replaceChildren();
    if (!home) {
      nav.append(el("a", { class: "chip", href: "./#types" }, icon("grid"), "All types"));
      for (const g of [...new Set(state.cancers.map((c) => c.group))]) {
        nav.append(el("span", { class: "chip-group" }, g));
        for (const c of state.cancers.filter((x) => x.group === g)) {
          nav.append(el("a", { class: "chip", href: typeHref(c.id), "aria-current": r.id === c.id ? "page" : null }, shortName(c)));
        }
      }
    }
    $(".skip").setAttribute("href", routePath() + "#main");
    // Keep anything typed into the prerendered search box while the data was loading.
    const input = $("#q");
    if (!initial || !input.value) input.value = r.name === "search" ? r.q : "";
  }

  // ---------------------------------------------------------------- routing
  function routePath() {
    const p = location.pathname;
    return p.startsWith(BASE.pathname) ? p.slice(BASE.pathname.length) || "./" : "./";
  }
  function currentRoute() {
    const bp = BASE.pathname;
    const p = location.pathname;
    if (!p.startsWith(bp) && p + "/" !== bp) return { name: "404" };
    const rel = p.slice(bp.length).replace(/(^|\/)index\.html$/, "$1").replace(/\/+$/, "");
    const q = (new URLSearchParams(location.search).get("q") || "").trim();
    if (rel === "") return q ? { name: "search", q } : { name: "home" };
    const m = rel.match(/^type\/([a-z0-9-]+)$/);
    if (m && state.byId[m[1]]) return { name: "type", id: m[1] };
    return { name: "404" };
  }
  function migrateLegacyHash() {
    const h = location.hash;
    let m;
    try {
      if ((m = h.match(/^#\/type\/([^/?#]+)/))) history.replaceState(null, "", typeHref(decodeURIComponent(m[1])));
      else if ((m = h.match(/^#\/search\/(.*)$/))) history.replaceState(null, "", searchHref(decodeURIComponent(m[1])));
      else if (h === "#/") history.replaceState(null, "", "./");
    } catch (_) { /* malformed legacy URL: fall through to the normal route */ }
  }
  const pageKey = () => location.pathname + location.search;

  function render(opts) {
    opts = opts || {};
    const r = currentRoute();
    state.route = r;
    state.key = pageKey();
    closeSuggestions();
    const v = $("#view");
    v.classList.toggle("animate", !!opts.animate);
    setStatus("");
    if (r.name === "home") renderHome(v);
    else if (r.name === "type") renderType(v, state.byId[r.id]);
    else if (r.name === "search") renderSearch(v, r.q);
    else renderNotFound(v);
    updateChrome(r, opts.initial);
    applyMeta(r);
    setupSpy();
    root.removeAttribute("data-pending");
    const target = location.hash.length > 1 && doc.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) {
      if (target.tagName === "DETAILS") target.open = true;
      target.scrollIntoView();
    } else if (typeof opts.y === "number") window.scrollTo(0, opts.y);
    if (opts.focus) {
      const h = $("#view h1") || $("#main");
      if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1");
      h.focus({ preventScroll: true });
    }
  }

  function navigate(href, opts) {
    opts = opts || {};
    const url = new URL(href, BASE);
    try { history.replaceState(Object.assign({}, history.state, { y: window.scrollY }), ""); } catch (_) { /* ignore */ }
    const same = url.pathname + url.search === pageKey();
    history[opts.replace || same ? "replaceState" : "pushState"]({ y: 0 }, "", url.href);
    render({ animate: true, y: 0, focus: opts.focus });
  }

  function onLinkClick(e) {
    // Until the data has loaded, links do a normal navigation to the prerendered page.
    if (!state.ready || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith(BASE.pathname)) return;
    if (/\.(?!html?$)[a-z0-9]+$/i.test(url.pathname)) return; // files such as sitemap.xml
    if (url.pathname + url.search === pageKey()) {
      if (url.hash) {
        const t = doc.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (t && t.tagName === "DETAILS") t.open = true;
        return; // same-page anchor: let the browser scroll
      }
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
      return;
    }
    e.preventDefault();
    navigate(url.href, { focus: true });
  }

  // ---------------------------------------------------------------- typeahead
  let pendingSearch = null; // a search submitted before the data loaded
  let sugItems = [];
  let sugIndex = -1;
  let sugTimer = 0;
  function closeSuggestions() {
    const list = $("#suggestions");
    const input = $("#q");
    clearTimeout(sugTimer);
    sugItems = [];
    sugIndex = -1;
    if (!list) return;
    list.hidden = true;
    list.replaceChildren();
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }
  function updateSuggestions() {
    const input = $("#q");
    const list = $("#suggestions");
    const q = input.value.trim();
    if (!state.ready || q.length < 2 || doc.activeElement !== input) return closeSuggestions();
    const { results, re } = runSearch(q, true);
    const internal = [];
    const seen = new Set();
    for (const d of results) {
      if (!d.href || seen.has(d.kind + d.title)) continue;
      seen.add(d.kind + d.title);
      internal.push({ d });
      if (internal.length === 6) break;
    }
    sugItems = internal.concat([{ all: true, q, count: results.length }]);
    list.replaceChildren(...sugItems.map((it, i) => {
      const li = el("li", { id: "sug-" + i, role: "option", "aria-selected": "false", "data-i": i, class: it.all ? "sug-all" : null,
        "data-accent": it.d ? it.d.types[0] || null : null });
      if (it.all) {
        li.append(el("span", { class: "sug-ico" }, icon("search")),
          el("span", { class: "sug-main" }, el("span", { class: "sug-title" }, "Search all for “" + q + "”"),
            el("span", { class: "sug-sub" }, it.count ? plural(it.count, "result") + " on this site" : "Search trusted sources")));
      } else {
        const d = it.d;
        const sub = d.kind === "Cancer type" ? d.desc : d.types.length > 1 ? d.types.length + " cancer types"
          : d.types.length ? (state.byId[d.types[0]] || {}).name : d.desc;
        li.append(el("span", { class: "sug-ico" }, icon(KIND_ICON[d.kind])),
          el("span", { class: "sug-main" }, el("span", { class: "sug-title" }, highlight(d.title, re)), sub ? el("span", { class: "sug-sub" }, sub) : null),
          el("span", { class: "sug-kind" }, d.kind));
      }
      return li;
    }));
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
    sugIndex = -1;
    input.removeAttribute("aria-activedescendant");
  }
  function moveSuggestion(delta) {
    if (!sugItems.length) return;
    sugIndex = (sugIndex + delta + sugItems.length + 1) % (sugItems.length + 1);
    if (sugIndex === sugItems.length) sugIndex = -1;
    $$("#suggestions li").forEach((li, i) => li.setAttribute("aria-selected", i === sugIndex ? "true" : "false"));
    const input = $("#q");
    if (sugIndex >= 0) {
      input.setAttribute("aria-activedescendant", "sug-" + sugIndex);
      $("#sug-" + sugIndex).scrollIntoView({ block: "nearest" });
    } else input.removeAttribute("aria-activedescendant");
  }
  function chooseSuggestion(i) {
    const it = sugItems[i];
    if (!it) return;
    const input = $("#q");
    closeSuggestions();
    if (it.all) navigate(searchHref(it.q));
    else { input.value = ""; navigate(it.d.href, { focus: true }); }
    if (coarsePointer()) input.blur();
  }
  const reducedMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer = () => window.matchMedia && matchMedia("(pointer: coarse)").matches;

  // ---------------------------------------------------------------- scroll effects
  let spy = null;
  function setupSpy() {
    if (spy) { spy.disconnect(); spy = null; }
    const links = $$(".subnav a[data-spy]");
    if (!links.length || !("IntersectionObserver" in window)) return;
    const visible = new Map();
    spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => visible.set(en.target.id, en.isIntersecting));
      const active = links.find((a) => visible.get(a.getAttribute("data-spy"))) || null;
      links.forEach((a) => a.setAttribute("aria-current", a === active ? "true" : "false"));
      if (active) {
        const ul = active.closest("ul");
        const left = active.offsetLeft - 16;
        if (ul && (left < ul.scrollLeft || active.offsetLeft + active.offsetWidth > ul.scrollLeft + ul.clientWidth)) ul.scrollTo({ left, behavior: "smooth" });
      }
    }, { rootMargin: "-140px 0px -50% 0px" });
    links.forEach((a) => { const s = doc.getElementById(a.getAttribute("data-spy")); if (s) spy.observe(s); });
  }
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = window.scrollY;
      $("#topbar").classList.toggle("scrolled", y > 8);
      $("#to-top").hidden = y < 900;
    });
  }

  // ---------------------------------------------------------------- theme
  function themeNow() {
    return root.getAttribute("data-theme") || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }
  function syncThemeButton() {
    $("#theme-toggle").setAttribute("aria-label", themeNow() === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }

  // ---------------------------------------------------------------- share & print
  let copiedTimer = 0;
  async function sharePage(button) {
    const canonical = $('link[rel="canonical"]', doc.head);
    const url = (canonical && canonical.href) || location.href;
    if (navigator.share) {
      try { await navigator.share({ title: doc.title, url }); return; }
      catch (err) { if (err && err.name === "AbortError") return; } // otherwise copy the link instead
    }
    try {
      await navigator.clipboard.writeText(url);
      const label = $("span", button);
      label.textContent = "Link copied";
      clearTimeout(copiedTimer);
      copiedTimer = setTimeout(() => { label.textContent = "Share"; }, 2500);
      setStatus("Link copied to clipboard.", false);
    } catch (_) {
      setStatus("Copy this link: " + url, true);
    }
  }
  function onToolClick(e) {
    const b = e.target.closest("button[data-action]");
    if (!b) return;
    const action = b.getAttribute("data-action");
    const id = b.getAttribute("data-id");
    if (action === "share") sharePage(b);
    else if (action === "print") window.print();
    else if (action === "print-questions") { root.setAttribute("data-print", "ask"); window.print(); }
    else if (action === "save") toggleSaved(id);
    else if (action === "compare") toggleCompare(id);
    else if (action === "compare-open") openCompare();
    else if (action === "compare-clear") setCompare([]);
    else if (action === "compare-close") $("#compare").close();
  }
  // Paper can't expand "About this study", so trial summaries are opened while printing.
  let openedForPrint = [];
  function openSummariesForPrint() {
    openedForPrint = $$("details.trial-summary:not([open]), details.terms:not([open])");
    openedForPrint.forEach((d) => { d.open = true; });
  }
  function closeSummariesAfterPrint() {
    openedForPrint.forEach((d) => { d.open = false; });
    openedForPrint = [];
    root.removeAttribute("data-print");
  }

  // ---------------------------------------------------------------- init
  function submitSearch(q) {
    navigate(q ? searchHref(q) : "./");
    if (coarsePointer()) $("#q").blur();
  }

  function bindUI() {
    const input = $("#q");
    const list = $("#suggestions");
    const fullPlaceholder = input.placeholder;
    const narrow = window.matchMedia && matchMedia("(max-width: 520px)");
    const fitPlaceholder = () => { input.placeholder = narrow && narrow.matches ? "Cancer, drug, symptom…" : fullPlaceholder; };
    if (narrow) { fitPlaceholder(); narrow.addEventListener("change", fitPlaceholder); }
    doc.addEventListener("click", onLinkClick);
    doc.addEventListener("click", onToolClick);
    doc.addEventListener("change", onTick);
    window.addEventListener("storage", onStorage);
    window.addEventListener("beforeprint", openSummariesForPrint);
    window.addEventListener("afterprint", closeSummariesAfterPrint);
    $("#search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = input.value.trim();
      closeSuggestions();
      if (!state.ready) { pendingSearch = q; return; }
      submitSearch(q);
    });
    input.addEventListener("input", () => { clearTimeout(sugTimer); sugTimer = setTimeout(updateSuggestions, 60); });
    input.addEventListener("focus", () => { if (input.value.trim().length >= 2) updateSuggestions(); });
    input.addEventListener("blur", () => setTimeout(() => { if (doc.activeElement !== input) closeSuggestions(); }, 120));
    input.addEventListener("keydown", (e) => {
      const open = !list.hidden;
      if (e.key === "ArrowDown") { e.preventDefault(); if (!open) updateSuggestions(); else moveSuggestion(1); }
      else if (e.key === "ArrowUp") { if (open) { e.preventDefault(); moveSuggestion(-1); } }
      else if (e.key === "Enter" && open && sugIndex >= 0) { e.preventDefault(); chooseSuggestion(sugIndex); }
      else if (e.key === "Escape") { if (open) { e.preventDefault(); closeSuggestions(); } }
    });
    list.addEventListener("mousedown", (e) => e.preventDefault());
    list.addEventListener("click", (e) => {
      const li = e.target.closest("li[data-i]");
      if (li) chooseSuggestion(Number(li.getAttribute("data-i")));
    });
    doc.addEventListener("keydown", (e) => {
      const t = e.target;
      const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if ((e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        input.focus();
        input.select();
      }
    });
    $("#search-jump").addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
      input.focus({ preventScroll: true });
    });
    $("#to-top").addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" }));
    $(".skip").addEventListener("click", (e) => {
      e.preventDefault();
      const main = $("#main");
      main.focus({ preventScroll: true });
      main.scrollIntoView();
    });
    $("#theme-toggle").addEventListener("click", () => {
      const next = themeNow() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (_) { /* storage unavailable */ }
      syncThemeButton();
    });
    if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncThemeButton);
    syncThemeButton();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", (e) => {
      if (!state.ready) return;
      migrateLegacyHash(); // an old #/type/... link opened on a page that is already showing
      const y = e.state && typeof e.state.y === "number" ? e.state.y : 0;
      if (pageKey() === state.key) {
        const t = location.hash.length > 1 && doc.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (t) t.scrollIntoView(); else window.scrollTo(0, y);
        return;
      }
      render({ y });
    });
    onScroll();
  }

  async function loadJSON(path) {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(path + ": HTTP " + res.status);
    return res.json();
  }

  async function init() {
    migrateLegacyHash();
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    bindUI();
    const prerendered = !!$("#view > :not(noscript)");
    if (!prerendered) {
      setStatus("Loading…", true);
      $("#view").append(el("div", { class: "skeleton", "aria-hidden": "true" }, [1, 2, 3, 4, 5, 6].map(() => el("div"))));
    }
    try {
      const [cancers, faq, updates, facts, guide, ema] = await Promise.all([
        loadJSON("data/cancers.json"), loadJSON("data/faq.json"),
        loadJSON("data/updates.json").catch(() => null), loadJSON("data/facts.json").catch(() => null),
        loadJSON("data/guide.json").catch(() => null), loadJSON("data/ema.json").catch(() => null)]);
      state.cancers = cancers;
      state.faq = faq;
      state.facts = facts;
      state.guide = guide || {};
      state.ema = ema || {};
      state.updates = Object.assign({ byType: {}, news: [] }, updates || {});
      state.updates.byType = state.updates.byType || {};
      state.byId = Object.assign(Object.create(null), Object.fromEntries(cancers.map((c) => [c.id, c])));
      // An approval can matter to several types (e.g. a leukemia drug approved for children); list it once.
      const approvals = new Map();
      for (const c of cancers) {
        for (const a of c.approvals || []) {
          const key = a.url || a.date + " " + fold(a.drug);
          if (approvals.has(key)) approvals.get(key).types.push(c.id);
          else approvals.set(key, Object.assign({ types: [c.id] }, a));
        }
      }
      state.approvals = [...approvals.values()].sort(byDateDesc);
      state.trials = collectTrials();
      buildIndex();
    } catch (err) {
      // Keep prerendered content readable; its links still work as normal page loads.
      if (!prerendered) $("#view").replaceChildren();
      setStatus("Could not load data: " + err.message, true);
      root.removeAttribute("data-pending");
      root.setAttribute("data-error", "");
      return;
    }
    state.ready = true;
    if (state.updates.generatedAt) $("#updated").textContent = "Last updated " + fmtDate(state.updates.generatedAt) + ".";
    // The "What's new" section only exists while there are recent approvals.
    const newLink = $('.toplinks a[href$="#whats-new"]');
    if (newLink) newLink.hidden = !state.approvals.some((a) => isRecent(a.date, 24));
    render({ y: history.state && typeof history.state.y === "number" ? history.state.y : undefined, initial: true });
    if (pendingSearch !== null) submitSearch(pendingSearch);
    else if ($("#q") === doc.activeElement) updateSuggestions();
    pendingSearch = null;
    root.setAttribute("data-ready", "");
  }

  init();
})();
