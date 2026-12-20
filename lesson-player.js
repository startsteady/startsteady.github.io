// ===== Level player: cards → 5-question quiz → results (stars, XP, unlock) → optional "Go deeper" card =====
// The level's content comes from lessons/<id>.js, which calls registerLesson({...}).

const lessonRoot = document.querySelector("#lesson-root");
const lessonId = new URLSearchParams(window.location.search).get("id");
const lessonInfo = LESSONS.find((l) => l.id === lessonId);

let content = null;     // what lessons/<id>.js registered
let cardIndex = 0;
let questions = [];     // quiz questions with shuffled options
let questionIndex = 0;
let score = 0;
let resultsHTML = "";    // the results screen, kept so "Back to results" can show it again without re-saving

// ===== Hidden draft translations: lesson.html?id=<id>&lang=zh|ms|ta&draft =====
// Loads lessons/drafts/<id>.<lang>.js instead of the English level. Nothing links here, every screen says it's an
// unreviewed draft, and quiz results are never saved, until a fluent speaker has checked the translation.
// Without "&draft" (or with an unknown language) the page is the normal English level, exactly as before.
const EN_UI = {
  card: (n, t) => `Card ${n} of ${t}`, back: "← Back", next: "Next →", startQuiz: "Start the quiz →",
  question: (n, t) => `Quiz · Question ${n} of ${t}`, score: "Score", correct: "✓ Correct!", wrong: "✗ Not quite.",
  nextQuestion: "Next question →", seeResult: "See my result →", perfect: "Perfect score!", passed: "Level passed!",
  close: "So close. You need 3 correct to pass.", outOf: (s, t) => `${s} out of ${t} correct`,
  replay: "Replay for more stars", tryAgain: "Try the quiz again", review: "Review the cards", allLevels: "All levels",
};
const DRAFT_UI = {
  zh: {
    htmlLang: "zh-Hans-SG",
    card: (n, t) => `第 ${n} 张，共 ${t} 张`, back: "← 上一张", next: "下一张 →", startQuiz: "开始测验 →",
    question: (n, t) => `测验 · 第 ${n} 题，共 ${t} 题`, score: "得分", correct: "✓ 答对了！", wrong: "✗ 不太对。",
    nextQuestion: "下一题 →", seeResult: "查看我的成绩 →", perfect: "满分！", passed: "过关了！",
    close: "差一点！答对 3 题才能过关。", outOf: (s, t) => `${t} 题中答对 ${s} 题`,
    replay: "再玩一次，争取更多星星", tryAgain: "再做一次测验", review: "复习卡片", allLevels: "所有关卡",
    banner: "翻译草稿，尚未由精通中文的人士审核。", notSaved: "草稿模式，成绩不会保存",
  },
  ms: {
    htmlLang: "ms-SG",
    card: (n, t) => `Kad ${n} daripada ${t}`, back: "← Kembali", next: "Seterusnya →", startQuiz: "Mula kuiz →",
    question: (n, t) => `Kuiz · Soalan ${n} daripada ${t}`, score: "Markah", correct: "✓ Betul!", wrong: "✗ Kurang tepat.",
    nextQuestion: "Soalan seterusnya →", seeResult: "Lihat keputusan saya →", perfect: "Markah penuh!", passed: "Tahap lulus!",
    close: "Hampir! Anda perlu 3 jawapan betul untuk lulus.", outOf: (s, t) => `${s} daripada ${t} betul`,
    replay: "Main semula untuk lebih banyak bintang", tryAgain: "Cuba kuiz sekali lagi", review: "Ulang kaji kad", allLevels: "Semua tahap",
    banner: "Draf terjemahan, belum disemak oleh penutur fasih bahasa Melayu.", notSaved: "Mod draf, keputusan tidak disimpan",
  },
  ta: {
    htmlLang: "ta-SG",
    card: (n, t) => `அட்டை ${n} / ${t}`, back: "← பின்செல்", next: "அடுத்து →", startQuiz: "வினாடி வினாவைத் தொடங்கு →",
    question: (n, t) => `வினாடி வினா · கேள்வி ${n} / ${t}`, score: "மதிப்பெண்", correct: "✓ சரி!", wrong: "✗ சரியில்லை.",
    nextQuestion: "அடுத்த கேள்வி →", seeResult: "என் முடிவைக் காட்டு →", perfect: "முழு மதிப்பெண்!", passed: "நிலை தேர்ச்சி!",
    close: "கிட்டத்தட்ட! தேர்ச்சி பெற 3 சரியான பதில்கள் தேவை.", outOf: (s, t) => `${t} இல் ${s} சரி`,
    replay: "கூடுதல் நட்சத்திரங்களுக்கு மீண்டும் விளையாடு", tryAgain: "வினாடி வினாவை மீண்டும் முயற்சி செய்", review: "அட்டைகளை மீண்டும் பார்", allLevels: "அனைத்து நிலைகளும்",
    banner: "மொழிபெயர்ப்பு வரைவு, தமிழில் சரளமாகப் பேசும் ஒருவரால் இன்னும் சரிபார்க்கப்படவில்லை.", notSaved: "வரைவு முறை, முடிவுகள் சேமிக்கப்படாது",
  },
};
const draftLang = (() => {
  const params = new URLSearchParams(window.location.search);
  const lang = params.get("lang");
  return params.has("draft") && Object.hasOwn(DRAFT_UI, lang) ? lang : null;
})();
const ui = draftLang ? { ...EN_UI, ...DRAFT_UI[draftLang] } : EN_UI;
const levelTitle = () => (draftLang && content && content.title) || lessonInfo.title;

