// ===== Your Home page layout =====
// Which sections show on Home, and in what order. You change it on settings.html.
// Loaded in the <head> of index.html and settings.html, so Home is arranged before it's drawn.
// Saved in this browser and, while you're logged in, with your login (user_metadata.home_layout), so it follows you.

const HOME_LAYOUT_KEY = "homeLayout";
const HOME_LAYOUT_PENDING = "homeLayoutPending";   // "1" = changed here, not yet saved to your account

const HOME_SECTIONS = [
  { id: "portfolio", selector: ".portfolio-card", name: "Practice portfolio", about: "What your practice account is worth right now." },
  { id: "search", selector: ".home-search", name: "Search", about: "Find any US stock or fund." },
  { id: "start", selector: "#start-here", name: "Start here", about: "Three first steps for new people. Goes away once they're done." },
  { id: "learn", selector: "#continue-learning", name: "Continue learning", about: "Your next lesson, XP and stars." },
  { id: "dashboard", selector: ".dashboard", name: "Your dashboard", about: "The stocks you've pinned." },
  { id: "news", selector: ".dashboard-news", name: "News for your stocks", about: "Headlines about your pinned stocks." },
];
const HOME_IDS = HOME_SECTIONS.map((section) => section.id);

// Keep only sections we know, each once; anything missing goes at the end
function cleanHomeLayout(value) {
  const list = (items) => (Array.isArray(items) ? [...new Set(items)].filter((id) => HOME_IDS.includes(id)) : []);
  const order = list(value && value.order);
  return { order: [...order, ...HOME_IDS.filter((id) => !order.includes(id))], hidden: list(value && value.hidden).sort() };
}

function savedHomeLayout() {
  try {
    return JSON.parse(localStorage.getItem(HOME_LAYOUT_KEY));
  } catch {
    return null;
  }
}

function getHomeLayout() {
  return cleanHomeLayout(savedHomeLayout());
}

function saveHomeLayout(layout) {
  localStorage.setItem(HOME_LAYOUT_KEY, JSON.stringify(cleanHomeLayout(layout)));
  localStorage.setItem(HOME_LAYOUT_PENDING, "1");
  scheduleLayoutPush();
}

// ===== Arrange the Home page =====
function applyHomeLayout() {
  const main = document.querySelector("main");
  const hero = document.querySelector(".home-hero");
  if (!main || !hero) return;

  const { order, hidden } = getHomeLayout();
  const elements = Object.fromEntries(HOME_SECTIONS.map((section) => [section.id, document.querySelector(section.selector)]));
  const shown = order.filter((id) => !hidden.includes(id));
  HOME_IDS.forEach((id) => elements[id].classList.toggle("home-off", hidden.includes(id)));

  // The portfolio card and search sit beside the greeting while they come first; otherwise they're full-width rows
  const firstOther = shown.findIndex((id) => id !== "portfolio" && id !== "search");
  const top = firstOther === -1 ? shown : shown.slice(0, firstOther);
  hero.classList.toggle("search-first", top[0] === "search");
  hero.classList.toggle("no-card", !top.includes("portfolio"));

  top.forEach((id) => hero.append(elements[id]));
  const end = document.querySelector("#home-customise");   // always stays last
  [...shown.filter((id) => !top.includes(id)), ...hidden].forEach((id) => main.insertBefore(elements[id], end));
}

// ===== Keep it with your login =====
let layoutPushTimer = null;

function scheduleLayoutPush() {
  clearTimeout(layoutPushTimer);
  layoutPushTimer = setTimeout(pushHomeLayout, 500);
}

async function pushHomeLayout() {
  if (typeof currentUser === "undefined" || !currentUser) return;
  const layout = getHomeLayout();
  const { error } = await sb.auth.updateUser({ data: { home_layout: layout } });
  if (error) {
    console.warn("Couldn't save your Home layout to your account yet; will try again next time.", error);
    return;
  }
  if (JSON.stringify(getHomeLayout()) === JSON.stringify(layout)) localStorage.removeItem(HOME_LAYOUT_PENDING);
}

window.addEventListener("authchange", (event) => {
  const { user, event: type } = event.detail;
  if (type === "SIGNED_OUT") {
    clearTimeout(layoutPushTimer);
    localStorage.removeItem(HOME_LAYOUT_KEY);   // (sync.js does the same on pages without this file)
    localStorage.removeItem(HOME_LAYOUT_PENDING);
    applyHomeLayout();
    window.dispatchEvent(new CustomEvent("homelayoutchange"));
    return;
  }
  if (!user) return;

  const fromAccount = user.user_metadata && user.user_metadata.home_layout;
  // Changed here but not saved yet, or your account doesn't have a layout yet: this browser's copy wins
  if (localStorage.getItem(HOME_LAYOUT_PENDING) === "1" || (!fromAccount && savedHomeLayout())) {
    scheduleLayoutPush();
    return;
  }
  if (!fromAccount) return;
  const layout = cleanHomeLayout(fromAccount);
  if (JSON.stringify(layout) === JSON.stringify(getHomeLayout())) return;
  localStorage.setItem(HOME_LAYOUT_KEY, JSON.stringify(layout));
  applyHomeLayout();
  window.dispatchEvent(new CustomEvent("homelayoutchange"));
});
