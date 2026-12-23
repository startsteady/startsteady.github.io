// ===== Settings page: arrange your Home page =====
// Needs home-layout.js loaded first. Every change saves straight away.

const layoutList = document.querySelector("#layout-list");
const layoutMessage = document.querySelector("#layout-message");
const START_HIDDEN = "startHereHidden";   // set by "Hide this" on Home (home-learn.js)

function nameOfSection(id) {
  return HOME_SECTIONS.find((section) => section.id === id).name;
}

function isShown(id, layout) {
  if (id === "start" && localStorage.getItem(START_HIDDEN) === "1") return false;
  return !layout.hidden.includes(id);
}

function renderLayout() {
  const layout = getHomeLayout();
  layoutList.innerHTML = layout.order.map((id) => {
    const { name, about } = HOME_SECTIONS.find((section) => section.id === id);
    const shown = isShown(id, layout);
    return `
      <li class="layout-row${shown ? "" : " is-off"}" data-id="${id}">
        <span class="layout-grip" aria-hidden="true" title="Drag to move">⠿</span>
        <label class="layout-label">
          <input type="checkbox" ${shown ? "checked" : ""}>
          <span><strong>${name}</strong><br><span class="auth-hint">${about}</span></span>
        </label>
        <span class="layout-moves">
          <button type="button" class="range-btn" data-move="-1" aria-label="Move ${name} up">↑</button>
          <button type="button" class="range-btn" data-move="1" aria-label="Move ${name} down">↓</button>
        </span>
      </li>`;
  }).join("");
  updateEnds();
}

// The first row can't go up and the last can't go down
function updateEnds() {
  const rows = [...layoutList.children];
  rows.forEach((row, i) => {
    row.querySelector('[data-move="-1"]').disabled = i === 0;
    row.querySelector('[data-move="1"]').disabled = i === rows.length - 1;
  });
}

// Save what's on screen
function saveFromScreen(text) {
  const rows = [...layoutList.children];
  saveHomeLayout({
    order: rows.map((row) => row.dataset.id),
    hidden: rows.filter((row) => !row.querySelector("input").checked).map((row) => row.dataset.id),
  });
  updateEnds();
  layoutMessage.textContent = `${text} Saved.`;
}

function placeText(row) {
  return `${nameOfSection(row.dataset.id)} is now ${[...layoutList.children].indexOf(row) + 1} of ${layoutList.children.length}.`;
}

// Show or hide
layoutList.addEventListener("change", (event) => {
  const row = event.target.closest(".layout-row");
  const shown = event.target.checked;
  row.classList.toggle("is-off", !shown);
  if (row.dataset.id === "start" && shown) localStorage.removeItem(START_HIDDEN);
  saveFromScreen(`${nameOfSection(row.dataset.id)} is ${shown ? "shown" : "hidden"}.`);
});

// Up and down buttons
layoutList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-move]");
  if (!button) return;
  const row = button.closest(".layout-row");
  if (button.dataset.move === "-1") row.previousElementSibling?.before(row);
  else row.nextElementSibling?.after(row);
  saveFromScreen(placeText(row));
  // Keep keyboard focus on the same button, or its partner once it reaches the end
  (button.disabled ? row.querySelector("[data-move]:not(:disabled)") : button).focus();
});

// Drag by the grip (mouse or finger). The other rows step around the one you're holding.
layoutList.addEventListener("pointerdown", (event) => {
  const grip = event.target.closest(".layout-grip");
  if (!grip || event.button !== 0) return;
  event.preventDefault();
  const row = grip.closest(".layout-row");
  const before = [...layoutList.children].indexOf(row);
  row.classList.add("is-dragging");

  function onMove(move) {
    const previous = row.previousElementSibling;
    const next = row.nextElementSibling;
    const middle = (el) => { const box = el.getBoundingClientRect(); return box.top + box.height / 2; };
    if (previous && move.clientY < middle(previous)) row.after(previous);
    else if (next && move.clientY > middle(next)) row.before(next);
  }
  function onEnd() {
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerup", onEnd);
    document.removeEventListener("pointercancel", onEnd);
    row.classList.remove("is-dragging");
    if ([...layoutList.children].indexOf(row) !== before) saveFromScreen(placeText(row));
  }
  document.addEventListener("pointermove", onMove);
  document.addEventListener("pointerup", onEnd);
  document.addEventListener("pointercancel", onEnd);
});

// Back to the original layout
document.querySelector("#layout-reset").addEventListener("click", () => {
  localStorage.removeItem(START_HIDDEN);
  saveHomeLayout({ order: HOME_IDS, hidden: [] });
  renderLayout();
  layoutMessage.textContent = "Your Home page is back to the original layout. Saved.";
});

window.addEventListener("homelayoutchange", renderLayout);   // arrived from your account, or you logged out
renderLayout();
