const SUPABASE_URL = "https://xyqshuhptauyxcdbctic.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_WEZdbqiKOHVJusfJvDAjeA_1VCwwEf8";

let supabaseClient = null;
let currentUser = null;
const loginButton = document.getElementById("login");
const demoButton = document.getElementById("demo");

function getClient() {
  if (!supabaseClient) {
    if (!window.supabase?.createClient) throw new Error("Supabase library load nahi hui. Internet check karke refresh karein.");
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  }
  return supabaseClient;
}

function showWallet(points) {
  const n = Number(points || 0);
  const p = document.getElementById("points");
  const f = document.getElementById("fill");
  const t = document.getElementById("progress");
  if (p) p.textContent = n + " PTS";
  if (f) f.style.width = Math.min(100, n / 50 * 100) + "%";
  if (t) t.textContent = n + " / 50 points to Plus";
}

async function loadProfile() {
  try {
    const sb = getClient();
    const { data, error } = await sb.auth.getUser();
    if (error) throw error;
    currentUser = data.user;
    if (!currentUser) {
      if (loginButton) loginButton.textContent = "Login / Sign up";
      showWallet(0);
      return;
    }
    if (loginButton) loginButton.textContent = "Logout";
    const profile = await sb.from("profiles").select("points").eq("id", currentUser.id).maybeSingle();
    if (profile.error) throw profile.error;
    showWallet(profile.data?.points ?? 0);
  } catch (e) {
    console.error("Profile:", e);
    showWallet(0);
  }
}

function openAuthPanel() {
  if (document.getElementById("auth-panel")) return;
  const panel = document.createElement("div");
  panel.id = "auth-panel";
  panel.innerHTML = `
    <div class="auth-card" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <button type="button" id="auth-close" class="auth-close" aria-label="Close">×</button>
      <h2 id="auth-title">AYANSHMC Account</h2>
      <p id="auth-help">Create your account or sign in.</p>
      <div class="auth-tabs">
        <button type="button" id="auth-signup" class="auth-tab active">Sign up</button>
        <button type="button" id="auth-login" class="auth-tab">Login</button>
      </div>
      <form id="auth-form">
        <label>Email</label>
        <input id="auth-email" type="email" autocomplete="email" required placeholder="Enter your email">
        <label>Password</label>
        <input id="auth-password" type="password" autocomplete="current-password" minlength="6" required placeholder="At least 6 characters">
        <button type="submit" id="auth-submit" class="auth-submit">Create account</button>
      </form>
      <p id="auth-status" aria-live="polite"></p>
    </div>`;
  const style = document.createElement("style");
  style.textContent = `
    #auth-panel{position:fixed;inset:0;z-index:99999;background:rgba(0,8,20,.88);display:flex;align-items:center;justify-content:center;padding:18px}
    .auth-card{position:relative;width:min(100%,390px);background:#0d223b;color:#f3f8ff;border:1px solid #27618b;border-radius:18px;padding:26px;box-shadow:0 20px 70px #000}
    .auth-card h2{margin:0 35px 8px 0;font-size:23px}.auth-card p{color:#a9bfd4;font-size:13px}
    .auth-close{position:absolute;right:14px;top:12px;background:transparent;border:0;color:white;font-size:30px;padding:4px 10px}
    .auth-tabs{display:flex;gap:8px;margin:20px 0}.auth-tab,.auth-submit{border:1px solid #27618b;border-radius:9px;padding:11px;background:#153957;color:white}
    .auth-tab{flex:1}.auth-tab.active,.auth-submit{background:#168bd5}
    .auth-card label{display:block;margin:13px 0 6px;font-size:13px;color:#c6d8e9}
    .auth-card input{box-sizing:border-box;width:100%;padding:13px;border-radius:8px;border:1px solid #41627f;background:#07182b;color:white;font-size:16px}
    .auth-submit{width:100%;margin-top:20px;font-weight:700;font-size:15px}.auth-submit:disabled{opacity:.6}
    #auth-status{min-height:20px;line-height:1.4}
  `;
  document.head.appendChild(style);
  document.body.appendChild(panel);

  let mode = "signup";
  const status = document.getElementById("auth-status");
  const submit = document.getElementById("auth-submit");
  function setMode(next) {
    mode = next;
    document.getElementById("auth-signup").classList.toggle("active", mode === "signup");
    document.getElementById("auth-login").classList.toggle("active", mode === "login");
    submit.textContent = mode === "signup" ? "Create account" : "Login";
    status.textContent = "";
  }
  document.getElementById("auth-signup").addEventListener("click", () => setMode("signup"));
  document.getElementById("auth-login").addEventListener("click", () => setMode("login"));
  document.getElementById("auth-close").addEventListener("click", () => panel.remove());
  panel.addEventListener("click", e => { if (e.target === panel) panel.remove(); });
  document.getElementById("auth-form").addEventListener("submit", async e => {
    e.preventDefault();
    submit.disabled = true;
    status.textContent = "Please wait…";
    try {
      const sb = getClient();
      const email = document.getElementById("auth-email").value.trim();
      const password = document.getElementById("auth-password").value;
      const result = mode === "signup"
        ? await sb.auth.signUp({ email, password })
        : await sb.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      if (mode === "signup" && !result.data.session) {
        status.textContent = "Account created. Email confirmation karein, phir Login tab use karein.";
        return;
      }
      status.textContent = "Success! Account connected.";
      await loadProfile();
      setTimeout(() => panel.remove(), 900);
    } catch (err) {
      status.textContent = "Error: " + (err?.message || "Please try again.");
    } finally {
      submit.disabled = false;
    }
  });
}

