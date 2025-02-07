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

async function fetchCompletedChallenges() {
    try {
        const res = await fetch(`${BASE_URL}/challenges/completed/${currentUserId}`, {headers: { Authorization: `Bearer ${token}` }});
        if (!res.ok) throw new Error("Error fetching completed challenges");
        const data = await res.json();
        const uniqueChallenges = new Map();
        data.forEach(ch => {
            if (!uniqueChallenges.has(ch.challenge_id)) {
                uniqueChallenges.set(ch.challenge_id, ch.challenge);
            }
        });
        const selectEl = document.getElementById("challenge-select");
        selectEl.innerHTML = "";
        uniqueChallenges.forEach((challenge, challengeId) => {
            const opt = document.createElement("option");
            opt.value = challengeId;
            opt.textContent = challenge;
            selectEl.appendChild(opt);
        });
    } catch (err) {
        console.error(err);
        showNotification("Cannot load your completed challenges", "danger");
    }
}
function setupStarRating() {
    const starRatingDiv = document.getElementById("star-rating");
    starRatingDiv.innerHTML = "";
    for (let i = 1; i <= 5; i++) {
        const star = document.createElement("i");
        star.classList.add("bi", "bi-star");
        star.dataset.value = i;
        star.addEventListener("click", () => {
            setReviewAmt(i);
        });
    starRatingDiv.appendChild(star);
    }
}

function setReviewAmt(rating) {
    const stars = document.querySelectorAll("#star-rating i");
    stars.forEach(star => {
        const val = parseInt(star.dataset.value, 10);
        if (val <= rating) {
        star.classList.remove("bi-star");
        star.classList.add("bi-star-fill", "filled");
        } else {
        star.classList.add("bi-star");
        star.classList.remove("bi-star-fill", "filled");
        }
    });
    document.getElementById("review-amt").value = rating;
}

function setupReviewForm() {
    const form = document.getElementById("review-form");
    form.addEventListener("submit", e => {
        e.preventDefault();
        createOrUpdateReview();
    });
}
async function createOrUpdateReview() {
    const reviewIdToUpdate = window.reviewIdToUpdate;
    const challengeId = document.getElementById("challenge-select").value;
    const reviewAmt = parseInt(document.getElementById("review-amt").value, 10);
    if (!challengeId) {
        showNotification("Please select a challenge.", "warning");
        return;
    }
    if (isNaN(reviewAmt) || reviewAmt < 1 || reviewAmt > 5) {
        showNotification("Select a rating between 1 and 5 stars.", "warning");
        return;
    }
    const payload = {
        challenge_id: challengeId,
        user_id: currentUserId,
        review_amt: reviewAmt
    };
    try {
        let res;
        if (reviewIdToUpdate) {
            res = await fetch(`${BASE_URL}/reviews/${reviewIdToUpdate}`, {method: "PUT", headers: {"Content-Type": "application/json", Authorization: `Bearer ${token}`}, body: JSON.stringify(payload)});
            if (res.status === 409) {
                const data = await res.json();
                showNotification(data.message || "You already reviewed this challenge.", "warning");
                return;
            }
            if (!res.ok) {
                throw new Error("Failed to update review.");
            }
            showNotification("Review updated!", "success");
            delete window.reviewIdToUpdate;
        } else {
            res = await fetch(`${BASE_URL}/reviews`, {method: "POST", headers: {"Content-Type": "application/json", Authorization: `Bearer ${token}`}, body: JSON.stringify(payload)});
            if (res.status === 409) {
                const data = await res.json();
                showNotification(data.message || "You already reviewed this challenge.", "warning");
                return;
            }
            if (!res.ok) {
                throw new Error("Failed to create review.");
            }
            showNotification("Review created!", "success");
        }
        setReviewAmt(0);
        fetchAllReviews();
    } catch (err) {
        console.error("createOrUpdateReview error:", err);
        showNotification(err.message, "danger");
    }
}

async function fetchAllReviews() {
    try {
        const res = await fetch(`${BASE_URL}/reviews`, {headers: { Authorization: `Bearer ${token}` }});
        if (!res.ok) throw new Error("Cannot fetch reviews");
        const reviews = await res.json();
        const grouped = {};
        reviews.forEach(r => {
        const chId = r.challenge_id;
        if (!grouped[chId]) {grouped[chId] = { challengeTitle: r.challenge, list: [] };}
        grouped[chId].list.push(r);
        });
        renderReviews(grouped);
    } catch (err) {
        console.error(err);
        showNotification("Error loading reviews", "danger");
    }
}

function renderReviews(grouped) {
    const section = document.getElementById("reviews-section");
    section.innerHTML = "";
    for (const [challengeId, data] of Object.entries(grouped)) {
        const card = document.createElement("div");
        card.className = "card mb-4 shadow-sm challenge-card";
        const header = document.createElement("div");
        header.className = "card-header bg-secondary text-white";
        header.innerText = data.challengeTitle || `Challenge #${challengeId}`;
        const body = document.createElement("div");
        body.className = "card-body";
        if (!data.list || data.list.length === 0) {
        body.innerHTML = "<p>No reviews yet.</p>";
        } else {
            data.list.forEach(review => {
                const item = document.createElement("div");
                item.className = "review-item";
                const left = document.createElement("div");
                left.innerHTML = `
                <strong>${review.username || ("User " + review.user_id)}</strong>
                <div>${displayStars(review.review_amt)}</div>
                `;
                item.appendChild(left);
                if (String(review.user_id) === String(currentUserId)) {
                const actions = document.createElement("div");
                const editBtn = document.createElement("button");
                editBtn.className = "btn btn-sm btn-warning me-2";
                editBtn.textContent = "Edit";
                editBtn.addEventListener("click", () => editReview(review));
                const delBtn = document.createElement("button");
                delBtn.className = "btn btn-sm btn-danger";
                delBtn.textContent = "Delete";
                delBtn.addEventListener("click", () => deleteReview(review.review_id));
                actions.appendChild(editBtn);
                actions.appendChild(delBtn);
                item.appendChild(actions);
                }
                body.appendChild(item);
            });
        }
    card.appendChild(header);
    card.appendChild(body);
    section.appendChild(card);
}
}

function displayStars(rating) {
    let html = "";
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
        html += `<i class="bi bi-star-fill text-warning"></i> `;
        } else {
        html += `<i class="bi bi-star"></i> `;
        }
    }
    return html;
}

function editReview(review) {
    document.getElementById("challenge-select").value = review.challenge_id;
    setReviewAmt(review.review_amt);
    window.reviewIdToUpdate = review.review_id;
    showNotification("Editing your review. Change the rating and click Submit.", "info");
}

async function deleteReview(reviewId) {
    try {
        const confirmed = await customConfirm("Are you sure you want to delete this review?");
        if (!confirmed) return;
        const res = await fetch(`${BASE_URL}/reviews/${reviewId}`, {method: "DELETE", headers: { Authorization: `Bearer ${token}` }});
        if (!res.ok) throw new Error("Failed to delete review.");
        showNotification("Review deleted", "success");
        fetchAllReviews();
    } catch (err) {
        console.error(err);
        showNotification(err.message, "danger");
    }
}

function logout() {
    localStorage.clear();
    window.location.href = "../index.html";
}

window.onload = () => {
    fetchUserDetails();
    fetchCompletedChallenges();
    setupStarRating();
    fetchAllReviews();
    setupReviewForm();
};