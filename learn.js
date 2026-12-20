// ===== Learn page: the level map =====
// Draws the worlds as paths of levels: done (stars), current (glowing), locked, or coming soon.

const levelMap = document.querySelector("#level-map");

function starText(count) {
  return "★".repeat(count) + "☆".repeat(3 - count);
}

// The before-and-after check's card, above the levels
function renderCheckCard() {
  const card = document.querySelector("#check-card");
  const left = CHECK_NEEDED - newLevels();
  const text = {
    start: ["New here? See how much you learn", "Answer 5 quick questions now and 5 more after a few levels. Then compare.", "Take the first check"],
    learning: ["Your before-and-after check", `Pass ${left} more of its levels to unlock the second check.`, "See the levels"],
    ready: ["Your second check is ready", "Five new questions, then see your before and after.", "Take the second check"],
    done: ["Your before and after", "Look back at your two scores and the answers.", "See my result"],
  }[checkState()];
  card.hidden = !text;
  if (text) card.innerHTML = `
    <div><h2 class="cl-title">${text[0]}</h2><p>${text[1]}</p></div>
    <a class="btn-gold" href="learning-check.html">${text[2]} →</a>`;
}

function renderLearn() {
  renderCheckCard();
  // --- Totals ---
  const totalStars = LESSONS.reduce((sum, lesson) => sum + starsEarned(lesson.id), 0);
  const passed = LESSONS.filter((lesson) => starsEarned(lesson.id) > 0).length;
  document.querySelector("#xp-total").textContent = `${totalXP()} XP`;
  document.querySelector("#stars-total").textContent = `${totalStars} / ${LESSONS.length * 3}`;
  document.querySelector("#levels-done").textContent = `${passed} / ${LESSONS.length}`;

  // --- One section per world ---
  levelMap.innerHTML = WORLDS.map((world) => {
    const levels = LESSONS.filter((lesson) => lesson.world === world.id);
    const worldStars = levels.reduce((sum, lesson) => sum + starsEarned(lesson.id), 0);
    let currentMarked = false;   // only the first playable, unfinished level glows

    const items = levels.map((lesson, i) => {
      const stars = starsEarned(lesson.id);
      const open = isUnlocked(lesson);
      let state;
      if (stars > 0) state = "done";
      else if (!open) state = "locked";
      else if (!lesson.ready) state = "soon";
      else if (!currentMarked) { state = "current"; currentMarked = true; }
      else state = "open";

      const node = state === "locked" ? "🔒" : state === "done" ? "✓" : String(i + 1);
      const meta =
        state === "done" ? `<span class="level-stars" aria-label="${stars} of 3 stars">${starText(stars)}</span> · Replay`
        : state === "locked" ? "Pass the level before to unlock"
        : state === "soon" ? "Coming soon"
        : `${lesson.minutes} min · Start →`;

      const inner = `
        <span class="level-node">${node}</span>
        <span class="level-info">
          <span class="level-number">Level ${i + 1}</span>
          <span class="level-title">${lesson.title}</span>
          <span class="level-summary">${lesson.summary}</span>
          <span class="level-meta">${meta}</span>
        </span>`;

      const playable = (state === "done" || state === "current" || state === "open") && lesson.ready;
      return `<li class="level level-${state}">${playable
        ? `<a class="level-link" href="lesson.html?id=${lesson.id}">${inner}</a>`
        : `<div class="level-link" aria-disabled="true">${inner}</div>`}</li>`;
    }).join("");

    return `
      <section class="world" aria-labelledby="world-${world.id}">
        <div class="world-head">
          <span class="world-icon" aria-hidden="true">${world.icon}</span>
          <div>
            <h2 id="world-${world.id}" class="stats-title">${world.name}</h2>
            <p class="world-blurb">${world.blurb}</p>
          </div>
          <span class="section-note world-stars">${worldStars} / ${levels.length * 3} ★</span>
        </div>
        <ol class="level-path">${items}</ol>
      </section>`;
  }).join("");
}

// Redraw when progress changes (here, in another tab, or after loading from your account)
window.addEventListener("progresschange", renderLearn);
window.addEventListener("storage", (event) => {
  if (event.key === PROGRESS_KEY || event.key === CHECK_KEY) renderLearn();
});

renderLearn();