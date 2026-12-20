// ===== News: leaves out stock-tip headlines, and links to the full story =====
// This site teaches how to judge investments, never what to buy. So wherever we show news (Home, stock pages and
// Articles) we leave out headlines that tell people to buy or sell, rank or recommend stocks, guess future prices,
// or promise income. It's only a word check on the headline, so the odd one can still slip through.
// Plain news stays: results, deals, new products, court cases, and shares going up or down.

const TIP_HEADLINE = new RegExp([
  // Telling people to buy, sell or hold
  "\\b(stocks?|shares?|etfs?|funds?|dividends?)\\b.*\\b(to|should|worth) (buy|buying|sell|selling|own|hold|accumulate|watch|avoid|consider)\\b",
  "\\b(should (you|i|investors|retirees)|time to|reasons? to|chance to|better|best|top|strong|screaming|smart(er|est)?) (buy|sell|hold|own|avoid|pick)s?\\b",
  "\\b(buy|sell|hold),?( (or|and) (buy|sell|hold))+\\b", "\\bbuy, sell\\b", "\\bbuy(ing)? (?!now,? pay)(the|this|that|these|those|high|low|more|now|it|opportunit\\w*)\\b",
  "\\b(a|still a|finally a|strong|5-year|long-term) (buy|sell|hold)\\b", "\\b(buy|sell|hold|neutral|outperform|overweight|underweight) (rating|call|signal)s?\\b",
  "\\bat '?‘?(buy|sell|hold|neutral|outperform|overweight)\\b", "\\bworth (buying|owning|holding|a look)\\b", "\\b(take|taking) profits?\\b", "\\bprofit-taking\\b",
  "\\b(i'd|i’d|i'm|i’m|i am|i would|we'd|we’d|he'd|he’d|i can only)\\b.*\\b(buy|buying|own|hold|holding|pick|putting|sell|selling)\\b",
  "\\b(scoop|load|loads|loading|stock) up (shares|on)\\b", "\\baccumulate\\b", "\\bnever sell\\b", "\\bhold forever\\b", "\\bown forever\\b", "\\bfor the next \\d+ years\\b",
  "\\b(buy|sell|hold|own|bargain|cheap|upside|undervalued|overvalued|overdone|safest)\\b.*\\?",
  "^buy (?!now,? pay)", "\\b(stop|keep|start|stopped|kept) (buying|selling)\\b(?! (its|their))", "\\bload up\\b", "\\bdip buy(ing)?\\b", "\\bprice i['’]d pay\\b", "\\bstaying away from\\b", "\\binvestable\\b", "\\bwouldn['’]t (buy|sell)\\b", "\\bisn['’]t cheap\\b", "\\b(expensive|priced) (one|right|in)\\b",
  // Ranking or recommending
  "\\b(top|favou?rite|preferred|stock|internet|software)\\b.*\\bpicks?\\b", "\\b20(2[7-9]|3\\d) winners?\\b",
  "\\bbest\\b.*\\b(stocks?|etfs?|funds?|investments?|buys?)\\b", "\\b(stocks?|etfs?)\\b.*\\bbetter\\b", "\\bbetter\\b.*\\b(stock|etf|investment)\\b",
  "\\b(top|favou?rite|value|growth|dividend|ai) (stock )?picks?\\b", "\\btop \\d+ picks\\b", "\\b(top|favou?rite|no-brainer|unstoppable|must-own|magnificent|monster)\\b.*\\b(stocks?|etfs?|dividends?|buys?)\\b(?! (exchange|market))",
  "\\b(these|those|this|one|two|three|four|five|\\d+) (\\S+ ){0,5}(stocks?|etfs?|dividend kings?)\\b(?!.*\\b(fell|fall|rose|rise|jump|drop|gain)\\b)",
  "\\bstrategist picks\\b", "\\bbillionaires?\\b", "\\bcramer\\b", "\\bcathie wood\\b", "\\bark invest\\b", "\\bburry\\b", "\\bhedge funds?\\b.*\\b(stocks?|bullish|favou?rite)\\b",
  "\\bwhich .*\\b(stock|etf|fund)\\b", "\\b(stock|share)s? .* vs\\.? ", "\\bvs\\.? .*\\b(stock|etf)\\b", "\\btrending stock\\b", "\\binvestors are watching\\b",
  "\\bmillionaire\\b", "\\b(get|got) rich\\b", "\\bbargain\\b", "\\bno-brainer\\b", "\\bstupid cheap\\b", "\\bundervalued\\b", "\\bovervalued\\b", "\\bfair value\\b", "\\bvaluation\\b",
  // Analysts and guesses about future prices
  "\\bprice targets?\\b", "\\$\\d[\\d,.]* target\\b", "\\btarget (from|for 20|says)\\b", "\\btargets raised\\b", "\\banalyst['’]s target\\b", "\\bs&p 500 target\\b", "\\bgoes bullish\\b", "\\bit['’]s bullish\\b", "\\bgains lie ahead\\b", "\\b(climb|jump|gain|fall|drop|double|bounce)\\b[^?]*\\d+%\\?", "\\bjanuary bounce\\b", "\\bbottom by\\b", "\\brock bottom\\b", "\\bhas got room to\\b", "\\binitiations?\\b", "\\btargets? (of|to|at|by|holds?|price)\\b.*\\$?\\d", "\\b(raises|cuts|lifts|lowers|hikes|trims|slashes|boosts)\\b.*\\btarget\\b", "\\bstreet-high\\b", "\\banalysts?.? target\\b",
  "\\b(up|down)grade[sd]?\\b", "\\bupside\\b", "\\bdownside\\b", "\\b(bull|bear|bullish|bearish) (case|call|calls|on|thesis)\\b", "\\bbuy ratings?\\b", "\\bjump on the\\b",
  "\\b(could|can|will|may|might|should|would)\\b.*\\b(stocks?|shares?|etfs?)\\b", "\\b(stocks?|shares?|etfs?)\\b.*\\b(could|can|will|may|might|should|would)\\b(?!.*\\b(dividend date|split)\\b)",
  "\\b(stocks?|etfs?)\\b.*\\b(for|in|into|by) 20(2[7-9]|3\\d)\\b", "\\bprediction\\b", "\\bsees (another|\\$|\\d+%)", "\\bsees \\S+( \\S+)? stock at\\b", "\\b(analyst )?forecasts? for (monday|tuesday|wednesday|thursday|friday)\\b",
  "\\b\\S+ to \\$\\d+\\?", "\\bbreak ?out\\b", "\\bdue for\\b", "\\bmark your calendars\\b", "\\bstock fans\\b", "\\bsleeper\\b", "\\b(next|real|biggest) (\\S+ ){0,3}winner\\b", "\\bred flags?\\b",
  // "Is this stock…?" opinion pieces
  "^(?!why (is|are|did)\\b|what['’]s going on).*\\b(is|are|has|does|do|should|how|what if)\\b.*\\b(stocks?|shares?|etfs?)\\b.*\\?",
  // Income and "if you had invested" stories
  "\\binvested in\\b", "\\bif you(’d|'d| had)? invest", "\\bworth more by\\b", "\\$[\\d,.]+( million)?\\b.*\\b(dividends?|portfolio|nest egg|a month|each month|per month)\\b",
  "\\bdividends?\\b.*\\b(portfolio|income|paycheck|check|retire\\w*|for life)\\b", "\\bretire(e|es|ment|d)?\\b", "\\bdividend (stocks?|kings?|aristocrats?|dollars)\\b",
].join("|"), "i");

