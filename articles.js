// ===== Articles page: recent articles about companies, with a filter =====
// The filter shows your pinned stocks, what you own in your practice portfolio, and any company you add here.
// If you have none yet, it starts with a few well-known names. Articles come from Finnhub through our price server.

const ARTICLES_API = "https://trading-room-api.aayush-iyer.workers.dev";
const ADDED_KEY = "articleCompanies";   // companies added on this page: [{ symbol, name }]
const MAX_ADDED = 8;
const PAGE_SIZE = 12;
const ARTICLE_DAYS = 14;
// This site teaches how to judge investments, never what to buy. So we leave out headlines that tell people
// to buy or sell, rank stocks, or call a price cheap. It's a simple word check, so the odd one can still slip through.
const TIP_HEADLINE = new RegExp([
  "\\b(stocks?|shares?|etfs?|funds?|dividends?)\\b.*\\b(to|should|worth) (buy|buying|sell|selling|own|hold)\\b",
  "\\b(should (you|i|investors)|time to|reasons? to|better|best|top|strong|screaming) (buy|sell|hold|own|avoid|pick)s?\\b",
  "\\b(buy|sell|hold)( or (buy|sell|hold))+\\b", "\\bbuy(ing)? the dip\\b", "\\bbuy now\\b", "\\bbuy rating\\b",
  "\\bbest\\b.*\\b(stocks?|etfs?|funds?|investments?)\\b", "\\b(stocks?|etfs?)\\b.*\\bbetter\\b", "\\bbetter (stock|etf|investment)\\b",
  "\\b(under|over)valued\\b", "\\bprice targets?\\b", "\\b(up|down)grade[sd]?\\b", "\\bmillionaire\\b", "\\bbargain\\b", "\\bno-brainer\\b",
  "\\bnever sell\\b", "^prediction\\b", "\\bthese \\d+ (stocks?|etfs?)\\b", "\\bfair value\\b", "\\binvested in\\b.*\\bworth\\b", "\\bworth more by\\b", "\\bsees (another|\\$)",
].join("|"), "i");
const SYMBOL_OK = /^[A-Z][A-Z.\-]{0,9}$/;

// Short names for well-known tickers (everything else shows the name from search, or just the ticker)
const KNOWN_NAMES = {
  AAPL: "Apple", MSFT: "Microsoft", NVDA: "NVIDIA", GOOGL: "Alphabet (Google)", META: "Meta", AMZN: "Amazon", TSLA: "Tesla",
  KO: "Coca-Cola", JPM: "JPMorgan Chase", V: "Visa", LLY: "Eli Lilly", JNJ: "Johnson & Johnson", XOM: "Exxon Mobil",
};
const STARTERS = ["AAPL", "AMZN", "KO", "JPM", "JNJ"];

const filterBox = document.querySelector("#company-filters");
const articleList = document.querySelector("#article-list");
const articleStatus = document.querySelector("#article-status");
const articleHint = document.querySelector("#article-hint");
const moreBtn = document.querySelector("#article-more");
const removeBtn = document.querySelector("#article-remove");
const addForm = document.querySelector(".search");
const addInput = document.querySelector("#search-input");

const newsCache = {};      // symbol → promise of its articles (so each company is only asked for once)
let selected = "All";
let visiting = null;       // company from the link you followed (shown, but not saved to your list)
let shown = PAGE_SIZE;
let drawId = 0;            // ignores slow answers for a filter you've already left

// ===== Which companies =====
function addedCompanies() {
  try {
    const list = JSON.parse(localStorage.getItem(ADDED_KEY) || "[]");
    return Array.isArray(list) ? list.filter((c) => c && SYMBOL_OK.test(c.symbol)).slice(0, MAX_ADDED) : [];
  } catch {
    return [];
  }
}

function companyList() {
  const added = addedCompanies();
  const holdings = getAccount().holdings;
  const own = Object.keys(holdings).filter((symbol) => holdings[symbol].shares >= 0.0001);
  const symbols = [...new Set([visiting, ...getPins(), ...own, ...added.map((c) => c.symbol)])].filter((s) => s && SYMBOL_OK.test(s));
  const list = symbols.length ? symbols : STARTERS;
  return {
    starter: symbols.length === 0,
    companies: list.slice(0, 15).map((symbol) => ({
      symbol,
      name: KNOWN_NAMES[symbol] || added.find((c) => c.symbol === symbol)?.name || symbol,
      added: added.some((c) => c.symbol === symbol),
    })),
  };
}

