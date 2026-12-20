// ===== Learn: the level map's data and game rules =====
// Each lesson is a "level": a few short cards, then a 5-question quiz.
// The content of each level lives in lessons/<id>.js. "ready: true" once that file exists.
// "checked" = the date the level's facts were last checked against its sources (shown on the results
// screen with a "Report a mistake" link). Review every level at least once a year and update the date.

const WORLDS = [
  { id: "money",     name: "Money basics",         icon: "💰", blurb: "Budgeting, saving and how money works day to day." },
  { id: "credit",    name: "Borrowing and credit", icon: "💳", blurb: "Debt, credit cards and loans, without the traps." },
  { id: "protect",   name: "Protecting yourself",  icon: "🛡️", blurb: "Insurance, scams and keeping your accounts safe." },
  { id: "basics",    name: "Investing basics",     icon: "🌱", blurb: "How the stock market works." },
  { id: "portfolio", name: "Building a portfolio", icon: "🧱", blurb: "Investing sensibly for the long run." },
  { id: "choosing",  name: "Choosing investments", icon: "🔍", blurb: "How to research and judge an investment yourself, step by step." },
  { id: "singapore", name: "Singapore money",      icon: "🇸🇬", blurb: "CPF, housing, tax and other money rules here at home." },
  { id: "goals",     name: "Life goals",           icon: "🎯", blurb: "Planning for jobs, big purchases and the future." },
];

