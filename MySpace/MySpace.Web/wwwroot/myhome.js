
// ===== 1. Select page elements =====
const roomsGrid = document.getElementById("roomsGrid");
const toast = document.getElementById("toast");

const STORAGE_KEY = "myspace_rooms";

// ===== 3. Load saved rooms =====
function loadRooms() { return window.MySpaceData.rooms(); }

const statusFor = p => (window.MySpaceData ? window.MySpaceData.statusFor(p) : "In Progress");
let rooms = loadRooms();
// Keep every room's status consistent with its progress (status is derived, never typed by hand).
if (rooms.some(room => room.status !== statusFor(room.progress))) {
  rooms.forEach(room => { room.status = statusFor(room.progress); });
  try { window.MySpaceData.saveRooms(rooms); } catch (_) {}
}

// ===== 4. Save room data =====
function saveRooms() {
  try { window.MySpaceData.saveRooms(rooms); }
  catch (error) { showMessage("Could not save rooms in this browser."); }
}

// ===== 5. Calculate dashboard statistics =====
function updateStatistics() {
  const total = rooms.length;

  const active = rooms.filter(room => Number(room.progress) > 0 && Number(room.progress) < 100).length;

  document.getElementById("activeRooms").textContent = active;

  document.getElementById("roomCount").textContent = total;
  document.getElementById("completedRooms").textContent = rooms.filter(room => Number(room.progress) >= 100).length;
}

// ===== 6. Render all room cards =====
function renderRooms() {
  roomsGrid.innerHTML = "";

  if (!rooms.length) {
    const empty = document.createElement("p");
    empty.className = "rooms-empty";
    empty.textContent = "No rooms yet. Add your first room to start tracking progress and budget.";
    roomsGrid.appendChild(empty);
  }

  rooms.forEach(room => {
    const card = document.createElement("article");
    card.className = "room-card";

    // Build the card safely without inserting user input as HTML.
    const imageWrap = document.createElement("div");
    imageWrap.className = "room-image-wrap";

    const image = document.createElement("img");
    image.className = "room-image";
    image.src = room.image || "homeeee.jpg";
    image.alt = room.name;
    image.loading = "lazy";

    const status = document.createElement("span");
    status.className = "room-status";
    status.textContent = statusFor(room.progress);

    imageWrap.append(image, status);

    const info = document.createElement("div");
    info.className = "room-info";

    const titleRow = document.createElement("div");
    titleRow.className = "room-title-row";

    const title = document.createElement("h3");
    title.className = "room-title";
    title.textContent = room.name;

    const percent = document.createElement("span");
    percent.className = "room-percent";
    percent.textContent = `${room.progress}%`;

    titleRow.append(title, percent);

    const style = document.createElement("p");
    style.className = "room-style";
    style.textContent = room.style;

    const progress = document.createElement("div");
    progress.className = "room-progress";

    const progressFill = document.createElement("span");
    progressFill.style.width = `${room.progress}%`;
    progress.appendChild(progressFill);

    const budget = document.createElement("p");
    budget.className = "room-budget";
    budget.textContent =
      `Budget: JD ${Number(room.budget).toLocaleString("en-US")}`;

    info.append(titleRow, style, progress, budget);
    card.append(imageWrap, info);

    // Clicking a room opens its details page.
    card.tabIndex = 0;
    card.setAttribute("role", "link");
    card.setAttribute("aria-label", `Open ${room.name}`);

    function openRoom() {
      window.location.href =
        `room-details.html?id=${encodeURIComponent(room.id)}`;
    }

    card.addEventListener("click", openRoom);

    card.addEventListener("keydown", event => {
      if (event.key === "Enter") openRoom();
    });

    roomsGrid.appendChild(card);
  });

  updateStatistics();
}

// ===== 7. Add room navigation =====
// Both Add New Room entry points open the same full-page room form.
document.getElementById("addRoomTop").addEventListener("click", () => {
  window.location.href = "room.html";
});

// ===== 9. Switch between Grid and List =====
document.getElementById("gridView").addEventListener("click", () => {
  roomsGrid.classList.remove("list-view");

  document.getElementById("gridView").classList.add("active");
  document.getElementById("listView").classList.remove("active");
});

document.getElementById("listView").addEventListener("click", () => {
  roomsGrid.classList.add("list-view");

  document.getElementById("listView").classList.add("active");
  document.getElementById("gridView").classList.remove("active");
});

// ===== 10. Mobile navigation =====
document.getElementById("mobileMenu").addEventListener("click", () => {
  document.querySelector(".nav-links").classList.toggle("open");
});

// ===== 11. Logout =====
document.getElementById("logoutBtn").addEventListener("click", () => {
  // Clear only the MySpace demo session, not saved rooms.
  localStorage.removeItem("myspace_current_user");
  window.location.href = "login.html";
});

// ===== 12. Display a small notification =====
let toastTimer;

function showMessage(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

// ===== 13. Load the current user's name =====
function loadUser() {
  try {
    const user = JSON.parse(
      localStorage.getItem("myspace_current_user") || "null"
    );

    if (user && user.name) {
      document.getElementById("homeSubtitle").textContent =
        `${user.name}'s Home · ${user.location||'Your personal design workspace'}`;

      document.getElementById("userAvatar").textContent =
        user.name
          .split(/\s+/)
          .slice(0, 2)
          .map(part => part.charAt(0).toUpperCase())
          .join("");
    }
  } catch (error) {
    console.error("Could not load user information:", error);
  }
}

// ===== 14. Initialize the dashboard =====
loadUser();
renderRooms();
