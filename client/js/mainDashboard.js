const BASE_URL = "http://localhost:3000";

function fetchUserDetails() {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "../index.html";
    return;
  }
  fetch(`${BASE_URL}/users/me`, {method: "GET",headers: { Authorization: `Bearer ${token}` }})
    .then(res => res.json())
    .then(data => {
      document.getElementById("username").innerText = data.username;
      document.getElementById("skillpoints").innerText = data.skillpoints;
      localStorage.setItem("userId", data.user_id);
    })
    .catch(err => console.error("Error fetching user details:", err));
}

function fetchSkillpointsLeaderboard() {
  const token = localStorage.getItem("token");
  fetch(`${BASE_URL}/leaderboard/skillpoints`, {method: "GET",headers: { Authorization: `Bearer ${token}` }})
    .then(res => res.json())
    .then(data => {
      const list = document.getElementById("skillpoints-leaderboard");
      list.innerHTML = "";
      if (data.length === 0) {
        list.innerHTML = "<li class='list-group-item text-muted text-center'>No data available.</li>";
      } else {
        data.forEach((item, index) => {
          const li = document.createElement("li");
          li.className = "list-group-item d-flex justify-content-between align-items-center";
          li.innerHTML = `<span>${index + 1}. ${item.username}</span> <span class="badge bg-success">${item.skillpoints} SP</span>`;
          list.appendChild(li);
        });
      }
    })
    .catch(err => console.error("Error fetching skillpoints leaderboard:", err));
}

function logout() {
  localStorage.clear();
  window.location.href = "../index.html";
}

window.onload = () => {
  fetchUserDetails();
  fetchSkillpointsLeaderboard();
};