function draftBanner() {
  if (!draftLang) return "";
  return `<p class="draft-banner" role="note"><strong>${ui.banner}</strong>
    <span lang="en">Draft translation, not yet checked by a fluent speaker. Progress isn't saved.
    <a href="lesson.html?id=${encodeURIComponent(lessonId)}">Read the English level</a>.</span></p>`;
}

function show(html) {
  lessonRoot.innerHTML = draftBanner() + html;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  lessonRoot.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

// Sources list (folded), then when the level was last checked and a "Report a mistake" email link
function sourcesHTML(list) {
  return (list || []).length
    ? `<details class="lesson-sources"><summary>Sources</summary><ul>${list
        .map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener">${s.title}</a></li>`).join("")}</ul></details>`
    : "";
}

// checked: the date to show. A Go deeper card can have its own (deeper.checked); otherwise the level's date is used.
function checkedHTML(part, checked = lessonInfo.checked) {
  const date = checked
    ? new Date(checked + "T00:00:00").toLocaleDateString("en-SG", { day: "numeric", month: "long", year: "numeric" })
    : "";
  const subject = encodeURIComponent(`Mistake in "${lessonInfo.title}"${part ? ` (${part})` : ""}`);
  const body = encodeURIComponent("What's wrong, and where (which card or question)?\n\n\nA source that shows the right information (if you have one):\n");
  return `<p class="lesson-checked">${date ? `Facts last checked ${date} · ` : ""}<a href="mailto:thetradingroom.sg@gmail.com?subject=${subject}&amp;body=${body}">Report a mistake</a> · <a href="about.html#editorial">How we check lessons</a></p>`;
}

// Mix up the answer order each time, so replays test understanding, not memory of positions
function shuffledQuestion(q) {
  const options = q.options.map((text, i) => ({ text, correct: i === q.answer }));
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { q: q.q, options, explain: q.explain };
}

function nextLevelInWorld() {
  const inWorld = LESSONS.filter((l) => l.world === lessonInfo.world);
  return inWorld[inWorld.findIndex((l) => l.id === lessonInfo.id) + 1] || null;
}

// ===== Cards =====
function showCard() {
  const card = content.cards[cardIndex];
  const total = content.cards.length;
  const dots = content.cards.map((_, i) => `<span class="lesson-dot ${i <= cardIndex ? "on" : ""}"></span>`).join("");
  show(`
    <div class="lesson-top">
      <span class="level-number">${levelTitle()} · ${ui.card(cardIndex + 1, total)}</span>
      <div class="lesson-dots" aria-hidden="true">${dots}</div>
    </div>
    <h1 class="greeting lesson-title">${card.title}</h1>
    <div class="lesson-body">${card.body}</div>
    ${card.key ? `<p class="lesson-key"><strong>Remember:</strong> ${card.key}</p>` : ""}
    ${checkHTML(card)}
    <div class="lesson-nav">
      ${cardIndex > 0 ? `<button type="button" class="range-btn" data-action="prev">${ui.back}</button>` : "<span></span>"}
      <button type="button" class="btn-gold" data-action="next">${cardIndex === total - 1 ? ui.startQuiz : ui.next}</button>
    </div>`);
}

// Optional quick practice question on a card: card.check = { q, options, answer, explain }.
// It's only practice: never scored, and you can press Next without answering.
let practice = null;

function checkHTML(card) {
  practice = card.check ? shuffledQuestion(card.check) : null;
  if (!practice) return "";
  return `<section class="lesson-check" aria-labelledby="check-q">
      <p class="label">Quick practice · not scored</p>
      <h2 id="check-q" class="check-question">${practice.q}</h2>
      <div class="quiz-options">
        ${practice.options.map((o, i) => `<button type="button" class="quiz-option" data-check="${i}">${o.text}</button>`).join("")}
      </div>
      <div id="check-feedback" class="check-feedback" role="status"></div>
    </section>`;
}

function answerCheck(optionIndex) {
  const buttons = lessonRoot.querySelectorAll("[data-check]");
  if (!practice || !buttons.length || buttons[0].disabled) return;   // already answered
  const right = practice.options[optionIndex].correct;
  buttons.forEach((btn, i) => {
    btn.disabled = true;
    if (practice.options[i].correct) btn.classList.add("correct");
    else if (i === optionIndex) btn.classList.add("wrong");
  });
  lessonRoot.querySelector("#check-feedback").innerHTML = `
    <p class="quiz-verdict ${right ? "up" : "down"}">${right ? ui.correct : ui.wrong}</p>
    <p>${practice.explain}</p>`;
  lessonRoot.querySelector('[data-action="next"]').focus({ preventScroll: true });   // the button they pressed is now disabled
}

// ===== Quiz =====
function startQuiz() {
  questions = content.quiz.map(shuffledQuestion);
  questionIndex = 0;
  score = 0;
  showQuestion();
}

function showQuestion() {
  const q = questions[questionIndex];
  show(`
    <div class="lesson-top">
      <span class="level-number">${ui.question(questionIndex + 1, questions.length)}</span>
      <span class="level-number">${ui.score}: ${score}</span>
    </div>
    <h2 class="lesson-question">${q.q}</h2>
    <div class="quiz-options">
      ${q.options.map((o, i) => `<button type="button" class="quiz-option" data-option="${i}">${o.text}</button>`).join("")}
    </div>
    <div id="quiz-feedback" class="quiz-feedback" hidden></div>`);
}

function answer(optionIndex) {
  const q = questions[questionIndex];
  const buttons = lessonRoot.querySelectorAll(".quiz-option");
  if (!buttons.length || buttons[0].disabled) return;   // already answered

  const right = q.options[optionIndex].correct;
  if (right) score++;
  buttons.forEach((btn, i) => {
    btn.disabled = true;
    if (q.options[i].correct) btn.classList.add("correct");
    else if (i === optionIndex) btn.classList.add("wrong");
  });

  const last = questionIndex === questions.length - 1;
  const feedback = lessonRoot.querySelector("#quiz-feedback");
  feedback.innerHTML = `
    <p class="quiz-verdict ${right ? "up" : "down"}">${right ? ui.correct : ui.wrong}</p>
    <p>${q.explain}</p>
    <button type="button" class="btn-gold" data-action="next-question">${last ? ui.seeResult : ui.nextQuestion}</button>`;
  feedback.hidden = false;
}

// ===== Results =====
function showResults() {
  const total = questions.length;
  const stars = draftLang ? starsFor(score, total) : saveQuizResult(lessonInfo.id, score, total);   // drafts never save
  const best = starsEarned(lessonInfo.id);
  const passed = stars > 0;
  const next = nextLevelInWorld();

  const starIcons = [1, 2, 3].map((n) => `<span class="result-star ${n <= stars ? "on" : ""}">★</span>`).join("");
  const message = stars === 3 ? ui.perfect : passed ? ui.passed : ui.close;

  let nextHTML = "";
  if (draftLang) {
    // Drafts: no "next level" link (the next level is in English and nothing was saved)
  } else if (passed && next) {
    nextHTML = next.ready
      ? `<a class="btn-gold result-btn" href="lesson.html?id=${next.id}">Next level: ${next.title} →</a>`
      : `<p class="result-note">Next level unlocked: <strong>${next.title}</strong> (coming soon).</p>`;
  } else if (passed) {
    nextHTML = `<p class="result-note">You've finished this world! 🎉</p>`;
  }

  const mission = passed && content.mission
    ? `<div class="result-mission"><p class="label">Try it</p><p>${content.mission.text}</p>
       <a class="card-link" href="${content.mission.link}">${content.mission.label} →</a></div>`
    : "";

  // Optional extra card on how to actually do it in real life (only some levels have one)
  const deeper = passed && content.deeper
    ? `<div class="result-mission result-deeper"><p class="label">Go deeper · optional</p><p>${content.deeper.teaser}</p>
       <button type="button" class="range-btn" data-action="deeper">${content.deeper.title} →</button></div>`
    : "";

  const sources = sourcesHTML(content.sources) + checkedHTML();

  resultsHTML = `
    <div class="result">
      <p class="level-number">${levelTitle()}</p>
      <div class="result-stars" aria-label="${stars} of 3 stars">${starIcons}</div>
      <h1 class="greeting">${message}</h1>
      <p class="result-score">${ui.outOf(score, total)} · ${draftLang ? ui.notSaved : `+${stars * XP_PER_STAR} XP${best > stars ? ` · your best is still ${best}★` : ""}`}</p>
      ${nextHTML}
      ${mission}
      ${deeper}
      <div class="lesson-nav result-actions">
        <button type="button" class="range-btn" data-action="retry">${passed ? ui.replay : ui.tryAgain}</button>
        <button type="button" class="range-btn" data-action="review">${ui.review}</button>
        <a class="range-btn" href="learn.html">${ui.allLevels}</a>
      </div>
      ${sources}
    </div>`;
  show(resultsHTML);
}

