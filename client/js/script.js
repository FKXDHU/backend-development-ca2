const API_URL  = "http://localhost:3000";
const AUTH_URL = `${API_URL}/auth`;             

async function register() {
  const username = document.getElementById("register-username").value.trim();
  const email = document.getElementById("register-email").value.trim();
  const password = document.getElementById("register-password").value.trim();
  const confirmPassword = document.getElementById("register-confirm-password").value.trim();
  if (!username || !email || !password || !confirmPassword) {
    showNotification("Please fill in all fields.", "warning");
    return;
  }
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(email)) {
    showNotification("Please enter a valid email address.", "warning");
    return;
  }
  if (password !== confirmPassword) {
    showNotification("Passwords do not match. Please try again.", "warning");
    return;
  }
  try {
    const response = await fetch(`${AUTH_URL}/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, email, password }) });
    const data = await response.json();
    console.log("Server Response:", data);
    if (response.ok) {
      showNotification(data.message, "success");
      fetchStats();
      setTimeout(() => {
        const loginTab = document.getElementById("login-tab");
        const registerTab = document.getElementById("register-tab");
        if (loginTab && registerTab) loginTab.click();
      }, 500);
    } else {
      showNotification(data.message || "Registration failed.", "danger");
    }
  } catch (error) {
    console.error("Register Fetch Error:", error);
    showNotification("Something went wrong. Check console.", "danger");
  }
}

async function login() {
  const username = document.getElementById("login-username").value.trim();
  const password = document.getElementById("login-password").value.trim();
  if (!username || !password) {
    showNotification("Please fill in all fields.", "warning");
    return;
  }
  try {
    const response = await fetch(`${AUTH_URL}/login`, {method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password })});
    const data = await response.json();
    console.log("Login response data:", data);
    if (response.ok) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("userId", data.userId);
      window.location.href = "html/mainDashboard.html";
    } else {
      showNotification(data.message || "Login failed.", "danger");
    }
  } catch (error) {
    console.error("Login Fetch Error:", error);
    showNotification("Something went wrong. Check the console.", "danger");
  }
}

async function fetchStats() {
  const token = localStorage.getItem("token");
  if (!token) {
    console.log("No token found. Stats endpoints likely need authentication.")
  }
  try {
    const usersRes = await fetch(`${API_URL}/auth`, {headers: {"Content-Type": "application/json", "Authorization": `Bearer ${token}`}});
    if (!usersRes.ok) throw new Error("Failed to fetch /users");
    const usersData = await usersRes.json();
    const totalUsers = usersData.length;
    const challengesRes = await fetch(`${API_URL}/auth`, {headers: {"Content-Type": "application/json", "Authorization": `Bearer ${token}`}});
    if (!challengesRes.ok) throw new Error("Failed to fetch /challenges");
    const challengesData = await challengesRes.json();
    const totalChallenges = challengesData.length;
    let topUser = null;
    let maxCompleted = 0;
    for (const user of usersData) {
      const completedRes = await fetch(`${API_URL}/auth/completed/${user.user_id}`, {headers: {"Content-Type": "application/json", "Authorization": `Bearer ${token}`}});
      if (!completedRes.ok) {
        console.warn(`Could not fetch completed for user ${user.user_id}`);
        continue;
      }
      const completedData = await completedRes.json();
      const completedCount = completedData.length;
      if (completedCount > maxCompleted) {
        maxCompleted = completedCount;
        topUser = user;
      }
    }
    const totalUsersEl = document.getElementById("total-users");
    const totalChallengesEl = document.getElementById("total-challenges");
    const topUserEl = document.getElementById("top-user");
    const topUserCompletedEl = document.getElementById("top-user-completed");
    if (totalUsersEl) totalUsersEl.textContent = totalUsers;
    if (totalChallengesEl) totalChallengesEl.textContent = totalChallenges;
    if (topUser && topUserEl && topUserCompletedEl) {
      topUserEl.textContent = topUser.username;
      topUserCompletedEl.textContent = maxCompleted;
    } else if (topUserEl && topUserCompletedEl) {
      topUserEl.textContent = "N/A";
      topUserCompletedEl.textContent = "0";
    }
  } catch (err) {
    console.error("Error fetching stats:", err);
  }
}

window.onload = () => {
  fetchStats();
};
