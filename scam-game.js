// ===== Spot the scam: 10 made-up messages, "Scam" or "Looks real", then the clues =====
// Every message, name, number and web address here is made up ("Harbour Bank" and "QuickShop" don't exist).
// Rules checked on 6 Dec 2026 against ScamShield (phishing, job, investment, e-commerce and government official
// impersonation scam pages; Add, Check, Tell) and gov.sg (gov.sg SMS Sender ID explainer).

const SCAM_MESSAGES = [
  {
    channel: "SMS", from: "HarbourBank",
    text: "Harbour Bank: Your account has been suspended due to unusual activity. Verify your details within 24 hours to avoid closure: harbourbank-verify.co/login",
    scam: true,
    clues: ["A link in an SMS from a \"bank\"", "A deadline to rush you", "Asks you to log in through the link"],
    rule: "ScamShield: banks will never send clickable links by SMS. Never click links in unsolicited messages, even if they look like they're from your bank."
  },
  {
    channel: "SMS", from: "HarbourBank",
    text: "Harbour Bank: A card transaction of SGD 45.20 was made on 05 Dec. If you did not make this transaction, please call the number on the back of your card.",
    scam: false,
    clues: ["No link", "Doesn't ask for any details, codes or money", "Tells you to use a number you already have"],
    rule: "This looks like a normal alert. Even so, if you're worried, check in your bank's official app or call the number on your card, never a number given in a message."
  },
  {
    channel: "WhatsApp", from: "+65 8xxx xxxx (unknown)",
    text: "Hi! I'm Rachel from a hiring agency 😊 Part-time job from home: earn $200 to $500 a day just liking videos. To unlock higher-paying tasks, top up $50 first. Your money will be returned with commission!",
    scam: true,
    clues: ["Big pay for very simple tasks", "You must pay or top up before earning", "An unknown number messaging you out of the blue"],
    rule: "ScamShield: a job is likely a scam if it asks you to pay upfront or use your own money for tasks."
  },
  {
    channel: "Phone call", from: "Unknown number",
    text: "\"This is an officer from the Monetary Authority of Singapore. Your bank account has been linked to money laundering. To protect your money during the investigation, you must transfer it to a safe account now. Do not tell anyone, or you may be arrested.\"",
    scam: true,
    clues: ["Threatens you with a crime", "Asks you to transfer money to a \"safe account\"", "Tells you to keep it secret"],
    rule: "ScamShield: government officials will never ask you to transfer money over a phone call, ask for your bank log-in details, or transfer your call to the Police."
  },
  {
    channel: "Telegram", from: "Wealth Club VIP (group)",
    text: "🚀 Our members earn a GUARANTEED 20% a month with zero risk. Only 5 slots left today! Send $1,000 to our account manager to start. Screenshots of profits below 👇",
    scam: true,
    clues: ["\"Guaranteed\" high returns with \"zero risk\"", "Pressure: only a few slots left", "Profit screenshots instead of a track record you can check"],
    rule: "ScamShield: high returns at low or no risk, plus pressure to act fast, are signs of an investment scam. Check the MAS Financial Institutions Directory and Investor Alert List, and deal only with MAS-regulated firms."
  },
  {
    channel: "SMS", from: "gov.sg",
    text: "CPF Board: Your CPF statement for this year is ready. To view it, log in to the CPF website or app with Singpass. This is an automated message sent by the Singapore Government.",
    scam: false,
    clues: ["Sent from the gov.sg sender ID", "Starts with the agency's full name and ends with the automated-message note", "Asks for nothing: no money, codes or replies"],
    rule: "gov.sg: government SMSes come from the single sender ID \"gov.sg\", and telcos block fake ones that look like it. Even so, open the official website or app yourself rather than tapping a link."
  },
  {
    channel: "SMS", from: "+65 9xxx xxxx",
    text: "CPF Board: You are entitled to a $600 payout. Claim before midnight at cpf-payout-claim.com and enter your Singpass ID, password and the code we send you.",
    scam: true,
    clues: ["A government message from an ordinary mobile number, not gov.sg", "Asks for your Singpass details and a one-time code", "A link and a midnight deadline"],
    rule: "ScamShield: never share your Singpass details or one-time passwords (OTPs) with anyone. Real government SMSes come from \"gov.sg\"."
  },
  {
    channel: "QuickShop chat", from: "Seller: ticketdeals88",
    text: "Concert tickets, 2 for $120 (half price!) 🔥 Many people asking, so first to pay gets them. Please pay by bank transfer, not through the app, so I can save on fees. I'll send the tickets right after.",
    scam: true,
    clues: ["A very attractive price for a limited time", "Asks you to pay outside the platform's secure payment", "Rushes you: \"first to pay\""],
    rule: "ScamShield: e-commerce scams often offer a great price for a limited time and ask you to pay outside the platform's secure payment option."
  },
  {
    channel: "QuickShop chat", from: "Buyer: jun_wei_cycles",
    text: "Hi, is your bicycle still available? Could I see it and pay you through the app when we meet on Saturday?",
    scam: false,
    clues: ["Wants to see the item first", "Pays through the platform", "No links, codes or upfront payments"],
    rule: "None of ScamShield's red flags here. Keep the deal and payment inside the platform, and be wary if the buyer later sends links or asks you to pay a \"fee\" to receive money."
  },
  {
    channel: "Phone call", from: "Caller says: Harbour Bank",
    text: "\"Hello, I'm calling from Harbour Bank's fraud team. We've blocked a suspicious payment on your card. To cancel it, please read me the 6-digit OTP we just sent to your phone.\"",
    scam: true,
    clues: ["Asks you to read out a one-time password (OTP)", "A caller you didn't expect, claiming to be your bank", "Uses a scary \"suspicious payment\" to make you act fast"],
    rule: "ScamShield: never disclose OTPs, or your internet banking details, to anyone. Hang up and call the number on the back of your card."
  }
];

