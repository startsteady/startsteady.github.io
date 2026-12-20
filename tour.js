// ===== Welcome tour: a step-by-step walkthrough of the whole site =====
// Starts on Home the first time someone logs in, and walks them page by page through every main section.
// Loaded on: Home, Markets, a stock page, Portfolio, Learn, Challenges and Account.
// "Seen" is saved on the login (user_metadata.tour_seen), so it never repeats on another device.
// Replay any time from the Account page ("Take the tour again").

const TOUR_KEY = "tourState";   // { step } while a tour is running (survives moving between pages)

// target: CSS selector of the element to highlight (null = centre of the screen)
// closest: optional, highlight the nearest surrounding element matching this instead
const TOUR_STEPS = [
  // ----- Home -----
  { page: "index.html", target: null, video: true,
    title: "Welcome to Start Steady 👋",
    body: "A safe place to practise investing and learn how money works. Everything here uses <strong>practice money only</strong>: no real money, no real trades, no risk. Watch the 2-minute video, or go straight to a quick walk around." },
  { page: "index.html", target: ".portfolio-card",
    title: "Your practice account",
    body: "You start with US$100,000 of practice cash, and can choose a different amount on the Portfolio page. This card shows what your investments are worth right now." },
  { page: "index.html", target: ".home-search",
    title: "Find any US stock or fund",
    body: "Type a company name or ticker, like <strong>SPY</strong> (a fund that holds 500 big US companies). You can search from almost any page." },
  { page: "index.html", target: "#continue-learning",
    title: "Your next lesson",
    body: "This always shows the next level to play, plus your XP and investor level." },

  // ----- Markets -----
  { page: "markets.html", target: "#movers-title", closest: "section",
    title: "Today's biggest movers",
    body: "Which popular stocks rose or fell most in the latest session. Big moves are interesting, but they're not a reason to buy on their own." },
  { page: "markets.html", target: "#popular-title", closest: "section",
    title: "Popular stocks and funds",
    body: "Live prices for well-known companies and funds. Tap any one to open its page, or use the buttons to filter by sector." },
  { page: "markets.html", target: 'main a[href="directory.html"]',
    title: "Every US stock and ETF",
    body: "A full A to Z directory, if you want to explore further." },

  // ----- A stock page -----
  { page: "stock.html", url: "stock.html?symbol=SPY", target: ".stock-main",
    title: "Price and chart",
    body: "The latest price, and how it has moved. Switch the time range from 1 day all the way to 5 years." },
  { page: "stock.html", url: "stock.html?symbol=SPY", target: ".quote-stats", closest: ".explain-scope",
    title: "The key numbers",
    body: "Market cap, P/E ratio, dividend yield, beta and more. Tap any <strong>ⓘ</strong> for a plain-English explanation." },
  { page: "stock.html", url: "stock.html?symbol=SPY", target: ".trade-panel",
    title: "Make a practice trade",
    body: "Buy or sell in dollars or shares. It's practice money, so try buying a small amount of SPY if you like." },
  { page: "stock.html", url: "stock.html?symbol=SPY", target: ".pin-btn",
    title: "Pin it to your dashboard",
    body: "Pinned stocks appear on your Home page, so you can follow them easily." },

  // ----- Portfolio -----
  { page: "portfolio.html", target: "#sum-total", closest: ".summary-grid",
    title: "Your account at a glance",
    body: "Your total value, what's invested, your cash, and your profit or loss since you started." },
  { page: "portfolio.html", target: "#value-title", closest: "section",
    title: "How you're doing over time",
    body: "Your account's value each day since you started, against the amount you started with." },
  { page: "portfolio.html", target: "#holdings-title", closest: "section",
    title: "What you own",
    body: "Everything you hold, with profit or loss for each. Below it is every trade you've made, and you can download both as a spreadsheet or reset your practice account any time." },

  // ----- Learn -----
  { page: "learn.html", target: "#xp-total", closest: ".summary-grid",
    title: "Learn as a game",
    body: "Earn stars and XP. Get 3 out of 5 in a level's quiz to pass and unlock the next one." },
  { page: "learn.html", target: "#level-map",
    title: "8 worlds of short levels",
    body: "From budgeting and credit to CPF and building a portfolio. Each takes about 5 minutes. The glossary and calculators are linked at the top of this page." },

  // ----- Challenges -----
  { page: "challenges.html", target: "#level-card",
    title: "Your investor level",
    body: "All your XP adds up, from Beginner to Master Investor." },
  { page: "challenges.html", target: "#challenge-groups",
    title: "Badges for good habits",
    body: "Spreading your money out, investing regularly, being patient. They're tracked automatically, and never awarded for lucky bets." },
  { page: "challenges.html", target: "#leaderboard",
    title: "The monthly leaderboard",
    body: "It ranks the <em>steadiest</em> investors, not the luckiest. It's opt-in, and only your display name is shown." },

  // ----- Account -----
  { page: "account.html", target: "#account-badges",
    title: "You're all set 🎉",
    body: "Your level and badges live here, with the leaderboard switch and your settings. You can replay this tour any time from this page.",
    finish: true },
];

