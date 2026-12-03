const SUPABASE_URL = "https://xyqshuhptauyxcdbctic.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_WEZdbqiKOHVJusfJvDAjeA_1VCwwEf8";

const loginButton = document.getElementById("login");
const demoButton = document.getElementById("demo");
let client = null;
let currentUser = null;

function getClient() {
  if (client) return client;
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    throw new Error("Supabase library load nahi hui. Internet connection check karke page refresh karein.");
  }
  client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  return client;
}

function showWallet(points) {
  const total = Number(points || 0);
  const pointsEl = document.getElementById("points");
  const fillEl = document.getElementById("fill");
  const progressEl = document.getElementById("progress");
  if (pointsEl) pointsEl.textContent = total + " PTS";
  if (fillEl) fillEl.style.width = Math.min(100, total / 50 * 100) + "%";
  if (progressEl) progressEl.textContent = total + " / 50 points to Plus";
}

async function loadProfile() {
  try {
    const sb = getClient();
    const { data: { user }, error: userError } = await sb.auth.getUser();
    if (userError) throw userError;
    currentUser = user;
    if (!user) {
      loginButton.textContent = "Login / Sign up";
      showWallet(0);
      return;
    }
    loginButton.textContent = "Logout";
    const { data, error } = await sb.from("profiles")
      .select("username, points").eq("id", user.id).maybeSingle();
    if (error) throw error;
    showWallet(data?.points ?? 0);
  } catch (error) {
    console.error(error);
    if (loginButton) loginButton.textContent = "Login / Sign up";
    showWallet(0);
  }
}

if (loginButton) {
  loginButton.addEventListener("click", async (event) => {
    event.preventDefault();
    try {
      const sb = getClient();
      if (currentUser) {
        const { error } = await sb.auth.signOut();
        if (error) throw error;
        currentUser = null;
        await loadProfile();
        alert("Logout successful.");
        return;
      }
      const action = (prompt("Account banane ke liye SIGNUP, ya login ke liye LOGIN likhein:") || "").trim().toUpperCase();
      if (!["SIGNUP", "LOGIN"].includes(action)) return;
      const email = (prompt("Apna email address daalein:") || "").trim();
      const password = prompt("Password daalein (kam se kam 6 characters):") || "";
      if (!email || password.length < 6) {
        alert("Sahi email aur kam se kam 6 characters ka password daalein.");
        return;
      }
      const result = action === "SIGNUP"
        ? await sb.auth.signUp({ email, password })
        : await sb.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      if (action === "SIGNUP" && !result.data.session) {
        alert("Account ban gaya. Email confirm karke phir LOGIN karein.");
        return;
      }
      await loadProfile();
      alert("Login successful!");
    } catch (error) {
      console.error(error);
      alert("Login error: " + (error?.message || "Unknown error"));
    }
  });
}

if (demoButton) {
  demoButton.disabled = true;
  demoButton.textContent = "Real playtime rewards not connected";
}
loadProfile();
