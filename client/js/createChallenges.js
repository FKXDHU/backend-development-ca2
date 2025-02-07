const BASE_URL = "http://localhost:3000";

async function fetchUserDetails() {
  const token = localStorage.getItem("token");
  if (!token) {
    showNotification("User not logged in", "danger");
    window.location.href = "../index.html";
    return;
  }
  try {
    const response = await fetch(`${BASE_URL}/users/me`, {method: "GET", headers: { Authorization: `Bearer ${token}` }});
    if (response.ok) {
      const data = await response.json();
      document.getElementById("username").innerText = data.username;
      document.getElementById("skillpoints").innerText = data.skillpoints;
      localStorage.setItem("userId", data.user_id);
    } else {
      console.error("Error fetching user details:", response.statusText);
      logout();
    }
  } catch (error) {
    console.error("Error fetching user details:", error);
  }
}

async function checkDuplicateChallenge(title) {
  const token = localStorage.getItem("token");
  try {
    const response = await fetch(`${BASE_URL}/challenges/`, {headers: { Authorization: `Bearer ${token}` }});
    if (response.ok) {
      const challenges = await response.json();
      return challenges.some(ch => ch.challenge.toLowerCase() === title.toLowerCase());
    } else {
      console.error("Error checking duplicate challenges:", response.statusText);
      return false;
    }
  } catch (error) {
    console.error("Error checking duplicate challenges:", error);
    return false;
  }
}

document.getElementById("createChallengeForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("challengeTitle").value.trim();
  const skillpoints = document.getElementById("challengeSkillpoints").value;
  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");
  if (!title || !skillpoints || !userId) {
    showNotification("Please fill in all fields.", "warning");
    return;
  }
  const duplicate = await checkDuplicateChallenge(title);
  if (duplicate) {
    showNotification("Error: A challenge with that title already exists.", "danger");
    return;
  }
  try {
    const response = await fetch(`${BASE_URL}/challenges/`, {method: "POST",headers: {Authorization: `Bearer ${token}`, "Content-Type": "application/json"}, body: JSON.stringify({challenge: title, user_id: userId, skillpoints: Number(skillpoints)})
    });
    if (response.ok) {
      const newChallenge = await response.json();
      showNotification("Challenge created successfully!", "success");
      document.getElementById("createChallengeForm").reset();
    } else {
      showNotification("Error creating challenge.", "danger");
      console.error("Error creating challenge:", response.statusText);
    }
  } catch (error) {
    console.error("Error creating challenge:", error);
  }
});

function logout() {
  localStorage.clear();
  window.location.href = "../index.html";
}

window.onload = () => {
  fetchUserDetails();
};