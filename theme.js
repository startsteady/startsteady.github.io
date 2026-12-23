// ===== Light / dark mode =====

// 1. Runs in the <head>, before the page is drawn, so there's no flash of the wrong colours.
//    Uses the saved choice, or the device's setting on a first visit.
(function () {
  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch {
    // storage not available: just follow the device
  }
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  document.documentElement.dataset.theme = saved || (prefersLight ? "light" : "dark");
})();

// 1b. The site icon in the browser tab (and on a phone's home screen), added to every page
(function () {
  const icons = [
    { rel: "icon", href: "favicon.svg", type: "image/svg+xml" },
    { rel: "icon", href: "favicon.ico", sizes: "48x48" },
    { rel: "apple-touch-icon", href: "apple-touch-icon.png" },
  ];
  icons.forEach((icon) => {
    const link = document.createElement("link");
    Object.assign(link, icon);
    document.head.appendChild(link);
  });
})();

// 2. Switch theme, remember it, and tell the charts to recolour
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // storage not available: the switch still works for this visit
  }
  updateThemeButton();
  window.dispatchEvent(new CustomEvent("themechange", { detail: theme }));
}

// 3. Show ☀ in dark mode (click for light) and ☾ in light mode (click for dark)
function updateThemeButton() {
  const button = document.querySelector(".theme-toggle");
  if (!button) return;
  const isLight = document.documentElement.dataset.theme === "light";
  const label = isLight ? "Switch to dark mode" : "Switch to light mode";
  button.textContent = isLight ? "☾" : "☀";
  button.setAttribute("aria-label", label);
  button.title = label;
}

// 4. Once the page has loaded, connect the button and add the skip link, footer + phone tab bar
document.addEventListener("DOMContentLoaded", () => {
  updateThemeButton();
  const button = document.querySelector(".theme-toggle");
  if (button) {
    button.addEventListener("click", () => {
      const isLight = document.documentElement.dataset.theme === "light";
      setTheme(isLight ? "dark" : "light");
    });
  }
  addSkipLink();
  addSiteFooter();
  addTabBar();
});

// 5. The same small footer on every page: practice-only reminder + About, Get help, Privacy & terms, Accessibility
function addSiteFooter() {
  if (document.querySelector(".site-footer")) return;
  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `<p>Practice money only · Not financial advice · <a href="about.html">About</a> · <a href="video.html">Video</a> · <a href="articles.html">Articles</a> · <a href="settings.html">Settings</a> · <a href="help.html">Get help</a> · <a href="https://docs.google.com/forms/d/e/1FAIpQLSd1o6Mp1QMBjQVKJwj9BrBCz5kGmEr7lg94jRLayms9SnwpsQ/viewform" target="_blank" rel="noopener">Give feedback</a> · <a href="legal.html">Privacy &amp; terms</a> · <a href="accessibility.html">Accessibility</a></p>`;
  document.body.appendChild(footer);
}

// 6. Phones: a tab bar fixed to the bottom of the screen, built from the menu links at the top.
//    CSS shows it only on small screens (and hides the top links there).
const TAB_ICONS = {
  "index.html": '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  "markets.html": '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  "portfolio.html": '<path d="M12 3v9h9"/><path d="M20.5 15A9 9 0 1 1 9 3.5"/>',
  "learn.html": '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M8 7h7"/>',
  "challenges.html": '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M16 6h3a3 3 0 0 1-3 4"/><path d="M8 6H5a3 3 0 0 0 3 4"/><path d="M12 13v4"/><path d="M8 21h8"/><path d="M10 17h4v4h-4z"/>'
};

function addTabBar() {
  if (document.querySelector(".tab-bar")) return;
  const links = [...document.querySelectorAll(".nav > a.nav-link")];
  if (!links.length) return;

  const bar = document.createElement("nav");
  bar.className = "tab-bar";
  bar.setAttribute("aria-label", "Main tabs");   // distinct from the header's "Main" nav, which stays visible

  links.forEach((link) => {
    const href = link.getAttribute("href");
    const isActive = link.classList.contains("active");
    const tab = document.createElement("a");
    tab.href = href;
    tab.className = isActive ? "tab-link active" : "tab-link";
    if (isActive) tab.setAttribute("aria-current", "page");
    tab.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${TAB_ICONS[href] || ""}</svg><span></span>`;
    tab.querySelector("span").textContent = link.textContent.trim();
    bar.appendChild(tab);
  });

  document.body.appendChild(bar);
  document.body.classList.add("has-tab-bar");
}

// 7. "Skip to content": the first thing a keyboard user reaches, jumps straight past the menu
function addSkipLink() {
  const main = document.querySelector("main");
  if (!main || document.querySelector(".skip-link")) return;
  if (!main.id) main.id = "main-content";
  main.setAttribute("tabindex", "-1");   // lets the jump move keyboard focus into the page
  const link = document.createElement("a");
  link.className = "skip-link";
  link.href = `#${main.id}`;
  link.textContent = "Skip to content";
  document.body.prepend(link);
}

// 8. Reduced motion: if the device asks for less motion, charts appear without animating.
//    Runs the moment the Chart.js script has loaded, before the page scripts draw their charts.
document.addEventListener("load", (event) => {
  if (event.target.tagName !== "SCRIPT" || !window.Chart) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) window.Chart.defaults.animation = false;
}, true);