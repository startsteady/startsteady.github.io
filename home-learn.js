// ===== Home page: "Continue learning" card =====
// Shows your next Learn level (carrying on in the world you last played), plus your investor level, XP, stars and levels passed.
// Needs lessons.js and challenges.js loaded first.

// The next level to play: the next open, unfinished level in the world you last passed a level in,
// otherwise the first open, unfinished level in any world. Returns null when every level is passed.
function nextLevel() {
  const progress = getProgress();
  const playable = (lesson) => lesson.ready && isUnlocked(lesson) && starsEarned(lesson.id) === 0;

  // Your most recent passed level (by date)
  const recent = LESSONS
    .filter((lesson) => starsEarned(lesson.id) > 0)
    .sort((a, b) => String(progress[b.id].date).localeCompare(String(progress[a.id].date)))[0];

  if (recent) {
    const sameWorld = LESSONS.find((lesson) => lesson.world === recent.world && playable(lesson));
    if (sameWorld) return sameWorld;
  }
  return LESSONS.find(playable) || null;
}

function levelNumber(lesson) {
  return LESSONS.filter((l) => l.world === lesson.world).findIndex((l) => l.id === lesson.id) + 1;
}

function renderContinueLearning() {
  const card = document.querySelector("#continue-learning");
  if (!card) return;

  const totalStars = LESSONS.reduce((sum, lesson) => sum + starsEarned(lesson.id), 0);
  const passed = LESSONS.filter((lesson) => starsEarned(lesson.id) > 0).length;
  const percent = Math.round((passed / LESSONS.length) * 100);
  const next = nextLevel();
  const level = levelFor(allXP());

  let body;
  if (next) {
    const world = WORLDS.find((w) => w.id === next.world);
    const starting = passed === 0;
    body = `
      <p class="cl-world">${world.icon} ${world.name} · Level ${levelNumber(next)}</p>
      <h2 class="cl-title">${next.title}</h2>
      <p class="cl-summary">${next.summary}</p>
      <a class="btn-gold cl-btn" href="lesson.html?id=${next.id}">${starting ? "Start your first level" : "Continue"} · ${next.minutes} min →</a>`;
  } else {
    body = `
      <h2 class="cl-title">You've passed every level 🎉</h2>
      <p class="cl-summary">Replay levels to earn all three stars, or try the numbers yourself in the calculators.</p>
      <a class="btn-gold cl-btn" href="learn.html">See all levels →</a>`;
  }

  card.innerHTML = `
    <div class="cl-main">
      <p class="label">Continue learning</p>
      ${body}
    </div>
    <div class="cl-stats">
      <p class="cl-level"><span aria-hidden="true">⭐</span> ${level.name} · Level ${level.level}</p>
      <p><span class="cl-number">${allXP()}</span> XP</p>
      <p><span class="cl-number">${totalStars}</span> / ${LESSONS.length * 3} ★</p>
      <p><span class="cl-number">${passed}</span> / ${LESSONS.length} levels passed</p>
      <div class="cl-bar" role="progressbar" aria-label="Levels passed" aria-valuemin="0" aria-valuemax="${LESSONS.length}" aria-valuenow="${passed}">
        <span style="width: ${percent}%"></span>
      </div>
      <a href="learn.html" class="card-link">All levels →</a>
    </div>`;
}

// ===== "Start here": three first steps for new visitors =====
// Ticks itself off as you go. Gone once all three are done, once you hide it, or once you clearly know your way around.
const START_HIDDEN_KEY = "startHereHidden";
const SCAM_DONE_KEY = "scamGameDone";   // set by scam-game.js when you reach the score screen

function storedFlag(key) {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function renderStartHere() {
  const card = document.querySelector("#start-here");
  if (!card) return;

  const passed = LESSONS.filter((lesson) => starsEarned(lesson.id) > 0).length;
  const first = nextLevel() || LESSONS[0];
  const steps = [
    { done: passed > 0, title: "Learn one thing", time: `${first.minutes} min`,
      text: "Read a few short cards, then try a 5-question quiz.",
      href: `lesson.html?id=${first.id}`, label: "Start the first lesson" },
    { done: getAccount().trades.length > 0, title: "Make a practice trade", time: "3 min",
      text: "Pick any company, choose an amount and press Buy. It's pretend money, so you can't lose a cent.",
      href: "markets.html", label: "Choose a company" },
    { done: storedFlag(SCAM_DONE_KEY), title: "Spot the scam", time: "4 min",
      text: "Ten messages. Which ones are trying to trick you?",
      href: "scam-game.html", label: "Play the game" },
  ];
  const doneCount = steps.filter((step) => step.done).length;
  card.hidden = doneCount === steps.length || passed >= 5 || storedFlag(START_HIDDEN_KEY);
  if (card.hidden) return;

  const current = steps.findIndex((step) => !step.done);
  card.innerHTML = `
    <div class="sh-head">
      <div>
        <p class="label">New here?</p>
        <h2 id="start-here-title" class="cl-title">Start here</h2>
        <p class="cl-summary">Learn money. Practise investing. No real cash. Three small steps show you how it all works.</p>
      </div>
      <a class="range-btn sh-video" href="video.html">▶ Watch the video</a>
    </div>
    <ol class="sh-steps">
      ${steps.map((step, i) => `
        <li class="sh-step${step.done ? " is-done" : ""}">
          <span class="sh-mark" aria-hidden="true">${step.done ? "✓" : i + 1}</span>
          <h3 class="sh-title">${step.title}${step.done ? ` <span class="sr-only">(done)</span>` : ""} <span class="sh-time">${step.time}</span></h3>
          <p class="sh-text">${step.text}</p>
          ${step.done ? `<p class="sh-done">Done</p>` : `<a class="${i === current ? "btn-gold" : "range-btn"} sh-btn" href="${step.href}">${step.label} →</a>`}
        </li>`).join("")}
    </ol>
    <div class="sh-foot">
      <span>${doneCount} of ${steps.length} done. You don't need an account.</span>
      <button type="button" class="sh-hide" data-start-hide>Hide this</button>
    </div>`;
}

document.querySelector("#start-here")?.addEventListener("click", (event) => {
  if (!event.target.closest("[data-start-hide]")) return;
  localStorage.setItem(START_HIDDEN_KEY, "1");
  renderStartHere();
  const next = document.querySelector("#continue-learning a");   // keep keyboard users near where they were
  if (next) next.focus({ preventScroll: true });
});

window.addEventListener("progresschange", renderStartHere);
window.addEventListener("accountchange", renderStartHere);
window.addEventListener("pageshow", (event) => { if (event.persisted) renderStartHere(); });   // came back with the Back button
renderStartHere();

// Redraw when progress changes (a quiz in another tab, or your account's progress arriving after login)
window.addEventListener("progresschange", renderContinueLearning);
window.addEventListener("challengechange", renderContinueLearning);   // a new badge adds XP
window.addEventListener("storage", (event) => {
  if (event.key === PROGRESS_KEY) renderContinueLearning();
});

renderContinueLearning();