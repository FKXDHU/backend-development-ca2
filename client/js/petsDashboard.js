const BASE_URL = "http://localhost:3000";

function adoptPet(event) {
  if (event) event.preventDefault();
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  fetch(`${BASE_URL}/pets/${userId}`, {method: "POST",headers: {Authorization: `Bearer ${token}`,"Content-Type": "application/json"}})
    .then(res => res.json())
    .then(data => {
      showNotification(data.message, "success");
      fetchUserPets();
      fetchUserDetails();
    })
    .catch(err => {
      console.error("Error adopting pet:", err);
      showNotification("Error adopting pet", "danger");
    });
}

function fetchUserDetails() {
  const token = localStorage.getItem("token");
  if (!token) {
    showNotification("User not logged in", "danger");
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

function fetchUserPets() {
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  fetch(`${BASE_URL}/pets/${userId}`, {headers: { Authorization: `Bearer ${token}` }})
    .then(res => res.json())
    .then(pets => {
      displayPets(pets);
    })
    .catch(err => console.error("Error fetching pets:", err));
}

function displayPets(pets) {
  const container = document.getElementById("pets-list");
  container.innerHTML = "";
  if (pets.length === 0) {
    container.innerHTML = "<p class='text-center'>You haven't adopted any pets yet.</p>";
    return;
  }
  pets.forEach(pet => {
    const col = document.createElement("div");
    col.className = "col-md-4 mb-3";
    col.innerHTML = createPetCard(pet);
    container.appendChild(col);
  });
}

function createPetCard(pet) {
  return `
    <div class="card shadow-sm border-0 rounded">
      <div class="card-body text-center">
        <h5 class="card-title fw-bold">${pet.breed} <span class="badge bg-secondary">${pet.rarity}</span></h5>
        <p class="text-muted">Level: ${pet.level} | XP: ${pet.experience}</p>
        <div class="progress mb-2">
          <div class="progress-bar bg-info" role="progressbar" style="width: ${pet.energy}%" aria-valuenow="${pet.energy}" aria-valuemin="0" aria-valuemax="100">
            Energy: ${pet.energy}
          </div>
        </div>
        <div class="progress mb-2">
          <div class="progress-bar bg-warning" role="progressbar" style="width: ${pet.hunger}%" aria-valuenow="${pet.hunger}" aria-valuemin="0" aria-valuemax="100">
            Hunger: ${pet.hunger}
          </div>
        </div>
        <div class="progress mb-2">
          <div class="progress-bar bg-success" role="progressbar" style="width: ${pet.happiness}%" aria-valuenow="${pet.happiness}" aria-valuemin="0" aria-valuemax="100">
            Happiness: ${pet.happiness}
          </div>
        </div>
        <p><strong>Equipped Gear:</strong> ${pet.equipped_gear ? pet.equipped_gear : "<span class='text-muted'>None</span>"}</p>
        <div class="d-flex flex-wrap justify-content-center mt-3">
          <button class="btn btn-sm btn-outline-primary mx-1" onclick="interactPet(${pet.pet_id}, 'feed', event)">🍖 Feed</button>
          <button class="btn btn-sm btn-outline-primary mx-1" onclick="interactPet(${pet.pet_id}, 'play', event)">🎾 Play</button>
          <button class="btn btn-sm btn-outline-primary mx-1" onclick="interactPet(${pet.pet_id}, 'train', event)">💪 Train</button>
          <button class="btn btn-sm btn-info mx-1" onclick="restPet(${pet.pet_id}, event)">💤 Rest</button>
          <button class="btn btn-sm btn-success mx-1" onclick="levelUpPet(${pet.pet_id}, event)">⬆ Level Up</button>
          <button class="btn btn-sm btn-danger mx-1" onclick="sellPet(${pet.pet_id}, event)">💰 Sell</button>
        </div>
      </div>
    </div>
  `;
}

function interactPet(petId, action, event) {
  if (event) event.preventDefault();
  const token = localStorage.getItem("token");
  fetch(`${BASE_URL}/pets/${petId}/${action}`, {method: "PUT",headers: {Authorization: `Bearer ${token}`,"Content-Type": "application/json"}})
    .then(res => res.json())
    .then(data => {
      showNotification(data.message, "success");
      fetchUserPets();
      fetchUserDetails();
    })
    .catch(err => {
      console.error("Error interacting with pet:", err);
      showNotification("Error performing action", "danger");
    });
}

function restPet(petId, event) {
  if (event) event.preventDefault();
  const token = localStorage.getItem("token");
  fetch(`${BASE_URL}/pets/${petId}/rest`, {method: "PUT",headers: {Authorization: `Bearer ${token}`,"Content-Type": "application/json"}})
    .then(res => res.json())
    .then(data => {
      showNotification(data.message, "success");
      fetchUserPets();
      fetchUserDetails();
    })
    .catch(err => {
      console.error("Error resting pet:", err);
      showNotification("Error resting pet", "danger");
    });
}

function levelUpPet(petId, event) {
  if (event) event.preventDefault();
  const token = localStorage.getItem("token");
  fetch(`${BASE_URL}/pets/${petId}/levelup`, {method: "POST",headers: {Authorization: `Bearer ${token}`,"Content-Type": "application/json"}})
    .then(res => res.json())
    .then(data => {
      showNotification(data.message, "success");
      fetchUserPets();
      fetchUserDetails();
    })
    .catch(err => {
      console.error("Error leveling up pet:", err);
      showNotification("Error leveling up pet", "danger");
    });
}

function sellPet(petId, event) {
  if (event) event.preventDefault();
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  customConfirm("Are you sure you want to sell this pet?").then(confirmed => {
    if (!confirmed) return;
    fetch(`${BASE_URL}/pets/sell/${petId}`, {method: "POST",headers: {Authorization: `Bearer ${token}`,"Content-Type": "application/json"},body: JSON.stringify({ userId: userId })})
      .then(res => res.json())
      .then(data => {
        showNotification(data.message + " You earned " + data.salePrice + " skill points.", "success");
        fetchUserPets();
        fetchUserDetails();
      })
      .catch(err => {
        console.error("Error selling pet:", err);
        showNotification("Error selling pet", "danger");
      });
  });
}

function logout() {
  localStorage.clear();
  window.location.href = "../index.html";
}

window.onload = () => {
  fetchUserDetails();
  fetchUserPets();
};