// ===== Go deeper: one extra card, reached from the results screen =====
function showDeeper() {
  const d = content.deeper;
  const sources = sourcesHTML(d.sources) + checkedHTML("Go deeper", d.checked || lessonInfo.checked);
  show(`
    <div class="lesson-top">
      <span class="level-number">${lessonInfo.title} · Go deeper</span>
    </div>
    <h1 class="greeting lesson-title">${d.title}</h1>
    <div class="lesson-body">${d.body}</div>
    ${sources}
    <div class="lesson-nav">
      <button type="button" class="range-btn" data-action="back-to-results">← Back to results</button>
      <span></span>
    </div>`);
}

// ===== One click handler for every button in the player =====
lessonRoot.addEventListener("click", (event) => {
  const option = event.target.closest("[data-option]");
  if (option) return answer(Number(option.dataset.option));
  const check = event.target.closest("[data-check]");
  if (check) return answerCheck(Number(check.dataset.check));

  const action = event.target.closest("[data-action]");
  if (!action) return;
  switch (action.dataset.action) {
    case "prev": cardIndex--; showCard(); break;
    case "next":
      if (cardIndex < content.cards.length - 1) { cardIndex++; showCard(); } else startQuiz();
      break;
    case "next-question":
      if (questionIndex < questions.length - 1) { questionIndex++; showQuestion(); } else showResults();
      break;
    case "retry": startQuiz(); break;
    case "review": cardIndex = 0; showCard(); break;
    case "deeper": showDeeper(); break;
    case "back-to-results": show(resultsHTML); break;
  }
});

