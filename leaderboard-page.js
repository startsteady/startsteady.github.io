// ===== Challenges page: this month's leaderboard =====
// Needs supabase-client.js, auth.js and leaderboard.js loaded first.

const lbBox = document.querySelector("#leaderboard");

function lbEscape(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function lbMonthName() {
  const [year, month] = leaderboardMonth().split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-SG", { month: "long", year: "numeric" });
}

function lbSigned(n) {
  return `${n > 0 ? "+" : ""}${Number(n).toFixed(2)}%`;
}

// "Your position" line: your rank, what you still need, or how to join
async function lbYourPosition() {
  const user = typeof currentUser !== "undefined" ? currentUser : null;
  if (!user) return `<a href="login.html" class="card-link">Log in</a> and turn on "Show me on the leaderboard" on your Account page to join.`;

  const { data: me } = await sb.from("profiles").select("lb_opt_in").eq("id", user.id).maybeSingle();
  if (!me || !me.lb_opt_in) return `You're not on the leaderboard. Turn on "Show me on the leaderboard" on your <a href="account.html" class="card-link">Account page</a> to join.`;
  if (!(user.user_metadata && user.user_metadata.display_name)) return `Add a display name on your <a href="account.html" class="card-link">Account page</a> so you can appear on the leaderboard.`;

  const { data: rank } = await sb.rpc("get_my_leaderboard_rank");
  if (rank && rank.length) return `You're <strong>#${rank[0].rank}</strong> of ${rank[0].total} this month.`;

  // Not ranked yet: say what's missing (worked out on your last Portfolio visit)
  let status = null;
  try {
    status = JSON.parse(localStorage.getItem("leaderboardStatus"));
  } catch (error) {
    status = null;
  }
  if (status && status.month === leaderboardMonth() && status.missing && status.missing.length) {
    return `To qualify this month, you still need to: ${status.missing.map(lbEscape).join("; ")}.`;
  }
  return `Visit your <a href="portfolio.html" class="card-link">Portfolio</a> to work out this month's score.`;
}

async function renderLeaderboard() {
  if (!lbBox) return;
  const { data: rows, error } = await sb.rpc("get_leaderboard");

  let table;
  if (error) {
    table = `<p class="ch-status">The leaderboard couldn't load right now. Please try again later.</p>`;
  } else if (!rows || !rows.length) {
    table = `<p class="ch-status">No one has qualified yet this month. Be the first: steady, spread-out investing wins here.</p>`;
  } else {
    table = `
      <div class="lb-wrap">
        <table class="dir-table lb-table">
          <thead><tr><th scope="col">#</th><th scope="col">Name</th><th scope="col">Score</th><th scope="col">Return</th><th scope="col">Swing</th></tr></thead>
          <tbody>${rows.map((row, i) => `
            <tr>
              <td>${i + 1}</td>
              <td>${lbEscape(row.display_name)}</td>
              <td class="lb-score">${Number(row.score).toFixed(2)}</td>
              <td class="${row.return_pct >= 0 ? "up" : "down"}">${lbSigned(row.return_pct)}</td>
              <td>${swingLabel(Number(row.swing))}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>`;
  }

  lbBox.innerHTML = `
    <p class="label">Leaderboard · ${lbMonthName()}</p>
    <h2 id="lb-title" class="level-name">Steadiest investors</h2>
    <p class="ch-group-blurb">Ranked by <strong>Steadiness score</strong>: this month's return ÷ how much the portfolio swung each day. Steady, spread-out investing beats a lucky big bet. Resets on the 1st of each month.</p>
    ${table}
    <p class="lb-you">${await lbYourPosition()}</p>
    <p class="ch-status">To qualify: ${LB_RULES.minHoldings}+ holdings, ${LB_RULES.minInvestedShare * 100}%+ of your starting money invested and ${LB_RULES.minDays}+ trading days this month. A friendly practice leaderboard, for fun and learning. <a href="lesson.html?id=risk-volatility" class="card-link">Level: Risk, ups and downs →</a></p>`;
}

window.addEventListener("authchange", renderLeaderboard);
renderLeaderboard();