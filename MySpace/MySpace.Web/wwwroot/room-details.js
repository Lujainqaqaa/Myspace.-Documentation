
// ===== 1. Page elements =====
const form = document.getElementById("roomDetailsForm");
const roomPhoto = document.getElementById("roomPhoto");
const photoPreview = document.getElementById("photoPreview");
const uploadContent = document.getElementById("uploadContent");
const removePhotoButton = document.getElementById("removePhoto");
const formMessage = document.getElementById("formMessage");

const STORAGE_KEY = "myspace_rooms";
const params = new URLSearchParams(window.location.search);
const roomId = params.get("id");

// ===== 2. Load saved rooms =====
function loadRooms() { return window.MySpaceData.rooms(); }

let rooms = loadRooms();
let room = rooms.find(item => String(item.id) === String(roomId));

// Start a new room draft when no existing room ID is provided.
if (!room) {
  room = {
    id: String(Date.now()), name: "", type: params.get("type") || "Living Room", style: window.MySpaceData.currentUser().preferences?.style || "Scandinavian",
    progress: 0, budget: 0, status: "Not Started", image: "", details: {}
  };
}

room.details = room.details || {};

let selectedStyle = room.details.style || room.style || "Scandinavian";
let selectedColors = room.details.colors || ["Ivory"];
const defaultFurniture=/bedroom|kids/i.test(room.type||room.name)?['Bed / Mattress','Wardrobe']:/kitchen/i.test(room.type||room.name)?['Shelving / Storage','Lighting']:/dining/i.test(room.type||room.name)?['Dining Table']:/office/i.test(room.type||room.name)?['Desk','Shelving / Storage']:['Sofa / Seating'];
let selectedFurniture = room.details.furniture || defaultFurniture;
let uploadedPhoto = room.details.photo || "";

// ===== 3. Display saved room information =====
function loadRoomDetails() {
  document.getElementById("pageTitle").textContent =
    room.name ? `${room.name} Details` : "Add a New Room";
  document.getElementById("roomName").value = room.name || "";

  const roomTypeSelect = document.getElementById("roomType");
  const savedRoomType = room.type || room.name || "Living Room";
  if (![...roomTypeSelect.options].some(option => option.value === savedRoomType)) {
    const customOption = document.createElement("option");
    customOption.value = savedRoomType;
    customOption.textContent = savedRoomType;
    roomTypeSelect.add(customOption);
  }
  roomTypeSelect.value = savedRoomType;

  document.getElementById("roomBudget").value = room.budget ?? 2850;
  document.getElementById("roomProgress").value = Number(room.progress || 0);
  document.getElementById("roomSpent").value = Number(room.spent || 0);

  document.getElementById("roomSize").value = room.details.size || "";
  document.getElementById("roomWidth").value = room.details.width || "";
  document.getElementById("roomLength").value = room.details.length || "";
  document.getElementById("roomHeight").value = room.details.height || "";
  document.getElementById("decoration").value = room.details.decoration || "";
  document.getElementById("existingFurniture").value = room.details.hasExistingFurniture || "No";
  document.getElementById("existingFurnitureNotes").value = room.details.existingFurnitureNotes || "";
  document.getElementById("budgetCurrency").value = room.details.currency || window.MySpaceData.currentUser().preferences?.currency || "JOD";
  document.getElementById("budgetPriority").value = room.details.budgetPriority || "Stay within budget";

  document.getElementById("lighting").value =
    room.details.lighting || "Warm ambient";

  updateChoices("styleChoices", [selectedStyle]);
  updateChoices("colorChoices", selectedColors);
  updateChoices("furnitureChoices", selectedFurniture);

  if (uploadedPhoto) {
    showPhoto(uploadedPhoto);
  }

  // Display saved user initials when available.
  try {
    const user = JSON.parse(
      localStorage.getItem("myspace_current_user") || "null"
    );

    if (user && user.name) {
      document.getElementById("userAvatar").textContent =
        user.name
          .split(/\s+/)
          .slice(0, 2)
          .map(part => part[0].toUpperCase())
          .join("");
    }
  } catch (error) {
    console.error("Could not load user:", error);
  }
}

