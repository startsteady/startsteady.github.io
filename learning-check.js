// ===== Before-and-after check: 5 questions before you learn, 5 similar ones after =====
// Two matched sets. Each visitor is randomly given one set first and the other second, so a set that happens to be
// easier can't look like learning. Nothing leaves this browser unless the visitor chooses to share (learning-check.sql).
// CHECK_LEVELS, getCheck(), saveCheck() and checkState() are in lessons.js.

const checkRoot = document.querySelector("#check-root");

// Same order as CHECK_LEVELS. answer = position of the right option. Numbers worked out in code (yearly compounding).
const CHECK_TOPICS = ["Spreading your risk", "Big falls", "Compounding", "Fees", "Scams"];
const CHECK_SETS = {
  A: [
    { q: "You own shares in three Singapore banks. Which change would spread your risk the most?",
      options: ["Buy shares in a fourth Singapore bank", "Put more into the bank that has done best", "Move some into a fund holding hundreds of companies in many industries and countries", "Buy more shares in all three banks"], answer: 2,
      explain: "Banks in one country tend to rise and fall together. Owning many companies across industries and countries means one piece of bad news hurts you less." },
    { q: "A fund falls 25%. Roughly how much does it need to gain to get back to where it started?",
      options: ["20%", "25%", "33%", "50%"], answer: 2,
      explain: "$100 falls 25% to $75. Getting from $75 back to $100 is a gain of $25 on $75, which is about 33%." },
    { q: "You put $1,000 somewhere that earns 5% a year, and leave everything in. Roughly how much is there after 20 years?",
      options: ["$1,050", "$2,000", "$2,650", "$5,000"], answer: 2,
      explain: "Without compounding you'd have $2,000. Because each year's 5% is also earned on past growth, you'd have about $2,650." },
    { q: "Two made-up funds both earn 6% a year before fees. One charges 0.3% a year, the other 1.3%. You put $10,000 in each for 25 years. Roughly how big is the gap at the end?",
      options: ["About $100", "About $2,500", "About $8,500", "There's no gap"], answer: 2,
      explain: "A 1% fee sounds tiny, but it's taken every year, and you also lose the growth on that money. Here the gap is about $8,500." },
    { q: "A stranger adds you to a Telegram group full of screenshots of big profits. An \"analyst\" offers you a place if you transfer $500 today. What's the best next step?",
      options: ["Send a small amount first to test it", "Ask other members if it's real", "Send nothing, and check with ScamShield on 1799", "Ask for the analyst's licence, then pay if they send one"], answer: 2,
      explain: "Other members and documents can be fake, and small test payments are often \"paid back\" to win your trust. Check using a number you find yourself, never one they give you." },
  ],
  B: [
    { q: "You own shares in four American computer-chip makers and nothing else. What's the biggest problem with that?",
      options: ["Four companies is too many to keep track of", "American shares always fall more than others", "One piece of bad news for chip makers could hit all four at once", "There's no problem, four companies is well spread"], answer: 2,
      explain: "Companies in the same industry tend to rise and fall together. Owning many companies across industries and countries spreads your risk better." },
    { q: "A fund falls 40%. Roughly how much does it need to gain to get back to where it started?",
      options: ["40%", "50%", "67%", "80%"], answer: 2,
      explain: "$100 falls 40% to $60. Getting from $60 back to $100 is a gain of $40 on $60, which is about 67%." },
    { q: "You put $2,000 somewhere that earns 4% a year, and leave everything in. Roughly how much is there after 30 years?",
      options: ["$2,080", "$4,400", "$6,490", "$12,000"], answer: 2,
      explain: "Without compounding you'd have $4,400. Because each year's 4% is also earned on past growth, you'd have about $6,490." },
    { q: "Two made-up funds both earn 5% a year before fees. One charges 0.4% a year, the other 1.4%. You put $20,000 in each for 20 years. Roughly how big is the gap at the end?",
      options: ["About $200", "About $4,000", "About $8,600", "There's no gap"], answer: 2,
      explain: "A 1% fee sounds tiny, but it's taken every year, and you also lose the growth on that money. Here the gap is about $8,600." },
    { q: "An investing app says your $300 has grown to $900. To withdraw it, you must first pay a $90 \"tax\". What's the best next step?",
      options: ["Pay it, you'd still be $510 ahead", "Ask them to take the $90 out of the $900", "Pay nothing more, and call your bank and the police", "Wait for it to grow before paying"], answer: 2,
      explain: "Paying a fee or tax to get your own money out is a classic scam sign, and the $900 is probably only a number on a screen. Stop paying and tell your bank straight away." },
  ],
};
const CONFIDENCE = ["Not at all confident", "A little confident", "Somewhat confident", "Confident", "Very confident"];
const NOT_SURE = -1;

let phase = "before";   // or "after"
let step = 0;
let round = [];         // this round's questions, options shuffled
let picks = [];         // true / false for each topic