// ===== Loading the level =====
// lessons/<id>.js calls this when it loads
function registerLesson(data) {
  if (!data || data.id !== lessonId) return;
  if ((data.lang || null) !== draftLang) return;   // English page only takes English; a draft page only its draft
  content = data;
  document.title = `${levelTitle()} · Start Steady`;
  if (draftLang) {
    document.documentElement.lang = ui.htmlLang;
    const robots = document.createElement("meta");   // keep unreviewed drafts out of search engines
    robots.name = "robots";
    robots.content = "noindex";
    document.head.append(robots);
  }
  cardIndex = 0;
  showCard();
}

function startLevel() {
  if (!lessonInfo) {
    show(`<p class="quote-message">That level doesn't exist. <a class="card-link" href="learn.html">See all levels</a></p>`);
    return;
  }
  if (!lessonInfo.ready) {
    show(`<h1 class="greeting">${lessonInfo.title}</h1><p class="quote-message">This level is coming soon.</p>`);
    return;
  }
  if (draftLang) {
    // Drafts skip the lock (nothing is saved) and load from lessons/drafts/
    const script = document.createElement("script");
    script.src = `lessons/drafts/${lessonInfo.id}.${draftLang}.js`;
    script.onerror = () => show(`<p class="quote-message">There's no draft translation of this level yet.
      <a class="card-link" href="lesson.html?id=${encodeURIComponent(lessonInfo.id)}">Open the English level →</a></p>`);
    document.head.append(script);
    return;
  }
  if (!isUnlocked(lessonInfo)) {
    show(`<h1 class="greeting">🔒 ${lessonInfo.title}</h1>
      <p class="quote-message">Pass the level before this one to unlock it.</p>
      <a class="card-link" href="learn.html">Back to all levels →</a>`);
    return;
  }
  const script = document.createElement("script");
  script.src = `lessons/${lessonInfo.id}.js`;
  script.onerror = () => show(`<p class="quote-message">Couldn't load this level. Please refresh and try again.</p>`);
  document.head.append(script);
}

startLevel();