const LESSONS = [
  // --- World 1: Money basics ---
  { id: "budgeting", world: "money", minutes: 5, ready: true, checked: "2026-11-29",
    title: "Needs, wants and budgeting",
    summary: "Telling needs from wants, and a simple way to plan where your money goes each month." },
  { id: "emergency-fund", world: "money", minutes: 4, ready: true, checked: "2026-11-30",
    title: "Saving and your emergency fund",
    summary: "Why a safety cushion comes first, how big it should be, and where to keep it." },
  { id: "banks-interest", world: "money", minutes: 5, ready: true, checked: "2026-11-30",
    title: "How banks and interest work",
    summary: "Savings accounts, interest rates, and how your deposits are protected in Singapore." },
  { id: "inflation", world: "money", minutes: 4, ready: true, checked: "2026-11-30",
    title: "Inflation: why cash loses value",
    summary: "Why S$100 buys less every year, and what that means for money sitting still." },
  { id: "payslip", world: "money", minutes: 5, ready: true, checked: "2026-11-30",
    title: "Reading your payslip",
    summary: "Gross vs take-home pay, CPF contributions, and what each line on a payslip means." },

  // --- World 2: Borrowing and credit ---
  { id: "good-bad-debt", world: "credit", minutes: 4, ready: true, checked: "2026-11-30",
    title: "Good debt vs bad debt",
    summary: "When borrowing can help you, when it hurts you, and the question to ask before you borrow." },
  { id: "credit-cards", world: "credit", minutes: 5, ready: true, checked: "2026-11-30",
    title: "Credit cards and the minimum-payment trap",
    summary: "How card interest really works, and why paying only the minimum is so expensive." },
  { id: "credit-score", world: "credit", minutes: 4, ready: true, checked: "2026-11-30",
    title: "Your credit score in Singapore",
    summary: "What a credit report is, who checks it, and the habits that keep your score healthy." },
  { id: "loan-rates", world: "credit", minutes: 5, ready: true, checked: "2026-11-30",
    title: "Loans: flat rate vs effective rate",
    summary: "Why a \"low\" advertised loan rate can cost almost twice as much as it sounds." },
  { id: "bnpl", world: "credit", minutes: 4, ready: true, checked: "2026-11-30",
    title: "Buy Now, Pay Later",
    summary: "How BNPL works, its hidden risks, and how to use it without getting into trouble." },

  // --- World 3: Protecting yourself ---
  { id: "insurance-basics", world: "protect", minutes: 6, ready: true, checked: "2026-11-30",
    title: "Insurance basics",
    summary: "MediShield Life, hospital plans, and the difference between term and whole life insurance." },
  { id: "insurance-how-much", world: "protect", minutes: 5, ready: true, checked: "2026-11-30",
    title: "How much insurance you need",
    summary: "Buying the cover you actually need, and avoiding paying for what you don't." },
  { id: "spotting-scams", world: "protect", minutes: 5, ready: true, checked: "2026-11-30",
    title: "Spotting investment scams",
    summary: "The warning signs of a scam, and the official tools to check before you hand over any money." },
  { id: "account-safety", world: "protect", minutes: 4, ready: true, checked: "2026-11-30",
    title: "Keeping your accounts safe",
    summary: "Phishing, fake messages, two-factor authentication and other everyday protections." },

  // --- World 4: Investing basics ---
  { id: "what-is-a-stock", world: "basics", minutes: 4, ready: true, checked: "2026-11-30",
    title: "What is a stock?",
    summary: "What owning a share actually means, why companies sell them, and where they're traded." },
  { id: "how-prices-move", world: "basics", minutes: 5, ready: true, checked: "2026-11-30",
    title: "Why prices move",
    summary: "Supply and demand, company results, news and moods: what really moves a share price." },
  { id: "bonds", world: "basics", minutes: 5, ready: true, checked: "2026-11-30",
    title: "Bonds explained",
    summary: "Lending money to governments and companies, and how bonds differ from shares." },
  { id: "etfs-index-funds", world: "basics", minutes: 5, ready: true, checked: "2026-11-30",
    title: "ETFs and index funds",
    summary: "How one purchase can give you hundreds of companies at once, including Singapore's STI ETFs." },
  { id: "reading-a-stock-page", world: "basics", minutes: 6, ready: true, checked: "2026-11-30",
    title: "Reading a stock page",
    summary: "Market cap, P/E, EPS, the 52-week range and beta, explained with the numbers on this site." },

  // --- World 5: Building a portfolio ---
  { id: "diversification", world: "portfolio", minutes: 4, ready: true, checked: "2026-11-30",
    title: "Don't put all your eggs in one basket",
    summary: "Why spreading money across companies and sectors lowers risk, and how to check your own spread." },
  { id: "risk-volatility", world: "portfolio", minutes: 5, ready: true, checked: "2026-11-30",
    title: "Risk, ups and downs",
    summary: "What volatility means, why time matters, and how to handle a falling market calmly." },
  { id: "compounding", world: "portfolio", minutes: 4, ready: true, checked: "2026-11-30",
    title: "The power of compounding",
    summary: "How returns earn their own returns over time, and the quick \"rule of 72\"." },
  { id: "asset-allocation", world: "portfolio", minutes: 5, ready: true, checked: "2026-11-30",
    title: "Asset allocation for your goals",
    summary: "Mixing shares, bonds and cash to suit how long you can invest and how much risk you can take." },
  { id: "dca", world: "portfolio", minutes: 4, ready: true, checked: "2026-11-30",
    title: "Regular investing (DCA)",
    summary: "Investing a fixed amount every month, and why it beats trying to time the market for most people." },
  { id: "fees", world: "portfolio", minutes: 4, ready: true, checked: "2026-11-30",
    title: "Fees matter more than you think",
    summary: "How small yearly fees quietly eat a big share of your returns over the decades." },
  { id: "dividends-tax", world: "portfolio", minutes: 5, ready: true, checked: "2026-12-06",
    title: "Dividends and tax",
    summary: "How companies pay you to own them, and the tax a Singaporean pays on US dividends." },
  { id: "investing-not-gambling", world: "portfolio", minutes: 5, ready: true, checked: "2026-11-30",
    title: "Investing, trading or gambling?",
    summary: "The habits that separate long-term investing from gambling, and the mind traps everyone falls into." },

  // --- World 6: Choosing investments ---
  { id: "researching-a-company", world: "choosing", minutes: 5, ready: true, checked: "2026-12-05",
    title: "Researching a company",
    summary: "What a business sells, who pays for it, and where to find the facts before you invest." },
  { id: "reading-the-numbers", world: "choosing", minutes: 6, ready: true, checked: "2026-12-05",
    title: "Reading the numbers",
    summary: "Revenue, profit, margins, cash flow and debt: what a company's results really tell you." },
  { id: "cheap-or-expensive", world: "choosing", minutes: 6, ready: true, checked: "2026-12-05",
    title: "Cheap or expensive?",
    summary: "P/E, price-to-book and dividend yield, how to compare them fairly, and the \"value trap\"." },
  { id: "investing-on-sgx", world: "choosing", minutes: 5, ready: true, checked: "2026-12-05",
    title: "Investing on SGX",
    summary: "The STI, blue chips, REITs, board lots and your CDP account." },
  { id: "placing-an-order", world: "choosing", minutes: 5, ready: true, checked: "2026-12-05",
    title: "Placing an order",
    summary: "Market and limit orders, the bid-ask spread, settlement and trading fees." },
  { id: "red-flags", world: "choosing", minutes: 5, ready: true, checked: "2026-12-05",
    title: "Red flags",
    summary: "Hype, \"hot tips\", penny stocks and the warning signs in a company's numbers." },
  { id: "brain-vs-market", world: "choosing", minutes: 5, ready: true, checked: "2026-12-06",
    title: "Your brain vs the market",
    summary: "Fear, greed, overconfidence and the other mind traps that cost investors money." },
  { id: "investing-checklist", world: "choosing", minutes: 5, ready: true, checked: "2026-12-06",
    title: "Your investing checklist",
    summary: "Putting it all together: a simple, repeatable process before you invest." },
  { id: "crypto-risky", world: "choosing", minutes: 6, ready: true, checked: "2026-12-06",
    title: "Crypto, CFDs and other risky bets",
    summary: "Why crypto and leveraged products like CFDs can lose you more than you expect, and how to protect yourself." },

  // --- World 7: Singapore money ---
  { id: "tbills-ssbs", world: "singapore", minutes: 5, ready: true, checked: "2026-11-30",
    title: "T-bills and Savings Bonds",
    summary: "Singapore's lowest-risk ways to earn interest, and how they compare with a bank deposit." },
  { id: "cpf-basics", world: "singapore", minutes: 6, ready: true, checked: "2026-11-30",
    title: "CPF basics",
    summary: "What CPF is, your different CPF accounts, and how much goes in from each payslip." },
  { id: "cpf-housing-retirement", world: "singapore", minutes: 6, ready: true, checked: "2026-11-30",
    title: "CPF for housing and retirement",
    summary: "Using CPF for a home, and how CPF LIFE pays you a monthly income when you retire." },
  { id: "srs", world: "singapore", minutes: 5, ready: true, checked: "2026-11-30",
    title: "The SRS",
    summary: "The Supplementary Retirement Scheme: how it lowers your tax and what the catch is." },
  { id: "housing", world: "singapore", minutes: 6, ready: true, checked: "2026-11-30",
    title: "HDB and housing costs",
    summary: "BTO vs resale, housing loans, and the real monthly cost of owning a home." },
  { id: "income-tax", world: "singapore", minutes: 5, ready: true, checked: "2026-11-30",
    title: "Income tax in Singapore",
    summary: "How Singapore's income tax works, when you start paying it, and common reliefs." },
  { id: "ns-money", world: "singapore", minutes: 5, ready: true, checked: "2026-12-06",
    title: "Money during NS",
    summary: "Your NS allowance, budgeting on it, the NS HOME Awards, and NS pay and tax relief as an NSman." },

  // --- World 8: Life goals ---
  { id: "money-goals", world: "goals", minutes: 4, ready: true, checked: "2026-11-30",
    title: "Setting money goals",
    summary: "Turning \"I want to save\" into clear goals with an amount, a date and a plan." },
  { id: "first-job", world: "goals", minutes: 5, ready: true, checked: "2026-11-30",
    title: "Your first job and salary",
    summary: "Understanding a job offer, your benefits, and what to do with your first pay cheques." },
  { id: "big-purchases", world: "goals", minutes: 5, ready: true, checked: "2026-11-30",
    title: "Planning big purchases",
    summary: "Saving for a laptop, a trip or a wedding without debt, and the true cost of owning a car." },
  { id: "retirement", world: "goals", minutes: 5, ready: true, checked: "2026-11-30",
    title: "Retirement planning",
    summary: "Why starting in your twenties makes such a difference, and how CPF fits in." },
  { id: "financial-independence", world: "goals", minutes: 5, ready: true, checked: "2026-12-06",
    title: "Financial independence explained",
    summary: "What \"financially free\" really means, how people get there, and the myths around it." },
];

