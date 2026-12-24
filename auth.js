/* Wayzi authentication entry point.
   Uses the same Supabase project and browser auth storage as index.html.
   Publishable keys are safe to use in browser apps; never put service_role keys here. */
(() => {
  const SUPABASE_URL = "https://nxmozjbtdzgrdqiimgld.supabase.co";
  const SUPABASE_KEY = "sb_publishable_GBv3RQDnELXuT2acPs8ThQ_4cxNMSOz";
  const { createClient } = window.supabase;
  const db = createClient(SUPABASE_URL, SUPABASE_KEY);
  const $ = (id) => document.getElementById(id);
  let mode = "login";

  $("year").textContent = new Date().getFullYear();

  function message(text, success = false) {
    $("message").textContent = text || "";
    $("message").className = success ? "message success" : "message";
  }
  function setBusy(busy, label) {
    $("submit-btn").disabled = busy;
    $("submit-btn").innerHTML = busy ? "Please wait…" : `${label} <span>→</span>`;
  }
  function setMode(next) {
    mode = next;
    const login = mode === "login";
    $("login-tab").classList.toggle("active", login);
    $("signup-tab").classList.toggle("active", !login);
    $("login-tab").setAttribute("aria-selected", String(login));
    $("signup-tab").setAttribute("aria-selected", String(!login));
    $("form-title").textContent = login ? "Welcome back" : "Create your account";
    $("form-subtitle").textContent = login ? "Sign in to continue your journey." : "Join Wayzi and plan your next journey.";
    $("name-field").hidden = login;
    $("forgot-btn").hidden = !login;
    $("password").autocomplete = login ? "current-password" : "new-password";
    setBusy(false, login ? "Log in" : "Create account");
    message("");
  }
  function showSession(session) {
    const signedIn = Boolean(session);
    $("signed-in").hidden = !signedIn;
    $("auth-forms").hidden = signedIn;
    if (!signedIn) $("reset-panel").hidden = true;
  }
  async function refreshSession() {
    const { data, error } = await db.auth.getSession();
    if (error) message(error.message);
    showSession(data?.session);
  }

  $("login-tab").addEventListener("click", () => setMode("login"));
  $("signup-tab").addEventListener("click", () => setMode("signup"));
  $("toggle-password").addEventListener("click", () => {
    const field = $("password");
    const visible = field.type === "password";
    field.type = visible ? "text" : "password";
    $("toggle-password").textContent = visible ? "Hide" : "Show";
    $("toggle-password").setAttribute("aria-label", visible ? "Hide password" : "Show password");
  });

  $("auth-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    message("");
    const email = $("email").value.trim();
    const password = $("password").value;
    if (!email || !password) return message("Enter your email address and password.");
    if (password.length < 6) return message("Password must contain at least 6 characters.");
    setBusy(true, mode === "login" ? "Log in" : "Create account");
    try {
      if (mode === "login") {
        const { data, error } = await db.auth.signInWithPassword({ email, password });
        if (error) throw error;
        showSession(data.session);
        message("");
        window.location.assign("index.html");
      } else {
        const fullName = $("full-name").value.trim();
        const { data, error } = await db.auth.signUp({
          email, password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: window.location.origin + window.location.pathname.replace(/[^/]*$/, "index.html")
          }
        });
        if (error) throw error;
        if (data.session) {
          showSession(data.session);
          window.location.assign("index.html");
        } else {
          message("Account created. Check your email to confirm your address, then log in.", true);
          setMode("login");
        }
      }
    } catch (error) {
      message(error.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false, mode === "login" ? "Log in" : "Create account");
    }
  });

  $("forgot-btn").addEventListener("click", async () => {
    const email = $("email").value.trim();
    if (!email) return message("Enter your email address first.");
    message("");
    const { error } = await db.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + window.location.pathname.replace(/[^/]*$/, "auth.html")
    });
    if (error) return message(error.message);
    message("Password reset email sent. Check your inbox.", true);
  });

  $("reset-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = $("new-password").value;
    const confirmation = $("confirm-password").value;
    $("reset-message").textContent = "";
    if (password.length < 6) {
      $("reset-message").textContent = "Password must contain at least 6 characters.";
      return;
    }
    if (password !== confirmation) {
      $("reset-message").textContent = "The passwords do not match.";
      return;
    }
    const { error } = await db.auth.updateUser({ password });
    if (error) {
      $("reset-message").textContent = error.message;
      return;
    }
    $("reset-message").textContent = "Password updated. You can continue to Wayzi.";
    $("reset-message").className = "message success";
    $("reset-form").reset();
    $("reset-panel").hidden = true;
    showSession((await db.auth.getSession()).data.session);
  });

  $("continue-btn").addEventListener("click", () => window.location.assign("index.html"));
  $("logout-btn").addEventListener("click", async () => {
    const { error } = await db.auth.signOut();
    if (error) return message(error.message);
    showSession(null);
    setMode("login");
  });

  db.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") {
      $("signed-in").hidden = true;
      $("auth-forms").hidden = true;
      $("reset-panel").hidden = false;
      return;
    }
    showSession(session);
  });
  refreshSession();
})();