// "NIKE INC -CL B" → "Nike"
function tidyCompanyName(text) {
  return String(text || "")
    .replace(/\s+-?\s*CL(ASS)?\s+[A-Z]$/i, "")
    .replace(/[,.]?\s+(INC|CORP|CORPORATION|CO|LTD|PLC|LLC|SA|NV)\.?$/i, "")
    .trim()
    .slice(0, 40)
    .replace(/[A-Z]{4,}/g, (word) => word.charAt(0) + word.slice(1).toLowerCase());
}

// ===== Articles =====
function loadArticles(symbol) {
  if (!newsCache[symbol]) {
    const day = (d) => d.toISOString().slice(0, 10);
    const from = new Date(Date.now() - ARTICLE_DAYS * 24 * 60 * 60 * 1000);
    newsCache[symbol] = fetch(`${ARTICLES_API}/finnhub/company-news?symbol=${encodeURIComponent(symbol)}&from=${day(from)}&to=${day(new Date())}`)
      .then((response) => {
        if (!response.ok) throw new Error(`Server replied ${response.status}`);
        return response.json();
      })
      .then((items) => (Array.isArray(items) ? items : [])
        .filter((n) => n.headline && /^https?:\/\//.test(n.url) && !TIP_HEADLINE.test(n.headline))
        .map((n) => ({ ...n, symbol })));
    newsCache[symbol].catch(() => { delete newsCache[symbol]; });   // failed: try again next time
  }
  return newsCache[symbol];
}

function articleDate(unixSeconds) {
  const hours = Math.round((Date.now() / 1000 - unixSeconds) / 3600);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  return new Date(unixSeconds * 1000).toLocaleDateString("en-SG", { day: "numeric", month: "short" });
}

// One article about two of your companies shows once, with both names
function combine(lists) {
  const byHeadline = new Map();
  lists.flat().sort((a, b) => b.datetime - a.datetime).forEach((n) => {
    const same = byHeadline.get(n.headline);
    if (!same) byHeadline.set(n.headline, { ...n, symbols: [n.symbol] });
    else if (!same.symbols.includes(n.symbol)) same.symbols.push(n.symbol);
  });
  return [...byHeadline.values()];
}

// "All": only the 10 newest per company, so one that's in the news a lot doesn't crowd out the rest
function mixed(lists) {
  return combine(lists.map((list) => [...list].sort((a, b) => b.datetime - a.datetime).slice(0, 10)));
}

function articleRow(n, names) {
  const link = document.createElement("a");
  link.className = "news-item";
  link.href = n.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  const headline = document.createElement("p");
  headline.className = "news-headline";
  headline.textContent = n.headline;   // textContent = safe, never runs code

  const meta = document.createElement("p");
  meta.className = "news-meta";
  n.symbols.forEach((symbol) => {
    const tag = document.createElement("span");
    tag.className = "news-tag";
    tag.textContent = names[symbol] || symbol;
    meta.append(tag);
  });
  meta.append(`${n.source || "Unknown source"} · ${articleDate(n.datetime)}`);
  const newTab = document.createElement("span");
  newTab.className = "sr-only";
  newTab.textContent = " (opens in a new tab)";
  meta.append(newTab);

  link.append(headline, meta);
  return link;
}

// ===== Drawing =====
function drawFilters(companies) {
  filterBox.innerHTML = "";
  [{ symbol: "All", name: "All" }, ...companies].forEach((company) => {
    const button = document.createElement("button");
    button.type = "button";
    const active = company.symbol === selected;
    button.className = `range-btn${active ? " active" : ""}`;
    button.setAttribute("aria-pressed", String(active));
    button.dataset.company = company.symbol;
    button.textContent = company.name;
    filterBox.append(button);
  });
}

async function draw() {
  const id = ++drawId;
  const { companies, starter } = companyList();
  if (selected !== "All" && !companies.some((c) => c.symbol === selected)) selected = "All";
  const current = companies.find((c) => c.symbol === selected);
  const names = Object.fromEntries(companies.map((c) => [c.symbol, c.name]));

  drawFilters(companies);
  articleHint.textContent = starter
    ? "These are just some well-known companies to start with, not suggestions to buy. Add the ones you're interested in above."
    : "Showing companies you've pinned, own in your practice portfolio, or added here.";
  removeBtn.hidden = !(current && current.added);
  if (current) removeBtn.textContent = `Remove ${current.name}`;
  moreBtn.hidden = true;
  articleList.innerHTML = "";
  articleStatus.textContent = "Loading articles…";

  const wanted = current ? [current] : companies;
  const results = await Promise.allSettled(wanted.map((c) => loadArticles(c.symbol)));
  if (id !== drawId) return;

  const lists = results.filter((r) => r.status === "fulfilled").map((r) => r.value);
  const failed = results.length - lists.length;
  if (!lists.length) {
    articleStatus.textContent = "Couldn't load articles right now. Please try again in a minute.";
    return;
  }
  const articles = current ? combine(lists) : mixed(lists);
  if (!articles.length) {
    articleStatus.textContent = current ? `No articles about ${current.name} in the last ${ARTICLE_DAYS} days.` : "No recent articles.";
    return;
  }
  articleStatus.textContent = failed ? "Some companies couldn't load right now." : "";
  articles.slice(0, shown).forEach((n) => articleList.append(articleRow(n, names)));
  moreBtn.hidden = articles.length <= shown;
}

function select(symbol) {
  selected = symbol;
  shown = PAGE_SIZE;
  history.replaceState(null, "", symbol === "All" ? "articles.html" : `articles.html?symbol=${encodeURIComponent(symbol)}`);   // so the link can be shared
  return draw();
}

function addCompany(symbol, name) {
  const added = addedCompanies();
  if (!added.some((c) => c.symbol === symbol) && !getPins().includes(symbol)) {
    if (added.length >= MAX_ADDED) {
      articleStatus.textContent = `You can add up to ${MAX_ADDED} companies. Remove one first.`;
      return;
    }
    localStorage.setItem(ADDED_KEY, JSON.stringify([...added, { symbol, name: tidyCompanyName(name) || symbol }]));
  }
  select(symbol);
}

// ===== Buttons =====
filterBox.addEventListener("click", (event) => {
  const button = event.target.closest("[data-company]");
  if (!button) return;
  select(button.dataset.company);
  filterBox.querySelector(".active").focus();   // the buttons were redrawn: keep keyboard users where they were
});

moreBtn.addEventListener("click", async () => {
  const firstNew = shown;
  shown += PAGE_SIZE;
  await draw();
  articleList.children[firstNew]?.focus();
});

removeBtn.addEventListener("click", () => {
  localStorage.setItem(ADDED_KEY, JSON.stringify(addedCompanies().filter((c) => c.symbol !== selected)));
  select("All");
  filterBox.querySelector(".active").focus();
});

addForm.addEventListener("symbolpick", (event) => {
  addInput.value = "";
  addCompany(event.detail.symbol, event.detail.name);
});

// Pressed "Add" without picking a suggestion: look it up and use the best match
addForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const typed = addInput.value.trim();
  if (!typed) return addInput.focus();
  articleStatus.textContent = `Looking for "${typed}"…`;
  try {
    const response = await fetch(`${ARTICLES_API}/finnhub/search?q=${encodeURIComponent(typed)}&exchange=US`);
    if (!response.ok) throw new Error(`Server replied ${response.status}`);
    const found = ((await response.json()).result || []).filter((r) => SYMBOL_OK.test(r.symbol));
    const match = found.find((r) => r.symbol === typed.toUpperCase()) || found[0];
    if (!match) {
      articleStatus.textContent = `No US-listed company matches "${typed}".`;
      return;
    }
    addInput.value = "";
    addCompany(match.symbol, match.description);
  } catch (error) {
    console.error(error);
    articleStatus.textContent = "Couldn't search right now. Please try again in a minute.";
  }
});

// ===== Start =====
// articles.html?symbol=NKE (e.g. from a stock page) shows that company, without saving it to your list
const askedFor = (new URLSearchParams(location.search).get("symbol") || "").toUpperCase();
if (SYMBOL_OK.test(askedFor)) {
  if (!companyList().companies.some((c) => c.symbol === askedFor)) visiting = askedFor;
  select(askedFor);
} else {
  draw();
}
window.addEventListener("pinchange", draw);
window.addEventListener("accountchange", draw);