function isTipHeadline(headline) {
  return TIP_HEADLINE.test(String(headline || ""));
}

// The line under each headline that shows where the full story is, e.g. "Read it on Yahoo Finance ↗".
// The whole row is the link, so this is just text inside it.
const PUBLISHER_NAMES = { Yahoo: "Yahoo Finance", SeekingAlpha: "Seeking Alpha" };
function readStoryLine(source) {
  const line = document.createElement("p");
  line.className = "news-read";
  line.textContent = source ? `Read it on ${PUBLISHER_NAMES[source] || source} ` : "Read the full story ";
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  const newTab = document.createElement("span");
  newTab.className = "sr-only";
  newTab.textContent = "(opens in a new tab)";
  line.append(arrow, newTab);
  return line;
}

// A brief summary for under the headline. The text is the publisher's own, sent with the news feed. We tidy it and
// keep it to a sentence or two. Returns "" (show the headline only) if it's missing, an advert, a web address or a stock tip.
const SUMMARY_MAX = 220;
const NOT_A_SUMMARY = /^https?:|^today['’]s big story|^for questions about|^cnbc brings you|email \S+@\S+/i;
function storySummary(article) {
  // Feeds sometimes send "&amp;" or tags. DOMParser only reads the text: nothing in it is run or loaded
  let text = new DOMParser().parseFromString(String(article.summary || ""), "text/html").body.textContent;
  text = text.replace(/\s+/g, " ").trim()
    .replace(/^(quick read|key (takeaways|points))[:\s]*/i, "")
    .replace(/^[A-Z][\w.]+\.com\s*[-–—]+\s*/, "");
  if (text.length < 40 || NOT_A_SUMMARY.test(text) || text === String(article.headline).trim()) return "";
  text = shortenText(text);
  return isTipHeadline(text) ? "" : text;
}

// Whole sentences if they fit, otherwise cut between two words and add "…"
function shortenText(text) {
  // No full stop at the end: the feed cut it off, maybe in the middle of a word, so drop the last word
  if (text.length <= SUMMARY_MAX) return /\w$/.test(text) ? `${text.slice(0, text.lastIndexOf(" "))}…` : text;
  const start = text.slice(0, SUMMARY_MAX);
  const ends = [...start.matchAll(/[.!?]["”’)]?(?= [A-Z“"])/g)]
    .filter((m) => m.index >= 60 && !/\b([A-Z]|Inc|Corp|Co|Ltd|Mr|Mrs|Ms|Dr|St|vs|No|Jan|Feb|Aug|Sept?|Oct|Nov|Dec)$/.test(start.slice(0, m.index)));
  if (ends.length) {
    const last = ends[ends.length - 1];
    return start.slice(0, last.index + last[0].length);
  }
  return `${start.slice(0, start.lastIndexOf(" ")).replace(/[\s,;:–—-]+$/, "")}…`;
}

function summaryLine(article) {
  const text = storySummary(article);
  if (!text) return "";   // append("") adds nothing you can see
  const line = document.createElement("p");
  line.className = "news-summary";
  line.textContent = text;   // textContent = safe, never runs code
  return line;
}
