// ===== Practice account (shared by every page) =====
// Every visitor starts with US$100,000 of PRACTICE money unless they choose another amount on the
// Portfolio page. Nothing here is real money.
// For now it's saved in this browser (localStorage). In Block 5 it moves to your account.
//
// Saved shape:
// {
//   cash: 100000,
//   startingCash: 100000,                              // US$ you began with (missing on older accounts = 100,000)
//   startedAs: { amount: 5000, currency: "SGD" },      // only if you typed a Singapore-dollar amount
//   holdings: { AAPL: { shares: 2, cost: 708.14 } },   // cost = total paid for the shares you still own
//   trades: [ { id, time, side: "buy" | "sell", symbol, shares, price, total, profit? } ],   // newest first
//   createdAt: "2026-11-25T06:00:00.000Z"
// }

const PRACTICE_KEY = "practiceAccount";
const STARTING_CASH = 100000;   // the default
const START_MIN = 100;          // smallest and largest starting amount, in the currency you type it in
const START_MAX = 1000000;

// Money is kept to the cent, shares to 4 decimal places (so you can buy part of a share)
const roundMoney = (n) => Math.round(n * 100) / 100;
const roundShares = (n) => Math.round(n * 10000) / 10000;

function practiceMoney(n) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

function newAccount(startingCash = STARTING_CASH, startedAs = null) {
  const account = { version: 1, cash: startingCash, startingCash, holdings: {}, trades: [], createdAt: new Date().toISOString() };
  if (startedAs) account.startedAs = startedAs;
  return account;
}

// What this account began with, in US$. Accounts made before you could choose have no startingCash.
function startingCashOf(account) {
  const amount = Number(account && account.startingCash);
  return amount > 0 && Number.isFinite(amount) ? amount : STARTING_CASH;
}

// "US$100,000", or "S$5,000 (US$3,846.15)" if you typed Singapore dollars
function startingCashText(account) {
  const plain = (n) => n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
  const usd = `US$${plain(startingCashOf(account))}`;
  const typed = account.startedAs;
  return typed && typed.currency === "SGD" && Number(typed.amount) > 0 ? `S$${plain(Number(typed.amount))} (${usd})` : usd;
}

// Read the account (creates a fresh one the first time)
function getAccount() {
  try {
    const saved = JSON.parse(localStorage.getItem(PRACTICE_KEY));
    if (saved && typeof saved.cash === "number" && saved.holdings && Array.isArray(saved.trades)) {
      return saved;
    }
  } catch (error) {
    console.warn(error);
  }
  const account = newAccount();
  saveAccount(account);
  return account;
}

// Save it, and tell any page that's listening that it changed
function saveAccount(account) {
  localStorage.setItem(PRACTICE_KEY, JSON.stringify(account));
  window.dispatchEvent(new CustomEvent("accountchange"));
}

// Start fresh. With no amount given, you get the same starting money as before.
function resetAccount(startingCash, startedAs = null) {
  let account;
  if (startingCash === undefined) {
    const old = getAccount();
    account = newAccount(startingCashOf(old), old.startedAs || null);
  } else {
    account = newAccount(startingCash, startedAs);
  }
  saveAccount(account);
  return account;
}

// ===== Buy =====
// Returns { ok: true, trade } or { ok: false, error: "message to show" }
function practiceBuy(symbol, shares, price) {
  shares = roundShares(shares);
  if (!(shares > 0)) return { ok: false, error: "Enter how many shares to buy." };
  if (!(price > 0)) return { ok: false, error: "There's no live price right now, so the trade can't go through." };

  const account = getAccount();
  const total = roundMoney(shares * price);
  if (total < 1) return { ok: false, error: "The smallest trade is $1." };
  if (total > account.cash) {
    return { ok: false, error: `Not enough practice cash. You have ${practiceMoney(account.cash)} available.` };
  }

  const holding = account.holdings[symbol] || { shares: 0, cost: 0 };
  holding.shares = roundShares(holding.shares + shares);
  holding.cost = roundMoney(holding.cost + total);
  account.holdings[symbol] = holding;
  account.cash = roundMoney(account.cash - total);

  const trade = { id: Date.now(), time: new Date().toISOString(), side: "buy", symbol, shares, price, total };
  account.trades.unshift(trade);
  saveAccount(account);
  return { ok: true, trade };
}

// ===== Sell =====
// Profit = what you sold for − what those shares cost you (average cost)
function practiceSell(symbol, shares, price) {
  shares = roundShares(shares);
  if (!(shares > 0)) return { ok: false, error: "Enter how many shares to sell." };
  if (!(price > 0)) return { ok: false, error: "There's no live price right now, so the trade can't go through." };

  const account = getAccount();
  const holding = account.holdings[symbol];
  if (!holding || holding.shares <= 0) return { ok: false, error: `You don't own any ${symbol} shares yet.` };
  if (shares > holding.shares) return { ok: false, error: `You only own ${holding.shares} ${symbol} shares.` };

  const total = roundMoney(shares * price);
  const sellingAll = shares >= holding.shares;
  const costOfSold = sellingAll ? holding.cost : roundMoney(holding.cost * (shares / holding.shares));
  const profit = roundMoney(total - costOfSold);

  if (sellingAll) {
    delete account.holdings[symbol];
  } else {
    holding.shares = roundShares(holding.shares - shares);
    holding.cost = roundMoney(holding.cost - costOfSold);
  }
  account.cash = roundMoney(account.cash + total);

  const trade = { id: Date.now(), time: new Date().toISOString(), side: "sell", symbol, shares, price, total, profit };
  account.trades.unshift(trade);
  saveAccount(account);
  return { ok: true, trade };
}