// ===== Game rules =====
const QUIZ_LENGTH = 5;
const XP_PER_STAR = 10;

// 3/5 = 1 star (pass), 4/5 = 2 stars, 5/5 = 3 stars
function starsFor(score, total) {
  if (!total) return 0;
  const ratio = score / total;
  if (ratio >= 1) return 3;
  if (ratio >= 0.8) return 2;
  if (ratio >= 0.6) return 1;
  return 0;
}

// ===== Progress (saved in this browser; synced to your account in a later step) =====
const PROGRESS_KEY = "learnProgress";

function getProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY));
    return saved && typeof saved === "object" ? saved : {};
  } catch (error) {
    return {};
  }
}

// Save a quiz result, keeping your best score. Returns the stars for THIS attempt.
function saveQuizResult(id, score, total) {
  const progress = getProgress();
  const previous = progress[id];
  if (!previous || score > previous.score) {
    progress[id] = { score, total, date: new Date().toISOString() };
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    window.dispatchEvent(new CustomEvent("progresschange"));
  }
  return starsFor(score, total);
}

function starsEarned(id) {
  const p = getProgress()[id];
  return p ? starsFor(p.score, p.total) : 0;
}

function totalXP() {
  return LESSONS.reduce((sum, lesson) => sum + starsEarned(lesson.id) * XP_PER_STAR, 0);
}

