const BASE_URL = "http://localhost:3000";
let selectedPetId = null;
let currentEnemyHP = null;
let currentPetHP = null;
let currentNPC = null;

function fetchUserDetails() {
  const token = localStorage.getItem("token");
  if (!token) {
    showNotification("User not logged in", "danger");
    window.location.href = "../index.html";
    return;
  }
  fetch(`${BASE_URL}/users/me`, {method: "GET",headers: { Authorization: `Bearer ${token}` },})
    .then(res => res.json())
    .then(data => {
      document.getElementById("username").innerText = data.username;
      document.getElementById("skillpoints").innerText = data.skillpoints;
      localStorage.setItem("userId", data.user_id);
    })
    .catch(err => console.error("Error fetching user details:", err));
}

async function loadUserPets() {
  try {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const res = await fetch(`${BASE_URL}/pets/${userId}`, {headers: { Authorization: `Bearer ${token}` },});
    if (!res.ok) throw new Error("Failed to fetch pets");
    let pets = await res.json();
    const gearRes = await fetch(`${BASE_URL}/pets/users/${userId}/gear`, {headers: { Authorization: `Bearer ${token}` },});
    if (!gearRes.ok) throw new Error("Failed to fetch gear");
    const gear = await gearRes.json();
    pets.forEach(pet => {
      const equippedGear = gear.find(g => g.equipped_to === pet.pet_id);
      pet.equipped_gear = equippedGear || null;
    });
    displayUserPets(pets);
  } catch (err) {
    console.error("Error fetching pets:", err);
  }
}

function displayUserPets(pets) {
  const container = document.getElementById("user-pets-list");
  container.innerHTML = "";
  if (pets.length === 0) {
    container.innerHTML = "<p class='text-center'>You have no pets. Adopt one first!</p>";
    return;
  }
  pets.forEach(pet => {
    const col = document.createElement("div");
    col.className = "col-md-4 d-flex justify-content-center";
    col.innerHTML = createPetCard(pet);
    col.id = `pet-${pet.pet_id}`;
    col.onclick = () => selectPet(pet.pet_id, col, pet);
    container.appendChild(col);
  });
}

function createPetCard(pet) {
  return `
    <div class="card shadow-sm pet-card text-center">
      <div class="card-body">
        <h5 class="card-title">${pet.breed} <span class="badge bg-secondary">${pet.rarity}</span></h5>
        <p><strong>Level:</strong> ${pet.level}</p>
        <p><strong>Energy:</strong> ${pet.energy}</p>
        <p><strong>Strength:</strong> ${pet.strength}${pet.equipped_gear ? ` (+${pet.equipped_gear.stat_boost})` : ""}</p>
        <p><strong>Agility:</strong> ${pet.agility}${pet.equipped_gear ? ` (+${pet.equipped_gear.stat_boost})` : ""}</p>
        <p><strong>Intelligence:</strong> ${pet.intelligence}${pet.equipped_gear ? ` (+${pet.equipped_gear.stat_boost})` : ""}</p>
        <p><strong>Equipped Gear:</strong> ${pet.equipped_gear ? pet.equipped_gear.type : "None"}</p>
      </div>
    </div>
  `;
}

function selectPet(petId, element, pet) {
  selectedPetId = petId;
  document.querySelectorAll(".pet-card").forEach(card => card.classList.remove("selected"));
  element.querySelector(".card").classList.add("selected");
  document.getElementById("hp-bars").classList.remove("d-none");
  document.getElementById("hunt-controls").classList.remove("d-none");
  currentPetHP = pet.energy;
  if (currentEnemyHP === null || currentNPC === null) {
    updateHPBars(currentPetHP, 100);
  } else {
    updateHPBars(currentPetHP, currentEnemyHP);
  }
}

function updateHPBars(petHP, enemyHP) {
  const petMaxHP = 100;
  const enemyMaxHP = currentNPC ? currentNPC.npcHealth : 100;
  document.getElementById("pet-hp-bar").style.width = `${(petHP / petMaxHP) * 100}%`;
  document.getElementById("pet-hp-bar").innerText = `${Math.round(petHP)}/${petMaxHP}`;
  document.getElementById("enemy-hp-bar").style.width = `${(enemyHP / enemyMaxHP) * 100}%`;
  document.getElementById("enemy-hp-bar").innerText = `${Math.round(enemyHP)}/${enemyMaxHP}`;
}

function makeHuntMove(move) {
  if (!selectedPetId) {
    showNotification("Please select a pet first.", "warning");
    return;
  }
  const token = localStorage.getItem("token");
  const payload = {move,enemyHP: currentEnemyHP !== null ? currentEnemyHP : undefined,petHP: currentPetHP !== null ? currentPetHP : undefined,npc: currentNPC !== null ? currentNPC : undefined};
  fetch(`${BASE_URL}/pets/hunt/${selectedPetId}`, {method: "POST",headers: {Authorization: `Bearer ${token}`,"Content-Type": "application/json"},body: JSON.stringify(payload)})
  .then(res => res.json())
  .then(data => {
    if (!data.message) {
      showNotification("Unexpected error: No response received.", "danger");
      return;
    }
    if (data.remainingSkillPoints !== undefined) {
      document.getElementById("skillpoints").innerText = data.remainingSkillPoints;
    }
    if (data.npc) {
      currentNPC = data.npc;
    }
    if (data.currentEnemyHP !== undefined) {
      currentEnemyHP = data.currentEnemyHP;
    }
    if (data.currentPetHP !== undefined) {
      currentPetHP = data.currentPetHP;
    }
    updateHPBars(currentPetHP, currentEnemyHP);
    document.getElementById("hunt-result").innerHTML = data.message;
    if (data.petDied) {
      showNotification("💀 Your pet has died and has been removed.", "danger");
      document.getElementById(`pet-${selectedPetId}`)?.remove(); 
      selectedPetId = null;
      document.getElementById("hp-bars").classList.add("d-none");
      document.getElementById("hunt-controls").classList.add("d-none");
      return;
    }
    if (data.battleOver) {
      showNotification("🎉 Enemy defeated! You win!", "success");
      document.getElementById("hunt-controls").classList.add("d-none");
      currentEnemyHP = null;
      currentNPC = null;
      loadUserPets();
    }
  })
  .catch(err => {
    console.error("Error during hunt move:", err);
    showNotification("Error during hunt. Try again.", "danger");
  });
}

function logout() {
  localStorage.clear();
  window.location.href = "../index.html";
}

window.onload = () => {
  fetchUserDetails();
  loadUserPets();
};