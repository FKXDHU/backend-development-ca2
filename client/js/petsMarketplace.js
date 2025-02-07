const BASE_URL = "http://localhost:3000";
let token = localStorage.getItem("token");
let currentUserId = localStorage.getItem("userId");

async function fetchUserDetails() {
  if (!token) {
    showNotification("User not logged in", "danger");
    window.location.href = "../index.html";
    return;
  }
  try {
    const res = await fetch(`${BASE_URL}/users/me`, {method: "GET",headers: { Authorization: `Bearer ${token}` },});
    const data = await res.json();
    document.getElementById("username").innerText = data.username;
    document.getElementById("skillpoints").innerText = data.skillpoints;
    localStorage.setItem("userId", data.user_id);
    currentUserId = data.user_id;
  } catch (err) {
    console.error("Error fetching user details:", err);
  }
}

async function fetchUserPets() {
  try {
    const res = await fetch(`${BASE_URL}/pets/${currentUserId}`, {headers: { Authorization: `Bearer ${token}` },});
    if (!res.ok) throw new Error("Error fetching user pets");
    const pets = await res.json();
    const gearRes = await fetch(`${BASE_URL}/pets/users/${currentUserId}/gear`, {headers: { Authorization: `Bearer ${token}` },});
    if (!gearRes.ok) throw new Error("Error fetching user gear");
    const gear = await gearRes.json();
    pets.forEach(pet => {
      pet.hasGear = gear.some(g => g.equipped_to === pet.pet_id);
      const equippedGear = gear.find(g => g.equipped_to === pet.pet_id);
      if (equippedGear) {pet.strength += equippedGear.stat_boost;pet.agility += equippedGear.stat_boost;pet.intelligence += equippedGear.stat_boost;}
    });
    return pets;
  } catch (err) {
    console.error("Error fetching user pets:", err);
    return [];
  }
}

async function fetchMarketplaceItems() {
  try {
    const res = await fetch(`${BASE_URL}/pets/marketplace`, {headers: { Authorization: `Bearer ${token}` },});
    if (!res.ok) throw new Error("Error fetching marketplace items");
    const items = await res.json();
    const filteredItems = items.filter(item => item.owner_id !== currentUserId);
    displayMarketplaceItems(filteredItems);
  } catch (err) {
    console.error("Error fetching marketplace items:", err);
  }
}

function displayMarketplaceItems(items) {
  const container = document.getElementById("marketplace-list");
  container.innerHTML = "";
  if (!items.length) {
    container.innerHTML = "<p class='text-center text-muted'>No items are currently listed in the marketplace.</p>";
    return;
  }
  items.forEach((item) => {
    if (item.is_equipped) return;
    const col = document.createElement("div");
    col.className = "col-md-4 mb-3";
    col.innerHTML = createMarketplaceCard(item);
    container.appendChild(col);
  });
}

function createMarketplaceCard(item) {
  return `
  <div class="col-md-4">
    <div class="card shadow-sm marketplace-card">
      <div class="card-body">
        <h5 class="card-title">${item.type} <span class="badge bg-secondary">${item.rarity}</span></h5>
        <p class="gear-stat"><strong>Stat Boost:</strong> ${item.stat_boost}</p>
        <p class="gear-price"><strong>Price:</strong> ${item.price} Skill Points</p>
        <button class="btn btn-sm btn-success" onclick="purchaseItem(${item.gear_id})">Buy Now</button>
      </div>
    </div>
  </div>
  `;
}

async function fetchUserGear() {
  try {
    const res = await fetch(`${BASE_URL}/pets/users/${currentUserId}/gear`, {headers: { Authorization: `Bearer ${token}` },});
    if (!res.ok) throw new Error("Error fetching user gear");
    const gear = await res.json();
    const pets = await fetchUserPets();
    displayUserGear(gear, pets);
  } catch (err) {
    console.error("Error fetching user gear:", err);
  }
}

function displayUserGear(gear, pets) {
  const container = document.getElementById("user-gear-list");
  container.innerHTML = "";
  if (!gear.length) {
    container.innerHTML = "<p class='text-center text-muted'>You have no gear to sell.</p>";
    return;
  }
  gear.forEach(item => {
    const availablePets = pets.filter(pet => !pet.hasGear);
    const col = document.createElement("div");
    col.className = "col-md-4 mb-3";
    col.innerHTML = createUserGearCard(item, availablePets);
    container.appendChild(col);
  });
}