// Preview mode for testers and demos: add ?preview to any page's address to unlock every level
// for the rest of that browser tab's visit. Normal visitors still unlock levels one by one.
const PREVIEW_ALL = (() => {
  try {
    if (new URLSearchParams(window.location.search).has("preview")) {
      sessionStorage.setItem("previewAll", "1");
    }
    return sessionStorage.getItem("previewAll") === "1";
  } catch {
    return false;
  }
})();

// ===== Before-and-after check (learning-check.html) =====
// The five levels it covers, in the order of its questions. Doing the first check opens all five.
const CHECK_LEVELS = ["diversification", "risk-volatility", "compounding", "fees", "spotting-scams"];
const CHECK_NEEDED = 3;   // new levels to pass before the second check
const CHECK_KEY = "learningCheck";

function getCheck() {
  try {
    const saved = JSON.parse(localStorage.getItem(CHECK_KEY));
    return saved && typeof saved === "object" ? saved : {};
  } catch (error) {
    return {};
  }
}

function saveCheck(check) {
  localStorage.setItem(CHECK_KEY, JSON.stringify(check));
}

// How many of the five levels they've passed since the first check
function newLevels() {
  const { before } = getCheck();
  return before ? CHECK_LEVELS.filter((id, i) => !before.levels[i] && starsEarned(id) > 0).length : 0;
}

// "start", "too-late" (passed too many of the levels already), "learning", "ready" or "done"
function checkState() {
  const { before, after } = getCheck();
  if (after) return "done";
  if (before) return newLevels() >= CHECK_NEEDED ? "ready" : "learning";
  const passed = CHECK_LEVELS.filter((id) => starsEarned(id) > 0).length;
  return CHECK_LEVELS.length - passed < CHECK_NEEDED ? "too-late" : "start";
}

// A level is open if it's the first in its world, or the level before it (same world) has at least 1 star
function isUnlocked(lesson) {
  if (PREVIEW_ALL) return true;
  if (CHECK_LEVELS.includes(lesson.id) && getCheck().before) return true;
  const inWorld = LESSONS.filter((l) => l.world === lesson.world);
  const index = inWorld.findIndex((l) => l.id === lesson.id);
  return index === 0 || starsEarned(inWorld[index - 1].id) > 0;
}