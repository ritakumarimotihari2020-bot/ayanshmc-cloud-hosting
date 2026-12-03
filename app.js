const SUPABASE_URL = "https://xyqshuhptauyxcdbctic.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_WEZdbqiKOHVJusfJvDAjeA_1VCwwEf8";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const loginButton = document.getElementById("login");
const demoButton = document.getElementById("demo");
let currentUser = null;

function showWallet(points) {
  const total = Number(points || 0);
  document.getElementById("points").textContent = total + " PTS";
  document.getElementById("fill").style.width = Math.min(100, total / 50 * 100) + "%";
  document.getElementById("progress").textContent = total + " / 50 points to Plus";
}

async function loadProfile() {
  const { data: { user } } = await supabase.auth.getUser();
  currentUser = user;
  if (!user) {
    loginButton.textContent = "Login / Sign up";
    showWallet(0);
    return;
  }
  loginButton.textContent = "Logout";
  const { data, error } = await supabase
    .from("profiles")
    .select("username, points")
    .eq("id", user.id)
    .maybeSingle();
  if (error) {
    alert("Profile load error: " + error.message);
    return;
  }
  showWallet(data?.points ?? 0);
}

loginButton.addEventListener("click", async () => {
  if (currentUser) {
    await supabase.auth.signOut();
    await loadProfile();
    return;
  }
  const action = (prompt("Type SIGNUP to create an account, or LOGIN to sign in:") || "").trim().toUpperCase();
  if (!["SIGNUP", "LOGIN"].includes(action)) return;
  const email = (prompt("Enter your email:") || "").trim();
  const password = prompt("Enter your password (minimum 6 characters):") || "";
  if (!email || password.length < 6) {
    alert("Please enter a valid email and a password with at least 6 characters.");
    return;
  }
  const result = action === "SIGNUP"
    ? await supabase.auth.signUp({ email, password })
    : await supabase.auth.signInWithPassword({ email, password });
  if (result.error) {
    alert(result.error.message);
    return;
  }
  if (action === "SIGNUP" && !result.data.session) {
    alert("Account created. Check your email to confirm, then choose LOGIN.");
    return;
  }
  await loadProfile();
});

if (demoButton) {
  demoButton.disabled = true;
  demoButton.textContent = "Real playtime rewards not connected";
}
supabase.auth.onAuthStateChange(() => {
  setTimeout(loadProfile, 0);
});
loadProfile();
