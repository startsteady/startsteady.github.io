// ===== Classes page: teachers start a class, students join it with a code =====
// Needs supabase-client.js, auth.js and lessons.js loaded first.
// Everything goes through the database functions in teacher-classes.sql (create_class, join_class, get_my_classes,
// get_class_students, get_class_leaderboard, ...). The class tables themselves can't be read or changed directly.

const classList = document.querySelector("#class-list");
let classUserId = null;
let myClasses = [];

function clsEsc(text) {
  return String(text == null ? "" : text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function clsDate(value) {
  if (!value) return "–";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "–" : date.toLocaleDateString("en-SG", { day: "numeric", month: "short", year: "numeric" });
}

function clsSigned(n) {
  return `${n > 0 ? "+" : ""}${Number(n).toFixed(2)}%`;
}

function clsSwing(swing) {
  if (swing < 0.5) return "Low";
  if (swing < 1.5) return "Medium";
  return "High";
}

function clsMonthName() {
  return new Date().toLocaleDateString("en-SG", { month: "long", year: "numeric", timeZone: "Asia/Singapore" });
}

// Our database functions raise short, friendly sentences; anything else gets a general message
function clsError(error, fallback) {
  const text = error && error.message ? error.message : "";
  return /^[A-Z][^\n]{3,110}\.$/.test(text) && !/violates|syntax|function|permission|relation/i.test(text) ? text : fallback;
}

function clsShow(element, text, type) {
  element.textContent = text;
  element.classList.remove("error", "ok");   // keep its other classes
  if (type) element.classList.add(type);
}

// Learn progress (same shape as learnProgress) → levels passed, stars, XP and last quiz date
const READY_LESSONS = LESSONS.filter((lesson) => lesson.ready);
function clsSummary(progress) {
  let passed = 0;
  let stars = 0;
  let last = null;
  for (const lesson of READY_LESSONS) {
    const p = progress && progress[lesson.id];
    if (!p || typeof p !== "object") continue;
    const s = starsFor(Number(p.score) || 0, Number(p.total) || 0);
    if (s > 0) passed++;
    stars += s;
    if (typeof p.date === "string" && (!last || p.date > last)) last = p.date;
  }
  return { passed, stars, xp: stars * XP_PER_STAR, last };
}

// ===== Your classes =====
async function loadClasses() {
  const { data, error } = await sb.rpc("get_my_classes");
  if (error) {
    classList.innerHTML = `<p class="ch-status">Your classes couldn't load right now. Please refresh the page.</p>`;
    return;
  }
  myClasses = data || [];
  renderClasses();
}

function teacherCard(c) {
  const link = `${location.origin}${location.pathname}?code=${encodeURIComponent(c.join_code)}`;
  return `
    <article class="class-item" data-class="${clsEsc(c.class_id)}" data-role="teacher">
      <h3 class="class-name">${clsEsc(c.class_name)} <span class="chip class-role">Teacher</span></h3>
      <p class="class-meta">${c.students} student${c.students === 1 ? "" : "s"} · started ${clsDate(c.created_at)}</p>
      <p class="class-code-row">Join code <span class="class-code">${clsEsc(c.join_code)}</span></p>
      <div class="class-actions">
        <button type="button" class="range-btn" data-action="copy-code" data-copy="${clsEsc(c.join_code)}">Copy code</button>
        <button type="button" class="range-btn" data-action="copy-link" data-copy="${clsEsc(link)}">Copy join link</button>
        <button type="button" class="range-btn" data-action="students" aria-expanded="false">Students</button>
        <button type="button" class="range-btn" data-action="leaderboard" aria-expanded="false">Class leaderboard</button>
        <button type="button" class="range-btn" data-action="ask-new-code">New code</button>
        <button type="button" class="range-btn reset-btn" data-action="ask-delete">Delete class</button>
      </div>
      <div class="trade-confirm class-confirm" hidden></div>
      <p class="auth-message class-message" role="status"></p>
      <div class="class-panel"></div>
    </article>`;
}

function studentCard(c) {
  return `
    <article class="class-item" data-class="${clsEsc(c.class_id)}" data-role="student">
      <h3 class="class-name">${clsEsc(c.class_name)}</h3>
      <p class="class-meta">Teacher: ${clsEsc(c.teacher_name || "(no name)")} · ${c.students} member${c.students === 1 ? "" : "s"}</p>
      <div class="class-actions">
        <button type="button" class="range-btn" data-action="leaderboard" aria-expanded="false">Class leaderboard</button>
        <button type="button" class="range-btn reset-btn" data-action="ask-leave">Leave class</button>
      </div>
      <div class="trade-confirm class-confirm" hidden></div>
      <p class="auth-message class-message" role="status"></p>
      <div class="class-panel"></div>
    </article>`;
}

function renderClasses() {
  if (!myClasses.length) {
    classList.innerHTML = `<p class="ch-status">You're not in any classes yet. Join one with a code from your teacher, or start your own below.</p>`;
    return;
  }
  const teaching = myClasses.filter((c) => c.role === "teacher");
  const joined = myClasses.filter((c) => c.role === "student");
  classList.innerHTML = `
    ${teaching.length ? `<p class="label class-group">Classes you teach</p>${teaching.map(teacherCard).join("")}` : ""}
    ${joined.length ? `<p class="label class-group">Classes you're in</p>${joined.map(studentCard).join("")}` : ""}`;
}

// ===== Panels: students (teacher only) and class leaderboard =====
function closePanels(item, except) {
  item.querySelectorAll("[data-action='students'], [data-action='leaderboard']").forEach((btn) => {
    if (btn !== except) btn.setAttribute("aria-expanded", "false");
  });
}

async function showStudents(item, button) {
  const panel = item.querySelector(".class-panel");
  panel.innerHTML = `<p class="ch-status">Loading students…</p>`;
  const { data, error } = await sb.rpc("get_class_students", { p_class_id: item.dataset.class });
  if (button.getAttribute("aria-expanded") !== "true") return;   // closed while loading
  if (error) {
    panel.innerHTML = `<p class="ch-status">${clsEsc(clsError(error, "The student list couldn't load right now. Please try again."))}</p>`;
    return;
  }
  const rows = (data || []).map((s) => ({ ...s, sum: clsSummary(s.progress) }));
  item._students = rows;
  if (!rows.length) {
    panel.innerHTML = `<p class="ch-status">No students yet. Share the join code or link with your class.</p>`;
    return;
  }
  panel.innerHTML = `
    <div class="lb-wrap">
      <table class="dir-table class-table">
        <caption class="sr-only">Students in this class and their progress</caption>
        <thead><tr>
          <th scope="col">Name</th>
          <th scope="col">Levels passed</th>
          <th scope="col">Stars</th>
          <th scope="col">Last quiz</th>
          <th scope="col">Score this month</th>
          <th scope="col"><span class="sr-only">Remove</span></th>
        </tr></thead>
        <tbody>${rows.map((s) => `
          <tr>
            <td>${clsEsc(s.display_name || "(no name)")}</td>
            <td class="dir-num">${s.sum.passed} of ${READY_LESSONS.length}</td>
            <td class="dir-num">${s.sum.stars}</td>
            <td>${clsDate(s.sum.last)}</td>
            <td class="dir-num">${s.lb_score == null ? "–" : `<span class="lb-score">${Number(s.lb_score).toFixed(2)}</span>`}</td>
            <td><button type="button" class="link-btn class-remove" data-action="ask-remove" data-user="${clsEsc(s.user_id)}" data-name="${clsEsc(s.display_name || "this student")}">Remove</button></td>
          </tr>`).join("")}
        </tbody>
      </table>
    </div>
    <p class="ch-status">Progress updates when a student uses the site while logged in. A score only shows once they qualify for this month's leaderboard (3+ holdings, 10%+ of their starting money invested, 10+ trading days).</p>
    <button type="button" class="range-btn" data-action="csv">Download as CSV</button>`;
}

async function showLeaderboard(item, button) {
  const panel = item.querySelector(".class-panel");
  panel.innerHTML = `<p class="ch-status">Loading leaderboard…</p>`;
  const { data, error } = await sb.rpc("get_class_leaderboard", { p_class_id: item.dataset.class });
  if (button.getAttribute("aria-expanded") !== "true") return;
  if (error) {
    panel.innerHTML = `<p class="ch-status">${clsEsc(clsError(error, "The leaderboard couldn't load right now. Please try again."))}</p>`;
    return;
  }
  const rows = data || [];
  const table = rows.length ? `
    <div class="lb-wrap">
      <table class="dir-table lb-table">
        <caption class="sr-only">Class leaderboard for ${clsEsc(clsMonthName())}</caption>
        <thead><tr><th scope="col">#</th><th scope="col">Name</th><th scope="col">Score</th><th scope="col">Return</th><th scope="col">Swing</th></tr></thead>
        <tbody>${rows.map((r) => `
          <tr${r.is_me ? ` class="class-me"` : ""}>
            <td>${r.place}</td>
            <td>${clsEsc(r.display_name || "(no name)")}${r.is_me ? " (you)" : ""}</td>
            <td class="lb-score">${Number(r.lb_score).toFixed(2)}</td>
            <td class="${r.lb_return >= 0 ? "up" : "down"}">${clsSigned(r.lb_return)}</td>
            <td>${clsSwing(Number(r.lb_swing))}</td>
          </tr>`).join("")}
        </tbody>
      </table>
    </div>` : `<p class="ch-status">No one in this class has qualified yet this month.</p>`;
  panel.innerHTML = `
    <p class="label">${clsEsc(clsMonthName())}</p>
    ${table}
    <p class="ch-status">Same Steadiness score as the main leaderboard: this month's return ÷ how much the portfolio swung each day. To qualify: 3+ holdings, 10%+ of your starting money invested and 10+ trading days this month. Visit your <a href="portfolio.html" class="card-link">Portfolio</a> to update your score.</p>`;
}

function downloadCsv(item) {
  const rows = item._students || [];
  const cell = (value) => {
    let text = String(value == null ? "" : value);
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;   // stop spreadsheet formulas
    return `"${text.replace(/"/g, '""')}"`;
  };
  const lines = [["Name", "Levels passed", "Stars", "XP", "Last quiz", "Last active", "Score this month", "Return this month (%)"]];
  rows.forEach((s) => lines.push([
    s.display_name || "", s.sum.passed, s.sum.stars, s.sum.xp,
    s.sum.last ? s.sum.last.slice(0, 10) : "", s.last_active ? String(s.last_active).slice(0, 10) : "",
    s.lb_score == null ? "" : Number(s.lb_score).toFixed(2), s.lb_return == null ? "" : Number(s.lb_return).toFixed(2)
  ]));
  const blob = new Blob([lines.map((line) => line.map(cell).join(",")).join("\r\n")], { type: "text/csv" });
  const name = (myClasses.find((c) => c.class_id === item.dataset.class) || {}).class_name || "class";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${name.replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "") || "class"}-progress.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ===== "Are you sure?" box, shared by delete / leave / remove / new code =====
function askConfirm(item, html, yesLabel, onYes) {
  const box = item.querySelector(".class-confirm");
  box.innerHTML = `
    <p>${html}</p>
    <div class="trade-confirm-btns">
      <button type="button" class="btn-danger" data-confirm="yes">${yesLabel}</button>
      <button type="button" class="range-btn" data-confirm="no">Cancel</button>
    </div>`;
  box.hidden = false;
  box._onYes = onYes;
  box.querySelector("[data-confirm='no']").focus();
}

async function copyText(text, item, what) {
  const message = item.querySelector(".class-message");
  try {
    await navigator.clipboard.writeText(text);
    clsShow(message, `${what} copied.`, "ok");
  } catch (error) {
    clsShow(message, `Couldn't copy. The ${what.toLowerCase()} is: ${text}`, "");
  }
}

classList.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const item = button.closest(".class-item");
  if (!item) return;
  const id = item.dataset.class;
  const message = item.querySelector(".class-message");
  const confirmBox = item.querySelector(".class-confirm");

  // Answers in the "Are you sure?" box
  if (button.dataset.confirm) {
    confirmBox.hidden = true;
    if (button.dataset.confirm === "yes" && confirmBox._onYes) await confirmBox._onYes();
    confirmBox._onYes = null;
    return;
  }

  const action = button.dataset.action;
  clsShow(message, "");

  if (action === "copy-code") return copyText(button.dataset.copy, item, "Code");
  if (action === "copy-link") return copyText(button.dataset.copy, item, "Link");
  if (action === "csv") return downloadCsv(item);

  if (action === "students" || action === "leaderboard") {
    const open = button.getAttribute("aria-expanded") === "true";
    closePanels(item, button);
    button.setAttribute("aria-expanded", String(!open));
    if (open) {
      item.querySelector(".class-panel").innerHTML = "";
      return;
    }
    return action === "students" ? showStudents(item, button) : showLeaderboard(item, button);
  }

  if (action === "ask-new-code") {
    return askConfirm(item, "<strong>Make a new join code?</strong><br>The old code stops working. Students already in the class stay in it.", "Yes, new code", async () => {
      const { data, error } = await sb.rpc("new_join_code", { p_class_id: id });
      if (error) return clsShow(message, clsError(error, "Couldn't make a new code. Please try again."), "error");
      const c = myClasses.find((x) => x.class_id === id);
      if (c) c.join_code = data;
      renderClasses();
      const fresh = classList.querySelector(`[data-class="${CSS.escape(id)}"] .class-message`);
      if (fresh) clsShow(fresh, `New code: ${data}`, "ok");
    });
  }

  if (action === "ask-delete") {
    return askConfirm(item, "<strong>Delete this class for good?</strong><br>Everyone is removed from it and the code stops working. Students keep their own progress. This can't be undone.", "Yes, delete class", async () => {
      const { error } = await sb.rpc("delete_class", { p_class_id: id });
      if (error) return clsShow(message, clsError(error, "Couldn't delete the class. Please try again."), "error");
      await loadClasses();
    });
  }

  if (action === "ask-leave") {
    return askConfirm(item, "<strong>Leave this class?</strong><br>Your teacher will no longer see your progress. You can rejoin later with the code.", "Yes, leave", async () => {
      const { error } = await sb.rpc("leave_class", { p_class_id: id });
      if (error) return clsShow(message, clsError(error, "Couldn't leave the class. Please try again."), "error");
      await loadClasses();
    });
  }

  if (action === "ask-remove") {
    const userId = button.dataset.user;
    return askConfirm(item, `<strong>Remove ${clsEsc(button.dataset.name)} from this class?</strong><br>They can rejoin if they still have the code. Make a new code if you don't want that.`, "Yes, remove", async () => {
      const { error } = await sb.rpc("remove_student", { p_class_id: id, p_user_id: userId });
      if (error) return clsShow(message, clsError(error, "Couldn't remove that student. Please try again."), "error");
      const c = myClasses.find((x) => x.class_id === id);
      if (c && c.students > 0) c.students -= 1;
      item.querySelector(".class-meta").textContent = `${c.students} student${c.students === 1 ? "" : "s"} · started ${clsDate(c.created_at)}`;
      const studentsBtn = item.querySelector("[data-action='students']");
      if (studentsBtn.getAttribute("aria-expanded") === "true") showStudents(item, studentsBtn);
      clsShow(message, "Student removed.", "ok");
    });
  }
});

