// ===== Log in / Sign up page =====
// Uses Supabase Auth (the `sb` client from supabase-client.js).
// Supabase stores passwords securely; this page never saves them anywhere itself.

const authForm = document.querySelector("#auth-form");
const authTabs = document.querySelector("#auth-tabs");
const nameRow = document.querySelector("#name-row");
const passwordRow = document.querySelector("#password-row");
const nameInput = document.querySelector("#auth-name");
const emailInput = document.querySelector("#auth-email");
const passwordInput = document.querySelector("#auth-password");
const submitBtn = document.querySelector("#auth-submit");
const forgotBtn = document.querySelector("#forgot-btn");
const authMessage = document.querySelector("#auth-message");

let mode = "login";   // "login", "signup" or "forgot" (login.html#forgot)

// Our emails can land in spam, so say where to look
const SPAM_TIP = " Can't see it after a minute? Check your spam or junk folder for an email from Start Steady, and mark it as not spam.";

function showMessage(text, type) {
  authMessage.textContent = text;
  authMessage.className = `auth-message ${type || ""}`;
  if (text && type) authMessage.scrollIntoView({ block: "center" });   // on phones it can be below the screen
}

// Switch between the Log in, Sign up and Forgot password versions of the form
function setMode(newMode) {
  mode = newMode;
  authTabs.querySelectorAll(".range-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
    btn.setAttribute("aria-pressed", btn.dataset.mode === mode);
  });
  nameRow.hidden = mode !== "signup";
  passwordRow.hidden = mode === "forgot";
  forgotBtn.hidden = mode !== "login";
  submitBtn.textContent = { login: "Log in", signup: "Create account", forgot: "Send a new link" }[mode];
  passwordInput.autocomplete = mode === "signup" ? "new-password" : "current-password";
  showMessage(mode === "forgot" ? "Enter your email and we'll send you a link to choose a new password." : "");
}

authTabs.addEventListener("click", (event) => {
  const button = event.target.closest("[data-mode]");
  if (button) setMode(button.dataset.mode);
});

// Turn Supabase's technical messages into friendly ones
function friendlyError(error) {
  const text = (error && error.message) || "";
  if (/invalid login credentials/i.test(text)) return "That email and password don't match. Try again, or reset your password.";
  if (/email not confirmed/i.test(text)) return "Please confirm your email first: check your inbox (and spam folder) for the link.";
  if (/already registered/i.test(text)) return "There's already an account with this email. Try logging in instead.";
  if (/rate limit|too many/i.test(text)) return "Too many attempts just now. Please wait a few minutes and try again.";
  if (/password/i.test(text) && /characters|weak|short/i.test(text)) return "Please choose a stronger password (at least 8 characters).";
  return text || "Something went wrong. Please try again.";
}

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (mode === "forgot") return sendResetLink();
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showMessage("Please enter your email and password.", "error");
    return;
  }

  submitBtn.disabled = true;
  try {
    if (mode === "signup") {
      const name = nameInput.value.trim();
      if (!name) throw new Error("Please enter your first name.");
      if (password.length < 8) throw new Error("Please choose a password with at least 8 characters.");

      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: name },
          emailRedirectTo: new URL("index.html", window.location.href).href,
        },
      });
      if (error) throw error;
      await offerToSavePassword(email, password);

      if (data.session) {
        window.location.href = "index.html";   // signed in straight away
      } else {
        showMessage(`Almost there! We've sent a confirmation link to ${email}. Open it to finish creating your account.${SPAM_TIP}`, "ok");
        authForm.reset();
      }
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await offerToSavePassword(email, password);
      window.location.href = "index.html";
    }
  } catch (error) {
    showMessage(friendlyError(error), "error");
  } finally {
    submitBtn.disabled = false;
  }
});

// Forgot password: Supabase emails a link to reset.html
async function sendResetLink() {
  const email = emailInput.value.trim();
  if (!email) {
    showMessage(mode === "forgot" ? "Please enter your email." : "Type your email above first, then click \"Forgot your password?\" again.", "error");
    return;
  }
  forgotBtn.disabled = submitBtn.disabled = true;
  try {
    const { error } = await sb.auth.resetPasswordForEmail(email, {
      redirectTo: new URL("reset.html", window.location.href).href,
    });
    if (error) throw error;
    showMessage(`If there's an account for that email, we've sent a link to reset your password.${SPAM_TIP}`, "ok");
  } catch (error) {
    showMessage(friendlyError(error), "error");
  } finally {
    forgotBtn.disabled = submitBtn.disabled = false;
  }
}

forgotBtn.addEventListener("click", sendResetLink);

// "Send a new link" on an expired email link opens the Forgot password form
if (window.location.hash === "#forgot") setMode("forgot");

// Already logged in? Go straight to the home page (unless you came for a new link)
sb.auth.getSession().then(({ data }) => {
  if (data.session && mode !== "forgot") window.location.href = "index.html";
});