if (loginButton) {
  loginButton.addEventListener("click", async e => {
    e.preventDefault();
    if (currentUser) {
      try {
        const { error } = await getClient().auth.signOut();
        if (error) throw error;
        currentUser = null;
        await loadProfile();
      } catch (err) { alert("Logout error: " + err.message); }
    } else {
      openAuthPanel();
    }
  });
}

if (demoButton) {
  demoButton.disabled = true;
  demoButton.textContent = "Real playtime rewards not connected";
}
loadProfile();



// AYANSHMC dashboard: request records only; a real compute agent is still required.
function renderServerList(rows) {
  const host = document.getElementById("server-list");
  if (!host) return;
  host.replaceChildren();
  if (!rows || rows.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No server requests yet.";
    host.appendChild(empty);
    return;
  }
  rows.forEach(server => {
    const card = document.createElement("article");
    card.className = "server-item";
    const name = document.createElement("b");
    name.textContent = server.name;
    const info = document.createElement("p");
    info.textContent = server.edition.toUpperCase() + " · " + server.ram_gb + " GB RAM · " + server.status.toUpperCase();
    const note = document.createElement("small");
    note.textContent = "Request saved. Waiting for hosting machine connection.";
    card.append(name, info, note);
    host.appendChild(card);
  });
}

async function refreshDashboard() {
  const host = document.getElementById("server-list");
  const history = document.getElementById("point-history");
  if (!currentUser) {
    renderServerList([]);
    if (history) history.textContent = "Login to view point history.";
    return;
  }
  const sb = getClient();
  const [servers, ledger] = await Promise.all([
    sb.from("servers").select("id,name,edition,status,ram_gb,created_at").eq("owner_id", currentUser.id).order("created_at", { ascending: false }),
    sb.from("point_ledger").select("points_delta,reason,created_at").eq("user_id", currentUser.id).order("created_at", { ascending: false }).limit(5)
  ]);
  if (servers.error) throw servers.error;
  if (ledger.error) throw ledger.error;
  renderServerList(servers.data || []);
  if (history) {
    history.replaceChildren();
    if (!ledger.data?.length) {
      history.textContent = "No verified playtime rewards yet.";
    } else {
      ledger.data.forEach(entry => {
        const line = document.createElement("p");
        line.textContent = (entry.points_delta > 0 ? "+" : "") + entry.points_delta + " points · " + entry.reason;
        history.appendChild(line);
      });
    }
  }
}

async function loadProfile() {
  try {
    const sb = getClient();
    const { data, error } = await sb.auth.getUser();
    if (error) throw error;
    currentUser = data.user;
    if (!currentUser) {
      if (loginButton) loginButton.textContent = "Login / Sign up";
      showWallet(0);
      renderServerList([]);
      const history = document.getElementById("point-history");
      if (history) history.textContent = "Login to view point history.";
      return;
    }
    if (loginButton) loginButton.textContent = "Logout";
    const profile = await sb.from("profiles").select("points").eq("id", currentUser.id).maybeSingle();
    if (profile.error) throw profile.error;
    showWallet(profile.data?.points ?? 0);
    await refreshDashboard();
  } catch (e) {
    console.error("Dashboard:", e);
    const status = document.getElementById("dashboard-status");
    if (status) status.textContent = "Could not load dashboard: " + (e.message || "Please retry.");
  }
}

const serverForm = document.getElementById("create-server-form");
if (serverForm) {
  serverForm.addEventListener("submit", async event => {
    event.preventDefault();
    const status = document.getElementById("dashboard-status");
    const submit = document.getElementById("create-server-submit");
    if (!currentUser) {
      status.textContent = "Please login before requesting a server.";
      openAuthPanel();
      return;
    }
    submit.disabled = true;
    status.textContent = "Saving server request…";
    try {
      const name = document.getElementById("server-name").value.trim();
      const edition = document.getElementById("server-edition").value;
      const { error } = await getClient().from("servers").insert({
        owner_id: currentUser.id,
        name,
        edition,
        ram_gb: 2,
        status: "pending"
      });
      if (error) throw error;
      serverForm.reset();
      status.textContent = "Server request saved. It is not online yet; hosting machine is not connected.";
      await refreshDashboard();
    } catch (error) {
      status.textContent = "Request failed: " + (error.message || "Please try again.");
    } finally {
      submit.disabled = false;
    }
  });
}