const PAGE_NAMES = {
  "index.html": "Home", "markets.html": "Markets", "stock.html": "a stock page", "portfolio.html": "Portfolio",
  "learn.html": "Learn", "challenges.html": "Challenges", "account.html": "your Account",
};

// ===== State =====
function tourState() {
  try {
    const state = JSON.parse(localStorage.getItem(TOUR_KEY));
    return state && Number.isInteger(state.step) && state.step >= 0 && state.step < TOUR_STEPS.length ? state : null;
  } catch (error) {
    return null;
  }
}

function currentPage() {
  const file = location.pathname.split("/").pop();
  return file === "" ? "index.html" : file;
}

function stepUrl(step) {
  return step.url || step.page;
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ===== Drawing =====
let tourUI = null;        // { shade, ring, card }
let tourTarget = null;    // the element currently highlighted
let tourTall = false;     // true when the highlighted section is taller than most of the screen
let tourIndex = 0;

function removeTourUI() {
  if (tourUI) Object.values(tourUI).forEach((el) => el.remove());
  tourUI = null;
  tourTarget = null;
  document.removeEventListener("keydown", tourKeys);
  window.removeEventListener("resize", placeTour);
  window.removeEventListener("scroll", placeTour, true);
}

function buildTourUI() {
  const shade = document.createElement("div");
  shade.className = "tour-shade";
  const ring = document.createElement("div");
  ring.className = "tour-ring";
  const card = document.createElement("div");
  card.className = "tour-card";
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-modal", "true");
  card.setAttribute("aria-labelledby", "tour-title");
  card.tabIndex = -1;
  document.body.append(shade, ring, card);
  tourUI = { shade, ring, card };
}

// Put the highlight ring around the target, and the card below it (or above, if there's no room)
function placeTour() {
  if (!tourUI) return;
  const { ring, card, shade } = tourUI;
  const narrow = window.innerWidth < 640;

  if (!tourTarget) {
    ring.hidden = true;
    shade.hidden = false;
    card.classList.add("is-centred");
    card.style.top = card.style.left = "";
    return;
  }

  shade.hidden = true;   // the ring's big shadow dims everything else
  ring.hidden = false;
  card.classList.remove("is-centred");
  const pad = 8;
  const r = tourTarget.getBoundingClientRect();
  ring.style.top = `${r.top - pad}px`;
  ring.style.left = `${r.left - pad}px`;
  ring.style.width = `${r.width + pad * 2}px`;
  ring.style.height = `${r.height + pad * 2}px`;

  if (narrow) {
    card.style.top = card.style.left = "";   // pinned to the bottom of the screen by CSS
    return;
  }
  const cardRect = card.getBoundingClientRect();
  if (tourTall) {
    // A very tall section: keep the card in the bottom-right corner so it never covers the section's heading
    card.style.top = `${window.innerHeight - cardRect.height - 16}px`;
    card.style.left = `${window.innerWidth - cardRect.width - 16}px`;
    return;
  }
  const below = r.bottom + pad + 12;
  const above = r.top - pad - 12 - cardRect.height;
  let top = below + cardRect.height <= window.innerHeight ? below : (above >= 8 ? above : Math.max(8, window.innerHeight - cardRect.height - 8));
  let left = Math.min(Math.max(8, r.left), window.innerWidth - cardRect.width - 8);
  card.style.top = `${top}px`;
  card.style.left = `${left}px`;
}

// Wait (up to 4 seconds) for a section that loads after the page, e.g. a stock's price
function findTarget(step) {
  return new Promise((resolve) => {
    if (!step.target) return resolve(null);
    const started = Date.now();
    (function look() {
      let el = document.querySelector(step.target);
      if (el && step.closest) el = el.closest(step.closest) || el;
      const visible = el && el.offsetParent !== null && el.getBoundingClientRect().height > 0;
      if (visible) return resolve(el);
      if (Date.now() - started > 4000) return resolve(null);   // not there: show the card in the centre instead
      setTimeout(look, 150);
    })();
  });
}

async function showStep(index) {
  tourIndex = index;
  const step = TOUR_STEPS[index];
  localStorage.setItem(TOUR_KEY, JSON.stringify({ step: index }));
  removeResumeButton();
  if (!tourUI) buildTourUI();

  tourTarget = await findTarget(step);
  if (index !== tourIndex) return;   // the user moved on while we were waiting

  const next = TOUR_STEPS[index + 1];
  const nextLabel = step.finish ? "Finish"
    : (next && next.page !== step.page ? `Next: ${PAGE_NAMES[next.page]} →` : "Next →");

  tourUI.card.classList.toggle("has-video", Boolean(step.video));
  tourUI.card.innerHTML = `
    <p class="tour-count">Step ${index + 1} of ${TOUR_STEPS.length}</p>
    <h2 id="tour-title" class="tour-title">${step.title}</h2>
    <p class="tour-body">${step.body}</p>
    ${step.video ? `<video class="site-video" controls playsinline preload="none" poster="media/start-steady-overview.jpg" src="media/start-steady-overview.mp4" aria-label="What Start Steady is and how it works, a narrated video"><track kind="captions" src="media/start-steady-overview.vtt" srclang="en" label="English"></video>` : ""}
    <div class="tour-btns">
      ${index > 0 ? `<button type="button" class="range-btn" data-tour="back">← Back</button>` : ""}
      ${step.finish ? `<a href="lesson.html?id=budgeting" class="range-btn" data-tour="level1">Start Level 1</a>` : ""}
      <button type="button" class="btn-gold" data-tour="next">${nextLabel}</button>
    </div>
    ${step.finish ? "" : `<button type="button" class="tour-skip" data-tour="skip">Skip tour</button>`}`;

  if (tourTarget) {
    const rect = tourTarget.getBoundingClientRect();
    tourTall = rect.height > window.innerHeight * 0.6;
    if (tourTall || window.innerWidth < 640) {
      // Tall section, or a phone (where the card sits at the bottom): show the section's top, just under the menu bar
      window.scrollTo({ top: window.scrollY + rect.top - 96, behavior: reduceMotion ? "auto" : "smooth" });
    } else {
      tourTarget.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
    }
  }
  placeTour();
  setTimeout(placeTour, reduceMotion ? 0 : 400);   // again once smooth scrolling has finished
  tourUI.card.querySelector('[data-tour="next"]').focus({ preventScroll: true });

  document.addEventListener("keydown", tourKeys);
  window.addEventListener("resize", placeTour);
  window.addEventListener("scroll", placeTour, true);
}

// ===== Moving through the tour =====
function goToStep(index) {
  if (index < 0 || index >= TOUR_STEPS.length) return;
  const step = TOUR_STEPS[index];
  if (step.page === currentPage()) return showStep(index);
  localStorage.setItem(TOUR_KEY, JSON.stringify({ step: index }));
  location.href = stepUrl(step);   // the tour carries on when that page loads
}

function endTour() {
  localStorage.removeItem(TOUR_KEY);
  removeTourUI();
  removeResumeButton();
  return markTourSeen();
}

async function markTourSeen() {
  if (typeof currentUser !== "undefined" && currentUser) {
    localStorage.setItem("tourSeen", currentUser.id);
    if (!(currentUser.user_metadata && currentUser.user_metadata.tour_seen)) {
      const { error } = await sb.auth.updateUser({ data: { tour_seen: true } });
      if (error) console.warn("Couldn't save that you've seen the tour.", error);
    }
  }
}

function tourKeys(event) {
  if (event.target.closest?.("video")) return;   // arrow keys skip through the video, not the tour
  if (event.key === "Escape") endTour();
  else if (event.key === "ArrowRight") document.querySelector('[data-tour="next"]')?.click();
  else if (event.key === "ArrowLeft") document.querySelector('[data-tour="back"]')?.click();
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-tour]");
  if (!button) return;
  const action = button.dataset.tour;
  if (action === "next") TOUR_STEPS[tourIndex].finish ? endTour() : goToStep(tourIndex + 1);
  else if (action === "back") goToStep(tourIndex - 1);
  else if (action === "skip") endTour();
  else if (action === "level1") {
    event.preventDefault();   // save "seen" first, then open Level 1
    endTour().finally(() => { location.href = button.getAttribute("href"); });
  }
  else if (action === "resume") goToStep(tourState() ? tourState().step : 0);
  else if (action === "replay") startTour();   // "Take the tour again" on the Account page
});