// ===== 4. Update selected choices =====
function updateChoices(groupId, values) {
  const group = document.getElementById(groupId);

  group.querySelectorAll(".choice").forEach(button => {
    const selected = values.includes(button.dataset.value);

    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

// Select one preferred style.
document.querySelectorAll("#styleChoices .choice").forEach(button => {
  button.addEventListener("click", () => {
    selectedStyle = button.dataset.value;
    updateChoices("styleChoices", [selectedStyle]);
  });
});

// Select multiple colors.
document.querySelectorAll("#colorChoices .choice").forEach(button => {
  button.addEventListener("click", () => {
    const value = button.dataset.value;

    selectedColors = selectedColors.includes(value)
      ? selectedColors.filter(color => color !== value)
      : [...selectedColors, value];

    updateChoices("colorChoices", selectedColors);
  });
});

// Select multiple furniture needs.
document.querySelectorAll("#furnitureChoices .choice").forEach(button => {
  button.addEventListener("click", () => {
    const value = button.dataset.value;

    selectedFurniture = selectedFurniture.includes(value)
      ? selectedFurniture.filter(item => item !== value)
      : [...selectedFurniture, value];

    updateChoices("furnitureChoices", selectedFurniture);
  });
});

// Calculate room area from width × length when both dimensions are entered.
["roomWidth", "roomLength"].forEach(id => {
  document.getElementById(id).addEventListener("input", () => {
    const width = Number(document.getElementById("roomWidth").value);
    const length = Number(document.getElementById("roomLength").value);
    if (width > 0 && length > 0) document.getElementById("roomSize").value = (width * length).toFixed(2);
  });
});

// ===== 5. Upload and preview the room photo =====
function showPhoto(source) {
  photoPreview.src = source;
  photoPreview.hidden = false;
  uploadContent.hidden = true;
  removePhotoButton.hidden = false;
}

roomPhoto.addEventListener("change", () => {
  const file = roomPhoto.files[0];

  if (!file) return;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    showMessage("Please select a JPG, PNG, or WebP image.");
    roomPhoto.value = "";
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    showMessage("Please select an image smaller than 2MB.");
    roomPhoto.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    uploadedPhoto = reader.result;
    showPhoto(uploadedPhoto);
    showMessage("Photo uploaded successfully.", true);
  };

  reader.onerror = () => {
    showMessage("Could not read this image.");
  };

  reader.readAsDataURL(file);
});

// Remove uploaded photo.
removePhotoButton.addEventListener("click", () => {
  uploadedPhoto = "";
  roomPhoto.value = "";
  photoPreview.removeAttribute("src");
  photoPreview.hidden = true;
  uploadContent.hidden = false;
  removePhotoButton.hidden = true;
});

// ===== 6. Save room details =====
function saveRoomDetails() {
  const roomName = document.getElementById("roomName").value.trim();
  const roomType = document.getElementById("roomType").value;
  const widthValue = document.getElementById("roomWidth").value;
  const lengthValue = document.getElementById("roomLength").value;
  const heightValue = document.getElementById("roomHeight").value;
  const roomSizeValue = document.getElementById("roomSize").value;
  const width = Number(widthValue), length = Number(lengthValue), height = Number(heightValue);
  const roomSize = Number(roomSizeValue || (widthValue && lengthValue ? width * length : ""));
  const budget = Number(document.getElementById("roomBudget").value);
  const lighting = document.getElementById("lighting").value;
  const progress = Math.max(0, Math.min(100, Number(document.getElementById("roomProgress").value || 0)));
  const spent = Number(document.getElementById("roomSpent").value || 0);
  if (!Number.isFinite(spent) || spent < 0) { showMessage("Please enter valid actual expenses."); return false; }

  if (!roomName) { showMessage("Please enter a room name."); return false; }

  if ((widthValue && (!Number.isFinite(width) || width <= 0)) || (lengthValue && (!Number.isFinite(length) || length <= 0)) || (heightValue && (!Number.isFinite(height) || height <= 0))) {
    showMessage("Please enter valid room dimensions."); return false;
  }

  if (!Number.isFinite(budget) || budget < 0) {
    showMessage("Please enter a valid budget.");
    return false;
  }

  if (
    roomSizeValue &&
    (!Number.isFinite(roomSize) || roomSize <= 0)
  ) {
    showMessage("Please enter a valid room size.");
    return false;
  }

  room.name = roomName;
  room.type = roomType;
  room.style = selectedStyle;
  room.budget = budget;
  room.progress = progress;
  room.spent = spent;
  room.status = window.MySpaceData ? window.MySpaceData.statusFor(progress) : (progress >= 100 ? "Completed" : progress > 0 ? "In Progress" : "Not Started");
  room.image = uploadedPhoto || room.image || "";

  room.details = {
    ...room.details,
    size: roomSize ? Number(roomSize.toFixed(2)) : "",
    width: widthValue ? width : "",
    length: lengthValue ? length : "",
    height: heightValue ? height : "",
    style: selectedStyle,
    colors: [...selectedColors],
    lighting,
    furniture: [...selectedFurniture],
    decoration: document.getElementById("decoration").value.trim(),
    hasExistingFurniture: document.getElementById("existingFurniture").value,
    existingFurnitureNotes: document.getElementById("existingFurnitureNotes").value.trim(),
    currency: document.getElementById("budgetCurrency").value,
    budgetPriority: document.getElementById("budgetPriority").value,
    photo: uploadedPhoto
  };

  const existingIndex = rooms.findIndex(item => String(item.id) === String(room.id));
  if (existingIndex >= 0) rooms[existingIndex] = room;
  else rooms.push(room);

  try {
    window.MySpaceData.saveRooms(rooms);
    localStorage.setItem("myspace_room_projects", JSON.stringify(rooms.map(r => ({
      id: "ROOM-" + r.id, roomId: r.id, name: r.name, room: r.name,
      designer: r.designer || "Self-managed", budget: Number(r.budget || 0),
      spent: Number(r.spent || 0), progress: Number(r.progress || 0),
      status: r.progress >= 100 ? "Completed" : r.progress > 0 ? "In Progress" : "Planning",
      image: r.image || "", description: r.details?.description || ""
    }))));
    showMessage("Room details saved successfully.", true);
    return true;
  } catch (error) {
    console.error("Could not save room:", error);
    showMessage("Storage is full. Try removing the photo.");
    return false;
  }
}

// Save button.
form.addEventListener("submit", event => {
  event.preventDefault();

  if (saveRoomDetails()) {
    setTimeout(() => {
      window.location.href = "myhome.html";
    }, 700);
  }
});

// ===== 7. Navigate to AI Design =====
document.getElementById("aiDesignBtn").addEventListener("click", () => {
  if (!saveRoomDetails()) return;

  setTimeout(() => {
    window.location.href =
      `ai.html?id=${encodeURIComponent(room.id)}`;
  }, 500);
});

// ===== 8. Mobile navigation =====
document.getElementById("mobileMenu").addEventListener("click", () => {
  document.querySelector(".nav-links").classList.toggle("open");
});

// ===== 9. Logout =====
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("myspace_current_user");
  window.location.href = "login.html";
});

// ===== 10. Display messages =====
let messageTimer;

function showMessage(message, success = false) {
  formMessage.textContent = message;
  formMessage.classList.toggle("success", success);

  clearTimeout(messageTimer);

  messageTimer = setTimeout(() => {
    formMessage.textContent = "";
    formMessage.classList.remove("success");
  }, 3500);
}

// ===== 11. Initialize page =====
loadRoomDetails();
