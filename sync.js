// ===== Cloud saving (runs on every page) =====
// While you're logged in, your practice account, pinned stocks, currency choice, Learn progress and badges are saved to
// your account in Supabase, so they follow you to any device. This browser keeps a working copy.
//
// Rules:
//  - Log in on a device → your saved copy is loaded (the page refreshes once if it was different).
//  - First login ever → whatever you did as a guest in this browser is saved to your new account.
//  - Any change (trade, pin, currency, reset) → saved to your account a moment later.
//  - Learn progress is merged, not replaced: each level keeps its best score from any device.
//  - Badges are merged too: a badge earned on any device is kept, with the earliest date it was earned.
//  - Log out → your data is removed from this browser (it stays safe in your account).

const SYNC_KEYS = { account: "practiceAccount", pins: "pinnedStocks", currency: "displayCurrency", progress: "learnProgress", badges: "challengeProgress" };
const PENDING_KEY = "syncPending";   // "1" = this browser has changes not yet saved to the account

let syncUser = null;       // the logged-in user
let syncReady = false;     // true once the saved copy has been loaded (so old data never overwrites it)
let lastSynced = null;     // the data as last loaded/saved, to skip saving when nothing changed
let pushTimer = null;

function readJSON(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    return null;
  }
}

function isPlainObject(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

// What this browser currently has
function localSnapshot() {
  const pins = readJSON(SYNC_KEYS.pins);
  const progress = readJSON(SYNC_KEYS.progress);
  const badges = readJSON(SYNC_KEYS.badges);
  return {
    account: readJSON(SYNC_KEYS.account),
    pins: Array.isArray(pins) ? pins : [],
    currency: localStorage.getItem(SYNC_KEYS.currency) || "USD",
    progress: isPlainObject(progress) ? progress : {},
    badges: isPlainObject(badges) ? badges : {},
  };
}

// Combine two sets of Learn progress, keeping the best score for each level
function mergeProgress(a, b) {
  const merged = {};
  [a, b].forEach((set) => {
    if (!isPlainObject(set)) return;
    Object.entries(set).forEach(([id, result]) => {
      if (!isPlainObject(result) || typeof result.score !== "number" || typeof result.total !== "number" || result.total <= 0) return;
      const best = merged[id];
      if (!best || result.score / result.total > best.score / best.total) merged[id] = result;
    });
  });
  return merged;
}

// Combine two sets of badges ({ id: date earned }), keeping every badge with the earliest date
function mergeBadges(a, b) {
  const merged = {};
  [a, b].forEach((set) => {
    if (!isPlainObject(set)) return;
    Object.entries(set).forEach(([id, date]) => {
      if (typeof date !== "string" || date.length > 40 || Number.isNaN(Date.parse(date))) return;
      if (!merged[id] || Date.parse(date) < Date.parse(merged[id])) merged[id] = date;
    });
  });
  return merged;
}

// Compare data without caring about key order (the database may store keys in a different order)
function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(",")}}`;
  }
  return JSON.stringify(value === undefined ? null : value);
}

function sameData(a, b) {
  return stableStringify(a) === stableStringify(b);
}

// ===== Save this browser's data to the account =====
async function pushNow() {
  clearTimeout(pushTimer);
  if (!syncUser || !syncReady) return;

  const local = localSnapshot();
  const name = (syncUser.user_metadata && syncUser.user_metadata.display_name) || null;
  const { error } = await sb.from("profiles").upsert({
    id: syncUser.id,
    display_name: name ? String(name).slice(0, 40) : null,
    account: local.account,
    pins: local.pins.slice(0, 5),
    currency: local.currency,
    progress: local.progress,
    badges: local.badges,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.warn("Couldn't save to your account yet; will try again on the next change.", error);
    return;
  }
  lastSynced = local;
  localStorage.removeItem(PENDING_KEY);
}

// Called after any change; waits a moment so several quick changes are saved together
function schedulePush() {
  if (!syncUser || !syncReady) return;
  if (lastSynced && sameData(localSnapshot(), lastSynced)) return;   // nothing new
  localStorage.setItem(PENDING_KEY, "1");
  clearTimeout(pushTimer);
  pushTimer = setTimeout(pushNow, 300);
}

// Used by the Log out button so nothing unsaved is lost
async function flushSync() {
  if (syncUser && syncReady && localStorage.getItem(PENDING_KEY) === "1") await pushNow();
}

// ===== Load the account's saved copy into this browser =====
async function pullFromCloud(user) {
  const { data, error } = await sb.from("profiles").select("account, pins, currency, progress, badges").eq("id", user.id).maybeSingle();
  if (error) {
    console.warn("Couldn't load your saved data; changes won't be saved until the page is refreshed.", error);
    return;   // syncReady stays false, so this browser can't overwrite your saved copy
  }
  if (!syncUser || syncUser.id !== user.id) return;   // logged out meanwhile
  syncReady = true;

  const cloudProgress = data && isPlainObject(data.progress) ? data.progress : {};
  const mergedProgress = mergeProgress(cloudProgress, localSnapshot().progress);
  const cloudBadges = data && isPlainObject(data.badges) ? data.badges : {};
  const mergedBadges = mergeBadges(cloudBadges, localSnapshot().badges);

  // First login, or this browser has changes that didn't finish saving: this browser's copy wins
  // (but Learn progress and badges from other devices are still kept)
  if (!data || !data.account || localStorage.getItem(PENDING_KEY) === "1") {
    localStorage.setItem(SYNC_KEYS.progress, JSON.stringify(mergedProgress));
    localStorage.setItem(SYNC_KEYS.badges, JSON.stringify(mergedBadges));
    await pushNow();
    return;
  }

  const cloud = { account: data.account, pins: Array.isArray(data.pins) ? data.pins : [], currency: data.currency || "USD", progress: mergedProgress, badges: mergedBadges };
  lastSynced = { ...cloud, progress: cloudProgress, badges: cloudBadges };   // what the account really has right now
  // This browser had levels or badges the account didn't
  const progressIsNew = !sameData(mergedProgress, cloudProgress) || !sameData(mergedBadges, cloudBadges);

  if (!sameData(localSnapshot(), cloud)) {
    localStorage.setItem(SYNC_KEYS.account, JSON.stringify(cloud.account));
    localStorage.setItem(SYNC_KEYS.pins, JSON.stringify(cloud.pins));
    localStorage.setItem(SYNC_KEYS.currency, cloud.currency);
    localStorage.setItem(SYNC_KEYS.progress, JSON.stringify(cloud.progress));
    localStorage.setItem(SYNC_KEYS.badges, JSON.stringify(cloud.badges));
    if (progressIsNew) localStorage.setItem(PENDING_KEY, "1");   // saved after the refresh
    // Refresh once so every part of the page shows your saved data (never more than once in a row)
    if (sessionStorage.getItem("syncReloaded") !== "1") {
      sessionStorage.setItem("syncReloaded", "1");
      window.location.reload();
      return;
    }
    if (progressIsNew) schedulePush();   // couldn't refresh again, so save now instead
    return;
  }
  sessionStorage.removeItem("syncReloaded");
  if (progressIsNew) schedulePush();
}

// ===== React to logging in and out =====
function startSync(user) {
  if (syncUser && syncUser.id === user.id) return;   // already syncing for this person
  syncUser = user;
  syncReady = false;
  lastSynced = null;
  setTimeout(() => pullFromCloud(user), 0);   // run after Supabase finishes its own login work
}

window.addEventListener("authchange", (event) => {
  const { user, event: type } = event.detail;
  if (type === "SIGNED_OUT") {
    syncUser = null;
    syncReady = false;
    lastSynced = null;
    localStorage.removeItem(SYNC_KEYS.account);
    localStorage.removeItem(SYNC_KEYS.pins);
    localStorage.removeItem(SYNC_KEYS.progress);
    localStorage.removeItem(SYNC_KEYS.badges);
    localStorage.removeItem("scamGameDone");    // "Start here" ticks on Home
    localStorage.removeItem("startHereHidden");
    localStorage.removeItem("homeLayout");         // how Home is arranged (home-layout.js)
    localStorage.removeItem("homeLayoutPending");
    localStorage.removeItem("learningCheck");   // before-and-after check: the next person here starts their own
    localStorage.removeItem("articleCompanies");
    localStorage.removeItem("investorLevel");   // challenge-watcher.js's record of your level
    localStorage.removeItem(PENDING_KEY);
    return;
  }
  if (user) startSync(user);
});

// If auth.js already knew who was logged in before this file ran
if (typeof currentUser !== "undefined" && currentUser) startSync(currentUser);

// ===== Notice changes made anywhere on the page =====
window.addEventListener("accountchange", schedulePush);    // trades and resets (portfolio.js)
window.addEventListener("currencychange", schedulePush);   // currency choice (currency.js)
window.addEventListener("progresschange", schedulePush);   // quiz results (lessons.js)
window.addEventListener("challengechange", schedulePush);  // new badges (challenges.js)

// Pins (pins.js) don't announce changes, so wrap savePins once every script has loaded
document.addEventListener("DOMContentLoaded", () => {
  if (typeof savePins === "function") {
    const originalSavePins = savePins;
    savePins = function (pins) {
      originalSavePins(pins);
      schedulePush();
    };
  }
});

// Leaving or hiding the page: save straight away if anything is waiting
document.addEventListener("visibilitychange", () => {
  if (document.hidden && localStorage.getItem(PENDING_KEY) === "1") pushNow();
});