function createUserGearCard(item, pets) {
  const availablePets = pets.filter(pet => !pet.hasGear);
  return `
  <div class="card shadow-sm">
    <div class="card-body text-center">
      <h5 class="card-title">${item.type} <span class="badge bg-secondary">${item.rarity}</span></h5>
      <p class="text-muted"><strong>Stat Boost:</strong> ${item.stat_boost}</p>
      ${item.is_equipped 
        ? `<p class="text-warning">🔥 Currently Equipped</p>
           <button class="btn btn-sm btn-danger w-100 mt-2" onclick="unequipGear(${item.gear_id})">Unequip</button>`
        : item.price
        ? `<p class="text-primary">📢 Listed for Sale (${item.price} Skill Points)</p>
           <button class="btn btn-sm btn-danger w-100 mt-2" onclick="unlistGear(${item.gear_id})">Unlist</button>`
        : availablePets.length > 0  
        ? `
          <label for="pet-select-${item.gear_id}" class="form-label">Equip to:</label>
          <select id="pet-select-${item.gear_id}" class="form-select">
            ${availablePets.map(pet => `<option value="${pet.pet_id}">${pet.breed}</option>`).join("")}
          </select>
          <button class="btn btn-sm btn-primary w-100 mt-2" onclick="equipGear(${item.gear_id})">Equip</button>
          <button class="btn btn-sm btn-warning w-100 mt-2" onclick="sellGear(${item.gear_id})">Sell</button>
        `
        : `<button class="btn btn-sm btn-warning w-100 mt-2" onclick="sellGear(${item.gear_id})">Sell</button>` 
      }
    </div>
  </div>
  `;
}

async function equipGear(gearId) {
  const petSelect = document.getElementById(`pet-select-${gearId}`);
  const petId = petSelect ? petSelect.value : null;
  if (!petId) {
    showNotification("Please select a pet to equip this gear.", "warning");
    return;
  }
  try {
    const res = await fetch(`${BASE_URL}/pets/equip`, {method: "POST",headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },body: JSON.stringify({ userId: currentUserId, petId, gearId }),});
    if (!res.ok) throw new Error("Failed to equip gear");
    showNotification("Gear equipped successfully!", "success");
    await fetchUserGear();
    await fetchUserPets();
  } catch (err) {
    console.error("Error equipping gear:", err);
    showNotification("Error equipping gear", "danger");
  }
}

async function unequipGear(gearId) {
  const petId = await findPetIdByGear(gearId);
  if (!petId) {
    showNotification("Error: Could not determine which pet this gear belongs to.", "danger");
    return;
  }
  try {
    const res = await fetch(`${BASE_URL}/pets/unequip`, {method: "POST",headers: {Authorization: `Bearer ${token}`,"Content-Type": "application/json",},body: JSON.stringify({ petId, gearId }),});
    if (!res.ok) throw new Error("Failed to unequip gear");
    showNotification("Gear unequipped successfully!", "success");
    await fetchUserGear(); 
    await fetchUserPets();
  } catch (err) {
    console.error("Error unequipping gear:", err);
    showNotification("Error unequipping gear", "danger");
  }
}

async function findPetIdByGear(gearId) {
  try {
    const res = await fetch(`${BASE_URL}/pets/users/${currentUserId}/gear`, {headers: { Authorization: `Bearer ${token}` },});
    if (!res.ok) throw new Error("Failed to fetch user gear");
    const userGear = await res.json();
    const foundGear = userGear.find((gear) => gear.gear_id === gearId);
    return foundGear ? foundGear.equipped_to : null;
  } catch (err) {
    console.error("Error finding pet ID for gear:", err);
    return null;
  }
}

async function sellGear(gearId) {
  const price = await customPrompt("Enter the selling price:");
  if (!price || isNaN(price) || price <= 0) {
    showNotification("Invalid price. Please enter a positive number.", "danger");
    return;
  }
  try {
    await fetch(`${BASE_URL}/pets/marketplace/list`, {method: "POST",headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },body: JSON.stringify({ userId: currentUserId, gearId, price }),});
    showNotification("Gear listed for sale!", "success");
    await fetchUserGear();
    await fetchMarketplaceItems();
  } catch (err) {
    console.error("Error selling gear:", err);
  }
}

async function unlistGear(gearId) {
  try {
    await fetch(`${BASE_URL}/pets/marketplace/remove/${gearId}`, {method: "DELETE",headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },body: JSON.stringify({ userId: currentUserId }),});
    showNotification("Listing removed successfully!", "success");
    await fetchUserGear();
    await fetchMarketplaceItems();
  } catch (err) {
    console.error("Error unlisting gear:", err);
  }
}

async function purchaseItem(gearId) {
  const confirmed = await customConfirm("Do you want to buy this item?");
  if (!confirmed) return;
  try {
    const res = await fetch(`${BASE_URL}/pets/purchaseitem`, {method: "POST",headers: {Authorization: `Bearer ${token}`,"Content-Type": "application/json",},body: JSON.stringify({ userId: currentUserId, gearId }),});
    if (!res.ok) throw new Error("Purchase failed");
    showNotification("Item purchased successfully!", "success");
    await fetchUserGear();
    await fetchUserDetails();
    await fetchMarketplaceItems();
  } catch (err) {
    console.error("Error purchasing item:", err);
    showNotification("Error purchasing item", "danger");
  }
}

function logout() {
  localStorage.clear();
  window.location.href = "../index.html";
}

window.onload = () => {
  fetchUserDetails();
  fetchMarketplaceItems();
  fetchUserGear();
};