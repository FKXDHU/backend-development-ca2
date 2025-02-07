const BASE_URL = "http://localhost:3000";
let previousNotes = {};
let ongoingJoinRequests = {};
let rejoinedChallenges = new Set();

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

async function fetchChallenges() {
  try {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const [challengesRes, ongoingRes, completedRes] = await Promise.all([
      fetch(`${BASE_URL}/challenges/`, { headers: { Authorization: `Bearer ${token}` } }),
      fetch(`${BASE_URL}/challenges/ongoing/${userId}`, { headers: { Authorization: `Bearer ${token}` } }),
      fetch(`${BASE_URL}/challenges/completed/${userId}`, { headers: { Authorization: `Bearer ${token}` } })
    ]);
    if (!challengesRes.ok || !ongoingRes.ok || !completedRes.ok) {
      showNotification("Error fetching challenges", "danger");
      return;
    }
    const challengesData = await challengesRes.json();
    const ongoingData = await ongoingRes.json();
    const completedData = await completedRes.json();
    const filteredChallenges = challengesData.filter(challenge => challenge.creator_id !== parseInt(userId));
    updateUI(filteredChallenges, ongoingData, completedData);
  } catch (error) {
    console.error("Error fetching challenges:", error);
  }
}

function updateUI(challenges, ongoing, completed) {
  const uniqueOngoing = [];
  const seen = new Set();
  for (const ch of ongoing) {
    if (!seen.has(ch.challenge_id)) {
      uniqueOngoing.push(ch);
      seen.add(ch.challenge_id);
    }
  }
  ongoing = uniqueOngoing;
  const availableContainer = document.getElementById("available-challenges");
  const ongoingContainer = document.getElementById("ongoing-challenges");
  const completedContainer = document.getElementById("completed-challenges");
  availableContainer.innerHTML = "";
  ongoingContainer.innerHTML = "";
  completedContainer.innerHTML = "";
  const ongoingChallengeIds = new Set(ongoing.map(ch => ch.challenge_id));
  const completedChallengeIds = new Set(completed.map(ch => ch.challenge_id));
  const availableChallenges = challenges.filter(ch =>
    !ongoingChallengeIds.has(ch.challenge_id) &&
    !completedChallengeIds.has(ch.challenge_id)
  );
  document.getElementById("available-section").style.display = availableChallenges.length ? "block" : "none";
  document.getElementById("ongoing-section").style.display = ongoing.length ? "block" : "none";
  availableChallenges.forEach(ch => {
    availableContainer.appendChild(createChallengeCard(ch, "join"));
  });
  ongoing.forEach(ch => {
    ongoingContainer.appendChild(createChallengeCard(ch, "complete"));
  });
  const completedGrouped = {};
  completed.forEach(ch => {
    if (!completedGrouped[ch.challenge_id]) {
      completedGrouped[ch.challenge_id] = {challenge: ch.challenge, skillpoints: ch.skillpoints, count: 0, latestDate: ch.creation_date,latestNotes: ch.notes};
    }
    completedGrouped[ch.challenge_id].count++;
    if (new Date(ch.creation_date) > new Date(completedGrouped[ch.challenge_id].latestDate)) {
      completedGrouped[ch.challenge_id].latestDate = ch.creation_date;
      completedGrouped[ch.challenge_id].latestNotes = ch.notes;
    }
  });
  previousNotes = {};
  for (const challengeId of Object.keys(completedGrouped)) {
    const entry = completedGrouped[challengeId];
    if (entry.latestNotes && entry.latestNotes.trim() !== "") {
      previousNotes[challengeId] = entry.latestNotes;
    }
  }
  document.getElementById("completed-section").style.display = Object.keys(completedGrouped).length ? "block" : "none";
  for (const challengeId of Object.keys(completedGrouped)) {
    completedContainer.appendChild(createCompletedChallengeCard(completedGrouped[challengeId], challengeId));
  }
  setTimeout(attachEventListeners, 100);
}

function createChallengeCard(challenge, actionType) {
  const card = document.createElement("div");
  card.classList.add("col-md-4");
  card.innerHTML = `
    <div class="card shadow-sm">
      <div class="card-body">
        <h5 class="card-title">${challenge.challenge}</h5>
        <p class="text-success"><strong>Skill Points: ${challenge.skillpoints}</strong></p>
        <button class="challenge-btn btn ${getButtonClass(actionType)}" data-id="${challenge.challenge_id}">
          ${getButtonLabel(actionType)}
        </button>
      </div>
    </div>
  `;
  return card;
}

