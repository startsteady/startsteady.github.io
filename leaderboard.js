// ===== Leaderboard: the monthly Steadiness score =====
// Steadiness score = this month's return ÷ how much your portfolio swung up and down each day.
// Smooth, steady growth scores well; a lucky all-in bet with wild swings scores badly.
// Your score is saved to your own account row; others only see it if you opt in (Account page).

const LB_RULES = { minHoldings: 3, minInvestedShare: 0.1, minDays: 10 };   // 0.1 = 10% of the money you started with
const LB_MIN_SWING = 0.25;   // % — stops a near-zero swing from producing a silly score

// This month in Singapore time, e.g. "2026-12" (the leaderboard resets at midnight SGT on the 1st)
function leaderboardMonth(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Singapore", year: "numeric", month: "2-digit" }).formatToParts(date);
  const get = (type) => parts.find((p) => p.type === type).value;
  return `${get("year")}-${get("month")}`;
}

function swingLabel(swing) {
  if (swing < 0.5) return "Low";
  if (swing < 1.5) return "Medium";
  return "High";
}

// points: daily values [{ label: "2026-12-01", value }] (the same ones the Portfolio value chart uses)
// Returns { qualified, missing: [reasons], days, returnPct, swing, score }
function computeSteadiness(points, account, month = leaderboardMonth()) {
  const daily = points.filter((p) => p.label !== "Now");
  const inMonth = daily.filter((p) => p.label.slice(0, 7) === month);
  const before = daily.filter((p) => p.label.slice(0, 7) < month);
  const series = [...(before.length ? [before[before.length - 1]] : []), ...inMonth].map((p) => p.value);

  // Who qualifies
  const held = Object.keys(account.holdings).filter((s) => account.holdings[s].shares >= 0.0001);
  const invested = held.reduce((sum, s) => sum + account.holdings[s].cost, 0);
  const missing = [];
  if (held.length < LB_RULES.minHoldings) missing.push(`hold at least ${LB_RULES.minHoldings} different investments (you have ${held.length})`);
  const minInvested = startingCashOf(account) * LB_RULES.minInvestedShare;
  if (invested < minInvested) missing.push(`have at least ${LB_RULES.minInvestedShare * 100}% of your starting money invested (US$${minInvested.toLocaleString("en-US", { maximumFractionDigits: 2 })})`);
  if (inMonth.length < LB_RULES.minDays) missing.push(`${LB_RULES.minDays} trading days of data this month (you have ${inMonth.length})`);

  // Daily returns, their average size of swing (standard deviation), and the month's return
  const returns = [];
  for (let i = 1; i < series.length; i++) {
    if (series[i - 1] > 0) returns.push(series[i] / series[i - 1] - 1);
  }
  let returnPct = null, swing = null, score = null;
  if (returns.length >= 2) {
    const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + (r - mean) ** 2, 0) / (returns.length - 1);
    swing = Math.sqrt(variance) * 100;
    returnPct = (series[series.length - 1] / series[0] - 1) * 100;
    score = returnPct / Math.max(swing, LB_MIN_SWING);
    score = Math.max(-100, Math.min(100, score));
  }

  return { qualified: missing.length === 0 && score !== null, missing, days: inMonth.length, returnPct, swing, score };
}

// Save your latest score to your own account row (only while logged in). Called from the Portfolio page.
let lastSavedScore = null;
let pendingScore = null;   // worked out before the login check finished; saved once it does
async function saveLeaderboardScore(result) {
  // Remember it in this browser too, so the Challenges page can show your score or what's still needed
  try {
    localStorage.setItem("leaderboardStatus", JSON.stringify({ ...result, month: leaderboardMonth() }));
  } catch (error) {
    console.warn(error);
  }

  if (typeof sb === "undefined" || typeof currentUser === "undefined" || !currentUser) {
    pendingScore = result;
    return;
  }
  pendingScore = null;
  const round2 = (n) => Math.round(n * 100) / 100;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const row = {
    lb_month: leaderboardMonth(),
    lb_score: result.qualified ? round2(result.score) : null,   // not qualified → not ranked
    lb_return: result.returnPct === null ? null : round2(clamp(result.returnPct, -100, 300)),
    lb_swing: result.swing === null ? null : round2(clamp(result.swing, 0, 100)),
  };
  const key = JSON.stringify(row);
  if (key === lastSavedScore) return;   // nothing new to save

  const { error } = await sb.from("profiles").update({ ...row, lb_updated: new Date().toISOString() }).eq("id", currentUser.id);
  if (error) {
    console.warn("Couldn't save your leaderboard score yet.", error);
    return;
  }
  lastSavedScore = key;
}

window.addEventListener("authchange", (event) => {
  if (event.detail.user && pendingScore) saveLeaderboardScore(pendingScore);
});