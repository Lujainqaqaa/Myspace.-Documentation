/* MySpace shared navigation: links existing pages using the actual filenames. */
(() => {
  const authContent = document.querySelector(".walnut-auth .auth-page .form-content");
  if (authContent) {
    authContent.querySelector("#headingSubtitle")?.remove();
    let backLink = authContent.querySelector(".back-link");
    if (!backLink) {
      backLink = document.createElement("a");
      backLink.className = "back-link";
      backLink.href = "index.html";
      authContent.prepend(backLink);
    }
    backLink.setAttribute("aria-label", "Back to Home");
    backLink.textContent = "←";
  }

  const routes = {
    home: "myhome.html",
    "my home": "myhome.html",
    "ai design": "ai.html",
    designers: "desinger.html",
    "designers & services": "desinger.html",
    "reuse furniture": "shop.html",
    reuse: "shop.html",
    "my projects": "myprojects.html",
    "my requests": "my-requests.html",
    "budget planner": "budget.html",
    budget: "budget.html",
    "professional dashboard": "professional-dashboard.html",
    "edit professional profile": "professional-profile.html",
    "my professional profile": "professional-profile.html",
    dashboard: "professional-dashboard.html",
    "request service": "service-options.html",
    "book a service": "service-options.html",
    projects: "myprojects.html",
    messages: "chat.html",
    chat: "chat.html",
    profile: "setting.html",
    settings: "setting.html",
    "profile / settings": "setting.html",
    login: "login.html",
    "sign up": "signup.html",
    "create account": "signup.html",
    "get started": "signup.html",
    "get started free": "signup.html",
    "create your free account": "signup.html",
    "start designing today": "room-details.html",
    "try ai design free": "ai.html",
    "ai design": "ai.html",
    "find a designer": "desinger.html",
    "browse all designers": "desinger.html",
    "browse designers": "desinger.html",
    "browse furniture": "shop.html",
    "shop furniture": "shop.html",
    "view profile": "profile.html",
    "contact": "chat.html"
  };
  const norm = value => (value || "").replace(/\s+/g, " ").trim().toLowerCase();

  // Fix all placeholder navbar links and route by their visible label.
  document.querySelectorAll("nav a, header a.brand, .back-link").forEach(a => {
    const label = norm(a.innerText || a.textContent);
    if (routes[label]) a.href = routes[label];
    if (a.getAttribute("href") === "#") {
      if (label.includes("myspace")) a.href = "index.html";
      else if (routes[label]) a.href = routes[label];
    }
  });

  // Buttons that were previously visual-only or showed a demo toast now navigate.
  document.querySelectorAll("[data-demo]").forEach(button => {
    const label = norm(button.dataset.demo || button.textContent);
    // Landing-page actions are handled once by js.js, preserving provider IDs.
  });

  // Header action icons are shared across pages.
  document.querySelectorAll(
    "#avatarButton, #navAvatar, #userAvatar, .avatar, .user-avatar, [aria-label='Profile'], [aria-label='User profile'], [aria-label='Open profile settings']"
  ).forEach(button => {
    if (button.tagName === "A") return;
    button.addEventListener("click", () => location.href = "setting.html");
  });
  document.querySelectorAll(
    ".message-button, .message-shortcut, [aria-label='Messages'], [title='Messages']"
  ).forEach(button => {
    button.addEventListener("click", event => {
      if (button.tagName === "A") return;
      event.preventDefault();
      location.href = "chat.html";
    });
  });

  // Central logout behavior: clear the session and return to account selection.
  document.querySelectorAll(
    "#logoutButton, #logoutBtn, #navLogout, #sideLogout, .logout, .logout-btn"
  ).forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      window.MySpaceData.signOut();
    });
  });

  // Room details -> AI design / budget placeholder route (budget section stored locally).
  const aiButton = document.getElementById("aiDesignBtn");
  if (aiButton) aiButton.addEventListener("click", () => {
    // The page's own handler saves room data and navigates to ai.html.
  });
})();


/* Shared signed-in navigation identity and actions across every MySpace page. */
(() => {
  const readUser = () => {
    try { return JSON.parse(localStorage.getItem("myspace_current_user") || "null"); }
    catch (_) { return null; }
  };
  const user = readUser();
  const displayName = (user && (user.name || user.fullName || user.username)) || "";
  const firstInitial = displayName.trim().charAt(0).toUpperCase() || "U";

  document.querySelectorAll(
    "#avatarButton, #navAvatar, #userAvatar, .avatar, .user-avatar, .nav-user .avatar, .nav-actions .avatar"
  ).forEach(el => {
    el.textContent = firstInitial;
    el.setAttribute("aria-label", displayName ? `${displayName} profile` : "User profile");
    el.setAttribute("title", displayName || "User profile");
  });

  document.querySelectorAll(".message-button, .message-shortcut, [aria-label='Messages'], [title='Messages']").forEach(el => {
    if (el.tagName === "A") el.href = "chat.html";
    else el.setAttribute("type", "button");
  });


})();
