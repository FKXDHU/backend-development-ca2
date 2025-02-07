const BASE_URL = "http://localhost:3000";

async function fetchUserDetails() {
  const token = localStorage.getItem("token");
  if (!token) {
    showNotification("User not logged in", "danger");
    window.location.href = "../index.html";
    return;
  }
  try {
    const response = await fetch(`${BASE_URL}/users/me`, {method: "GET",headers: { Authorization: `Bearer ${token}` }});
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

async function fetchUserChallenges() {
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  try {
    const response = await fetch(`${BASE_URL}/challenges/`, {headers: { Authorization: `Bearer ${token}` }});
    if (response.ok) {
      const challenges = await response.json();
      const myChallenges = challenges.filter(ch => ch.creator_id == userId);
      displayChallenges(myChallenges);
    } else {
      console.error("Error fetching challenges:", response.statusText);
    }
  } catch (error) {
    console.error("Error fetching challenges:", error);
  }
}

function displayChallenges(challenges) {
  const container = document.getElementById("challenges-list");
  container.innerHTML = "";
  if (challenges.length === 0) {
    container.innerHTML = "<p class='text-center'>You haven't created any challenges yet.</p>";
    return;
  }
  challenges.forEach(challenge => {
    const col = document.createElement("div");
    col.className = "col-md-4 mb-4";
    col.innerHTML = createChallengeCard(challenge);
    container.appendChild(col);
  });
}

function createChallengeCard(challenge) {
  return `
    <div class="card shadow-sm">
      <div class="card-body" id="display-${challenge.challenge_id}">
        <h5 class="card-title">${challenge.challenge}</h5>
        <p class="text-success"><strong>Skill Points: ${challenge.skillpoints}</strong></p>
        <button class="btn btn-sm btn-outline-primary me-2" onclick="showEditForm(${challenge.challenge_id})">Edit</button>
        <button class="btn btn-sm btn-outline-danger" onclick="deleteChallenge(${challenge.challenge_id})">Delete</button>
      </div>
      <div class="card-body d-none" id="edit-${challenge.challenge_id}">
        <input
          type="text"
          class="form-control mb-2"
          id="edit-title-${challenge.challenge_id}"
          value="${challenge.challenge}"
          required
        />
        <input
          type="number"
          class="form-control mb-2"
          id="edit-skillpoints-${challenge.challenge_id}"
          value="${challenge.skillpoints}"
          required
        />
        <button class="btn btn-sm btn-primary me-2" onclick="updateChallenge(${challenge.challenge_id})">Save</button>
        <button class="btn btn-sm btn-secondary" onclick="hideEditForm(${challenge.challenge_id})">Cancel</button>
      </div>
    </div>
  `;
}

function showEditForm(id) {
  document.getElementById(`display-${id}`).classList.add("d-none");
  document.getElementById(`edit-${id}`).classList.remove("d-none");
}

function hideEditForm(id) {
  document.getElementById(`edit-${id}`).classList.add("d-none");
  document.getElementById(`display-${id}`).classList.remove("d-none");
}

async function checkDuplicateTitleForUpdate(currentId, newTitle) {
  const token = localStorage.getItem("token");
  try {
    const response = await fetch(`${BASE_URL}/challenges/`, {headers: { Authorization: `Bearer ${token}` }});
    if (!response.ok) {
      console.error("Error checking duplicates:", response.statusText);
      return false;
    }
    const allChallenges = await response.json();
    return allChallenges.some(ch => {
      return ch.challenge_id != currentId && ch.challenge.toLowerCase() === newTitle.toLowerCase();
    });
  } catch (error) {
    console.error("Error checking duplicates:", error);
    return false; 
  }
}

async function updateChallenge(id) {
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  const title = document.getElementById(`edit-title-${id}`).value.trim();
  const skillpoints = document.getElementById(`edit-skillpoints-${id}`).value;
  if (!title || !skillpoints) {
    showNotification("Please fill in all fields.", "warning");
    return;
  }
  const duplicate = await checkDuplicateTitleForUpdate(id, title);
  if (duplicate) {
    showNotification("Error: Another challenge with that title already exists.", "danger");
    return;
  }
  try {
    const response = await fetch(`${BASE_URL}/challenges/${id}`, {method: "PUT", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json"}, body: JSON.stringify({challenge: title, user_id: userId, skillpoints: Number(skillpoints)})});
    if (response.ok) {
      showNotification("Challenge updated successfully!", "success");
      setTimeout(fetchUserChallenges, 500);
    } else {
      showNotification("Error updating challenge.", "danger");
      console.error("Error updating challenge:", response.statusText);
    }
  } catch (error) {
    console.error("Error updating challenge:", error);
    showNotification("Error updating challenge.", "danger");
  }
}

async function deleteChallenge(id) {
  const confirmed = await customConfirm("Are you sure you want to delete this challenge?");
  if (!confirmed) return;
  const token = localStorage.getItem("token");
  try {
    const response = await fetch(`${BASE_URL}/challenges/${id}`, {method: "DELETE", headers: { Authorization: `Bearer ${token}` }});
    if (response.status === 204) {
      showNotification("Challenge deleted successfully!", "success");
      setTimeout(fetchUserChallenges, 1000);
    } else {
      showNotification("Error deleting challenge.", "danger");
      console.error("Error deleting challenge:", response.statusText);
    }
  } catch (error) {
    console.error("Error deleting challenge:", error);
  }
}

function logout() {
  localStorage.clear();
  window.location.href = "../index.html";
}

window.onload = () => {
  fetchUserDetails();
  fetchUserChallenges();
};