const gameRoot = document.querySelector("#scam-root");
let order = [];
let round = 0;
let correct = 0;

function escapeText(str) {
  return str.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function shuffled(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showGame(html) {
  gameRoot.innerHTML = html;
  const heading = gameRoot.querySelector("h2");
  if (heading) heading.focus({ preventScroll: true });
}

function startGame() {
  order = shuffled(SCAM_MESSAGES);
  round = 0;
  correct = 0;
  showRound();
}

function showRound() {
  const m = order[round];
  showGame(`
    <div class="lesson-top">
      <span class="level-number">Message ${round + 1} of ${order.length}</span>
      <span class="level-number">Score: ${correct}</span>
    </div>
    <h2 class="lesson-question" tabindex="-1">Scam, or looks real?</h2>
    <figure class="scam-message">
      <figcaption><span class="scam-channel">${m.channel}</span> · From: <strong>${escapeText(m.from)}</strong></figcaption>
      <p>${escapeText(m.text)}</p>
    </figure>
    <div class="quiz-options scam-choices">
      <button type="button" class="quiz-option" data-guess="scam">🚩 Scam</button>
      <button type="button" class="quiz-option" data-guess="real">✓ Looks real</button>
    </div>
    <div id="scam-feedback" class="quiz-feedback" hidden aria-live="polite"></div>`);
}

function guess(saysScam) {
  const m = order[round];
  const buttons = gameRoot.querySelectorAll("[data-guess]");
  if (buttons[0].disabled) return;   // already answered
  const right = saysScam === m.scam;
  if (right) correct++;
  buttons.forEach((btn) => {
    btn.disabled = true;
    const isScamBtn = btn.dataset.guess === "scam";
    if (isScamBtn === m.scam) btn.classList.add("correct");
    else if (isScamBtn === saysScam) btn.classList.add("wrong");
  });

  const last = round === order.length - 1;
  const feedback = gameRoot.querySelector("#scam-feedback");
  feedback.innerHTML = `
    <p class="quiz-verdict ${right ? "up" : "down"}">${right ? "✓ Correct!" : "✗ Not quite."} This one ${m.scam ? "is a scam" : "looks real"}.</p>
    <p class="label">${m.scam ? "Red flags" : "Why it looks real"}</p>
    <ul class="scam-clues">${m.clues.map((c) => `<li>${escapeText(c)}</li>`).join("")}</ul>
    <p>${escapeText(m.rule)}</p>
    <button type="button" class="btn-gold" data-action="next">${last ? "See my score →" : "Next message →"}</button>`;
  feedback.hidden = false;
  gameRoot.querySelector('[data-action="next"]').focus({ preventScroll: true });
}

function showScore() {
  try {
    localStorage.setItem("scamGameDone", "1");   // ticks off step 3 of "Start here" on Home
  } catch (error) {
    console.warn(error);
  }
  const total = order.length;
  const message = correct === total ? "Perfect! Scammers will have a hard time with you."
    : correct >= total - 2 ? "Great eye. Keep checking before you click."
    : "Scams are designed to fool people. Now you know the clues to look for.";
  showGame(`
    <div class="result">
      <p class="level-number">Spot the scam</p>
      <h2 class="greeting" tabindex="-1">${correct} out of ${total}</h2>
      <p class="result-score">${message}</p>
      <div class="result-mission">
        <p class="label">Remember</p>
        <ul class="scam-clues">
          <li>Not sure? Call the 24/7 ScamShield Helpline on <a class="help-number" href="tel:1799">1799</a>, or talk to someone you trust.</li>
          <li>Never share your Singpass details, banking log-ins or OTPs with anyone.</li>
          <li>Real messages from banks don't have clickable links, and government officials will never ask you to transfer money over the phone.</li>
        </ul>
        <a class="card-link" href="help.html#help-scams">What to do if you've been scammed →</a>
      </div>
      <div class="lesson-nav result-actions">
        <button type="button" class="range-btn" data-action="restart">Play again (new order)</button>
        <a class="range-btn" href="learn.html">Back to Learn</a>
      </div>
    </div>`);
}

gameRoot.addEventListener("click", (event) => {
  const g = event.target.closest("[data-guess]");
  if (g) return guess(g.dataset.guess === "scam");
  const action = event.target.closest("[data-action]");
  if (!action) return;
  if (action.dataset.action === "next") {
    if (round < order.length - 1) { round++; showRound(); } else showScore();
  } else if (action.dataset.action === "restart" || action.dataset.action === "start") {
    startGame();
  }
});