function showCheck(html) {
  checkRoot.innerHTML = html;
  checkRoot.querySelector("[tabindex='-1']")?.focus({ preventScroll: true });
  if (checkRoot.getBoundingClientRect().top < 0) checkRoot.scrollIntoView();
}

const levelsPassed = () => CHECK_LEVELS.map((id) => starsEarned(id) > 0);
const countRight = (list) => list.filter(Boolean).length;

function levelList() {
  return `<ul class="check-levels">${CHECK_LEVELS.map((id) => {
    const lesson = LESSONS.find((l) => l.id === id);
    const done = starsEarned(id) > 0;
    return `<li><a class="card-link" href="lesson.html?id=${id}">${lesson.title}</a> <span class="section-note">${done ? "✓ Passed" : `${lesson.minutes} min`}</span></li>`;
  }).join("")}</ul>`;
}

// ===== Screens =====
function showHome() {
  const state = checkState();
  if (state === "start") {
    showCheck(`
      <h2 class="lesson-question" tabindex="-1">First check: what do you know now?</h2>
      <p>Five questions and one about how confident you feel. It isn't a test, so don't look anything up. If you don't know, pick "I'm not sure". That helps you more than a lucky guess.</p>
      <p>Then do some short levels and come back for five different questions. You'll see both scores at the end.</p>
      <p class="section-note">Your answers stay on this device unless you choose to share them.</p>
      <div class="lesson-nav"><span></span><button type="button" class="btn-gold" data-action="begin">Start →</button></div>`);
  } else if (state === "too-late") {
    showCheck(`
      <h2 class="lesson-question" tabindex="-1">You've already learned this</h2>
      <p>This check compares what you know before and after five levels. You've passed most of them already, so there's no "before" left to measure. Nice work.</p>
      <p><a class="card-link" href="learn.html">Find your next level →</a></p>`);
  } else if (state === "learning") {
    const left = CHECK_NEEDED - newLevels();
    showCheck(`
      <h2 class="lesson-question" tabindex="-1">First check done. Now learn.</h2>
      <p>Pass ${left} more of these levels to unlock your second check. All five are open to you now, and doing all five gives you the fairest result.</p>
      ${levelList()}
      ${shareBox()}`);
  } else if (state === "ready") {
    showCheck(`
      <h2 class="lesson-question" tabindex="-1">Ready for your second check?</h2>
      <p>Five different questions on the same five topics, then you'll see both scores.</p>
      ${levelsPassed().every(Boolean) ? "" : `<p>You haven't done every level yet. You can finish them first or check now.</p>${levelList()}`}
      <div class="lesson-nav"><span></span><button type="button" class="btn-gold" data-action="begin">Start the second check →</button></div>
      ${shareBox()}`);
  } else showResult();
}

// Sharing is off until they press the button. They can stop at any time, which also deletes what was sent.
function shareBox(message = "") {
  const { share } = getCheck();
  return `
    <div class="result-mission" id="share-box">
      <p class="label">Help improve Start Steady · optional</p>
      ${share
        ? `<p>You're sharing your answers anonymously. Thank you.</p>
           <button type="button" class="range-btn" data-action="unshare">Stop sharing and delete them</button>`
        : `<p>May we keep a copy of your answers from both checks, to see if the lessons work? We'd save which questions you got right, your confidence, which of the five levels you've passed and the dates. No name, email or account. Please only share if you're 13 or older.</p>
           <button type="button" class="range-btn" data-action="share">Share anonymously</button>`}
      <p id="share-status" role="status">${message}</p>
    </div>`;
}

function begin() {
  const check = getCheck();
  phase = check.before ? "after" : "before";
  // Remember the order now, so leaving halfway and coming back can't show both sets
  if (!check.firstSet) saveCheck({ ...check, firstSet: Math.random() < 0.5 ? "A" : "B" });
  const { firstSet } = getCheck();
  const set = phase === "before" ? firstSet : firstSet === "A" ? "B" : "A";
  round = CHECK_SETS[set].map((q) => {
    const options = q.options.map((text, i) => ({ text, right: i === q.answer }));
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return { ...q, options };
  });
  step = 0;
  picks = [];
  showQuestion();
}

function showQuestion() {
  const q = round[step];
  showCheck(`
    <p class="level-number">Question ${step + 1} of ${round.length + 1}</p>
    <h2 class="lesson-question" tabindex="-1">${q.q}</h2>
    <div class="quiz-options">
      ${q.options.map((o, i) => `<button type="button" class="quiz-option" data-pick="${i}">${o.text}</button>`).join("")}
      <button type="button" class="quiz-option check-unsure" data-pick="${NOT_SURE}">I'm not sure</button>
    </div>`);
}

function showConfidence() {
  showCheck(`
    <p class="level-number">Question ${round.length + 1} of ${round.length + 1}</p>
    <h2 class="lesson-question" tabindex="-1">How confident do you feel about making sensible decisions with your money and investments?</h2>
    <div class="quiz-options">
      ${CONFIDENCE.map((text, i) => `<button type="button" class="quiz-option" data-confidence="${i + 1}">${text}</button>`).join("")}
    </div>`);
}

function pick(index) {
  picks.push(index !== NOT_SURE && round[step].options[index].right);   // no right/wrong shown until the end
  step++;
  if (step < round.length) showQuestion(); else showConfidence();
}

function finish(confidence) {
  const check = getCheck();
  if (check[phase]) return showHome();   // already done in another tab
  saveCheck({ ...check, [phase]: { correct: picks, confidence, levels: levelsPassed(), sent: false } });
  showHome();
  sendAnswers();
}

function showResult() {
  const { before, after, firstSet } = getCheck();
  const b = countRight(before.correct);
  const a = countRight(after.correct);
  const second = CHECK_SETS[firstSet === "A" ? "B" : "A"];
  const first = CHECK_SETS[firstSet];
  const message = a > b ? "You got more right the second time."
    : a === b ? (a === 5 ? "Full marks both times." : "The same score both times. The topics below show what to look at again.")
    : "Fewer right this time. That happens, since the questions were different. The topics below show what to look at again.";
  const mark = (right) => right ? `<span class="up">✓ Right</span>` : `<span class="down">✗ Missed</span>`;
  const answerLine = (q) => `<p><strong>${q.q}</strong><br>Answer: ${q.options[q.answer]}. ${q.explain}</p>`;
  showCheck(`
    <div class="result">
      <p class="level-number">Your before and after</p>
      <h2 class="greeting" tabindex="-1">${b} → ${a} out of 5</h2>
      <p class="result-score">Confidence: ${before.confidence} → ${after.confidence} out of 5</p>
      <p class="result-note">${message} Five questions is a small check, not a grade.</p>
    </div>
    <ul class="check-topics">
      ${CHECK_TOPICS.map((topic, i) => `
        <li>
          <div class="check-topic-row"><strong>${topic}</strong><span>Before: ${mark(before.correct[i])} · After: ${mark(after.correct[i])}</span></div>
          <details><summary>See the questions and answers</summary>${answerLine(first[i])}${answerLine(second[i])}</details>
          ${after.correct[i] ? "" : `<a class="card-link" href="lesson.html?id=${CHECK_LEVELS[i]}">Go over this level →</a>`}
        </li>`).join("")}
    </ul>
    ${shareBox()}
    <div class="lesson-nav result-actions"><a class="range-btn" href="learn.html">Back to Learn</a></div>`);
}

// ===== Sharing =====
let sending = null;
function sendAnswers() {
  return sending ||= sendUnsent().finally(() => { sending = null; });
}

// Sends whatever hasn't been sent yet. Returns false if something couldn't be saved (tried again on the next visit)
async function sendUnsent() {
  const call = async (name, values) => {
    const { error } = await sb.rpc(name, values);
    if (error) throw error;
  };
  const markSent = (part) => {
    const latest = getCheck();
    if (latest[part]) saveCheck({ ...latest, [part]: { ...latest[part], sent: true } });
  };
  try {
    let check = getCheck();
    if (check.share && check.before && !check.before.sent) {
      await call("save_check_before", { p_id: check.id, p_first_set: check.firstSet, p_correct: check.before.correct, p_confidence: check.before.confidence, p_levels: check.before.levels });
      markSent("before");
    }
    check = getCheck();
    if (check.share && check.after && !check.after.sent) {
      await call("save_check_after", { p_id: check.id, p_correct: check.after.correct, p_confidence: check.after.confidence, p_levels: check.after.levels });
      markSent("after");
    }
    return true;
  } catch (error) {
    console.warn("Couldn't share the check answers", error);
    return false;
  }
}

function redrawShare(message) {
  const box = checkRoot.querySelector("#share-box");
  if (!box) return;
  box.outerHTML = shareBox(message);
  checkRoot.querySelector("#share-box button").focus({ preventScroll: true });
}

async function share() {
  if (sending) await sending;   // that run started before sharing was on, so it would skip these answers
  saveCheck({ ...getCheck(), share: true, id: getCheck().id || crypto.randomUUID() });
  redrawShare("Saving…");
  redrawShare(await sendAnswers() ? "Saved." : "We couldn't save them just now. We'll try again next time you open this page.");
}

async function unshare() {
  if (sending) await sending;   // don't let a save arrive after the delete
  try {
    const { error } = await sb.rpc("delete_check", { p_id: getCheck().id });
    if (error) throw error;
  } catch (error) {
    console.warn("Couldn't delete the shared answers", error);
    return redrawShare("We couldn't delete them just now. Please try again in a minute.");
  }
  const check = getCheck();
  const unsent = (part) => part && { ...part, sent: false };
  saveCheck({ ...check, share: false, id: null, before: unsent(check.before), after: unsent(check.after) });
  redrawShare("Deleted. Your answers are now only on this device.");
}

checkRoot.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const { pick: choice, confidence, action } = button.dataset;
  if (choice !== undefined) pick(Number(choice));
  else if (confidence) finish(Number(confidence));
  else if (action === "begin") begin();
  else if (action === "share") share();
  else if (action === "unshare") unshare();
});

showHome();
sendAnswers();