// ===== Join a class =====
const joinForm = document.querySelector("#join-form");
const joinCode = document.querySelector("#join-code");
const joinMessage = document.querySelector("#join-message");

// A teacher's join link (classes.html?code=XXXXXX) fills in the code; you still tick the box and press Join
const linkCode = new URLSearchParams(location.search).get("code");
if (linkCode && /^[A-Za-z0-9]{6}$/.test(linkCode.trim())) joinCode.value = linkCode.trim().toUpperCase();

joinForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const code = joinCode.value.replace(/\s/g, "").toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) return clsShow(joinMessage, "Class codes are 6 letters and numbers.", "error");
  if (!document.querySelector("#join-consent").checked) return clsShow(joinMessage, "Please tick the box to show you understand what joining shares.", "error");
  const button = joinForm.querySelector("button[type='submit']");
  button.disabled = true;
  const { data, error } = await sb.rpc("join_class", { p_code: code });
  button.disabled = false;
  if (error) return clsShow(joinMessage, clsError(error, "Couldn't join right now. Please try again."), "error");
  const joined = data && data[0];
  clsShow(joinMessage, `You're in ${joined ? joined.class_name : "the class"}.`, "ok");
  joinCode.value = "";
  document.querySelector("#join-consent").checked = false;
  if (linkCode) history.replaceState(null, "", location.pathname);
  loadClasses();
});