// ===== "Resume tour" button (shown on other pages while a tour is running) =====
function showResumeButton() {
  if (document.querySelector(".tour-resume")) return;
  const wrap = document.createElement("div");
  wrap.className = "tour-resume";
  wrap.innerHTML = `<button type="button" class="btn-gold" data-tour="resume">▶ Resume tour</button>
    <button type="button" class="tour-skip" data-tour="skip" aria-label="End the tour">✕</button>`;
  document.body.append(wrap);
}

function removeResumeButton() {
  document.querySelector(".tour-resume")?.remove();
}

// ===== Start =====
function startTour() {
  goToStep(0);
}

// First login: start automatically on Home if this person hasn't seen the tour
function maybeAutoStart(user) {
  if (!user || currentPage() !== "index.html" || tourState()) return;
  const seen = (user.user_metadata && user.user_metadata.tour_seen) || localStorage.getItem("tourSeen") === user.id;
  if (!seen) startTour();
}

document.addEventListener("DOMContentLoaded", () => {
  const state = tourState();
  if (state) {
    if (TOUR_STEPS[state.step].page === currentPage()) showStep(state.step);
    else showResumeButton();
  }
});

window.addEventListener("authchange", (event) => maybeAutoStart(event.detail.user));
if (typeof currentUser !== "undefined" && currentUser) maybeAutoStart(currentUser);