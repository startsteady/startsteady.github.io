// ===== Links from our emails (password reset and sign-up confirmation) =====
// Used on reset.html, and on index.html where the sign-up confirmation link lands.
// Load this BEFORE supabase-client.js, which can clear the address once it has read the link.
// Supabase puts a failed link's error in the address, after the # or the ?.

const AUTH_LINK = (() => {
  const parts = [new URLSearchParams(window.location.hash.slice(1)), new URLSearchParams(window.location.search)];
  const has = (name) => parts.some((p) => p.has(name));
  return {
    failed: has("error") || has("error_code") || has("error_description"),
    checking: has("access_token"),
  };
})();

const AUTH_LINK_EXPIRED = "This link has expired or was already used. Links work once and expire after about an hour.";
const AUTH_LINK_SLOW = "This is taking longer than usual. Check your connection, then refresh the page.";

// Show a message with a button to the Forgot password form
function showLinkProblem(box, text) {
  const message = document.createElement("p");
  message.className = "auth-message error";
  message.textContent = text;
  const button = document.createElement("a");
  button.className = "btn-gold auth-link-btn";
  button.href = "login.html#forgot";
  button.textContent = "Send a new link";
  box.replaceChildren(message, button);
  box.hidden = false;
}

// Home page only: a note at the top while a confirmation link is checked, or if it failed
document.addEventListener("DOMContentLoaded", () => {
  const note = document.querySelector("#auth-link-note");
  if (!note) return;

  if (AUTH_LINK.failed) {
    showLinkProblem(note, AUTH_LINK_EXPIRED);
    window.history.replaceState(null, "", window.location.pathname);   // so a refresh doesn't show it again
    return;
  }
  if (!AUTH_LINK.checking) return;

  note.innerHTML = `<p class="auth-message">Checking your link…</p>`;
  note.hidden = false;
  const slow = setTimeout(() => { note.firstElementChild.textContent = AUTH_LINK_SLOW; }, 10000);
  window.addEventListener("authchange", (event) => {
    clearTimeout(slow);
    if (event.detail.user) note.hidden = true;
    else showLinkProblem(note, AUTH_LINK_EXPIRED);
  }, { once: true });
});