function createCompletedChallengeCard(comp, challengeId) {
  const card = document.createElement("div");
  card.classList.add("col-md-4");
  card.innerHTML = `
    <div class="card shadow-sm">
      <div class="card-body">
        <h5 class="card-title">${comp.challenge}</h5>
        <p class="text-success"><strong>Skill Points: ${comp.skillpoints}</strong></p>
        <p>Completed: ${comp.count} time(s)</p>
        <p>Latest: ${new Date(comp.latestDate).toLocaleDateString()}</p>
        <p>Notes: ${comp.latestNotes || "No notes provided"}</p>
        <button class="challenge-btn btn btn-warning redo-btn" data-id="${challengeId}">
          Redo Challenge
        </button>
      </div>
    </div>
  `;
  return card;
}

function getButtonClass(actionType) {
  return actionType === "join"
    ? "btn-success"
    : actionType === "complete"
    ? "btn-primary"
    : "btn-warning";
}

function getButtonLabel(actionType) {
  return actionType === "join"
    ? "Join Challenge"
    : actionType === "complete"
    ? "Complete Challenge"
    : "Redo Challenge";
}

function attachEventListeners() {
  document.querySelectorAll(".challenge-btn").forEach(button => {
    button.addEventListener("click", async () => {
      const challengeId = button.dataset.id;
      if (button.classList.contains("btn-success")) {
        joinChallenge(challengeId);
      } else if (button.classList.contains("btn-primary")) {
        completeChallenge(challengeId);
      }
    });
  });
  document.querySelectorAll(".redo-btn").forEach(button => {
    button.addEventListener("click", async () => {
      const challengeId = button.dataset.id;
      if (rejoinedChallenges.has(challengeId)) {
        showNotification("Challenge is already ongoing.", "warning");
        return;
      }
      if (button.disabled) return;
      button.disabled = true;
      const success = await redoChallenge(challengeId);
      if (!success) {
        button.disabled = false;
      } else {
        rejoinedChallenges.add(challengeId);
      }
    });
  });
}

async function joinChallenge(challengeId) {
  try {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const ongoingRes = await fetch(`${BASE_URL}/challenges/ongoing/${userId}`, {headers: { Authorization: `Bearer ${token}` }});
    const ongoingData = await ongoingRes.json();
    if (ongoingData.some(ch => ch.challenge_id === challengeId)) {
      showNotification("Challenge is already ongoing.", "warning");
      return;
    }
    const response = await fetch(`${BASE_URL}/challenges/${challengeId}/join`, {method: "POST",headers: {Authorization: `Bearer ${token}`,"Content-Type": "application/json"},body: JSON.stringify({ user_id: userId })});
    if (response.ok) {
      showNotification("Challenge joined!", "success");
      fetchChallenges();
      fetchUserDetails();
    } else {
      showNotification("Error joining challenge", "danger");
    }
  } catch (error) {
    console.error("Error joining challenge:", error);
  }
}

async function completeChallenge(challengeId) {
  let notes = await customPrompt("Enter notes for this challenge (optional):", "");
  if (notes === null) {
    notes = "";
  } else if (notes.trim() === "" && previousNotes[challengeId]) {
    notes = previousNotes[challengeId];
  }
  try {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const response = await fetch(`${BASE_URL}/challenges/${challengeId}/complete`, {method: "POST",headers: {Authorization: `Bearer ${token}`,"Content-Type": "application/json"},body: JSON.stringify({user_id: userId,completed: true,creation_date: new Date().toISOString(),notes: notes})});
    if (response.ok) {
      const data = await response.json();
      showNotification("Challenge completed!", "success");
      rejoinedChallenges.delete(challengeId);
      fetchChallenges();
      document.getElementById("skillpoints").innerText = data.updatedSkillpoints;
    } else {
      showNotification("Error completing challenge", "danger");
    }
  } catch (error) {
    console.error("Error completing challenge:", error);
  }
}

async function redoChallenge(challengeId) {
  if (ongoingJoinRequests[challengeId]) return false;
  ongoingJoinRequests[challengeId] = true;
  try {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const ongoingRes = await fetch(`${BASE_URL}/challenges/ongoing/${userId}`, {headers: { Authorization: `Bearer ${token}` }});
    const ongoingData = await ongoingRes.json();
    if (ongoingData.some(ch => ch.challenge_id === challengeId)) {
      showNotification("Challenge is already ongoing.", "warning");
      return false;
    }
    const response = await fetch(`${BASE_URL}/challenges/${challengeId}/join`, {method: "POST",headers: {Authorization: `Bearer ${token}`,"Content-Type": "application/json"},body: JSON.stringify({ user_id: userId })});
    if (response.ok) {
      showNotification("Challenge rejoined!", "success");
      fetchChallenges();
      fetchUserDetails();
      return true;
    } else {
      showNotification("Error rejoining challenge", "danger");
      return false;
    }
  } catch (error) {
    console.error("Error rejoining challenge:", error);
    return false;
  } finally {
    ongoingJoinRequests[challengeId] = false;
  }
}

function logout() {
  localStorage.clear();
  window.location.href = "../index.html";
}

window.onload = () => {
  fetchUserDetails();
  fetchChallenges();
};