// ===== Start a class =====
const createForm = document.querySelector("#create-form");
const createMessage = document.querySelector("#create-message");

createForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = document.querySelector("#class-name");
  const name = input.value.trim();
  if (!name) return clsShow(createMessage, "Please give your class a name.", "error");
  const button = createForm.querySelector("button[type='submit']");
  button.disabled = true;
  const { data, error } = await sb.rpc("create_class", { p_name: name });
  button.disabled = false;
  if (error) return clsShow(createMessage, clsError(error, "Couldn't create the class right now. Please try again."), "error");
  const made = data && data[0];
  clsShow(createMessage, made ? `Class created. Its join code is ${made.join_code}.` : "Class created.", "ok");
  input.value = "";
  loadClasses();
});

// ===== Logged in or out =====
function renderClassesPage(user) {
  document.querySelector("#classes-logged-out").hidden = Boolean(user);
  document.querySelector("#classes-app").hidden = !user;
  if (!user) {
    classUserId = null;
    myClasses = [];
    return;
  }
  if (user.id === classUserId) return;
  classUserId = user.id;
  loadClasses();
}

window.addEventListener("authchange", (event) => renderClassesPage(event.detail.user));
sb.auth.getSession().then(({ data }) => renderClassesPage(data.session ? data.session.user : null));
