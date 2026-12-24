const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-button");
const mainNav = document.querySelector(".main-nav");
const toast = document.querySelector(".toast");

function updateHeader() {
  header.classList.toggle("scrolled", window.scrollY > 30);
}

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
  mainNav.classList.remove("open");
  document.body.classList.remove("menu-open");
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  mainNav.classList.toggle("open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 },
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

document.querySelectorAll("[data-demo]").forEach((button) => {
  button.addEventListener("click", () => {
    const routes = {
      "Login": "login.html",
      "Sign Up": "signup.html",
      "Get Started": "signup.html",
      "AI Design": "ai.html",
      "View Profile": "profile.html",
      "Browse Designers": "desinger.html",
      "Browse All Designers": "desinger.html",
      "Browse Furniture": "shop.html",
      "Start Designing": "room-details.html",
      "Create Account": "signup.html"
    };
    const destination = routes[button.dataset.demo];
    if (destination) {
      const isAuthenticated = (() => {
        try { return !!JSON.parse(localStorage.getItem("myspace_current_user") || "null"); }
        catch (_) { return false; }
      })();
      const authAction = ["Login", "Sign Up", "Create Account", "Get Started"].includes(button.dataset.demo);
      // Homepage actions cannot open private app pages before sign-in.
      if (!isAuthenticated && !authAction) {
        window.location.href = "login.html";
        return;
      }
      if (button.dataset.demo === "View Profile" && button.dataset.providerId) {
        const provider = (window.MySpaceData?.providers || []).find(item => String(item.id) === String(button.dataset.providerId));
        if (provider) localStorage.setItem("myspace_selected_provider", JSON.stringify(provider));
        window.location.href = `profile.html?provider=${encodeURIComponent(button.dataset.providerId)}`;
        return;
      }
      window.location.href = destination;
    }
  });
});

document.querySelector(".newsletter").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = event.currentTarget.querySelector("input");
  const subscribers=window.MySpaceData.read('myspace_newsletter',[]);if(!subscribers.includes(input.value.trim().toLowerCase()))subscribers.push(input.value.trim().toLowerCase());window.MySpaceData.write('myspace_newsletter',subscribers);showToast('Your subscription preference has been saved.');
  input.value = "";
});

document.querySelector("#year").textContent = new Date().getFullYear();

const processVideo = document.querySelector(".process-media video");
const processPlay = document.querySelector(".process-play");
if (processVideo && processPlay) {
  processPlay.hidden = false;
  processPlay.addEventListener("click", () => {
    processVideo.play().catch(() => {
      processVideo.focus();
      processPlay.hidden = true;
    });
  });
  processVideo.addEventListener("play", () => {
    if (document.activeElement === processPlay) processVideo.focus();
    processPlay.hidden = true;
  });
}

const comparison = document.querySelector(".room-comparison");
if (comparison) {
  const buttons = comparison.querySelectorAll("[data-view]");
  const images = comparison.querySelectorAll("[data-image]");
  const rooms = [...comparison.querySelectorAll(".comparison-copy")];
  const dots = comparison.querySelectorAll("[data-room-index]");
  const status = comparison.querySelector("[data-comparison-status]");
  let room = 0;
  let view = "before";

  function updateComparison() {
    images.forEach((image) => { image.hidden = Number(image.dataset.room) !== room || image.dataset.image !== view; });
    rooms.forEach((panel, index) => { panel.hidden = index !== room; });
    buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.view === view)));
    dots.forEach((dot) => dot.setAttribute("aria-pressed", String(Number(dot.dataset.roomIndex) === room)));
    const title = rooms[room].querySelector("h3").textContent;
    status.textContent = `${title}, room ${room + 1} of ${rooms.length}, ${view} design.`;
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      view = button.dataset.view;
      updateComparison();
    });
  });
  comparison.querySelectorAll("[data-room-step]").forEach((arrow) => {
    arrow.addEventListener("click", () => {
      room = (room + Number(arrow.dataset.roomStep) + rooms.length) % rooms.length;
      updateComparison();
    });
  });
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      room = Number(dot.dataset.roomIndex);
      updateComparison();
    });
  });
}

const feedback = document.querySelector(".feedback");
if (feedback) {
  const viewport = feedback.querySelector(".feedback-window");
  const list = feedback.querySelector(".feedback-list");
  const cards = [...list.children];
  const copy = list.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  list.after(copy);

  const navigation = feedback.querySelector(".feedback-navigation");
  navigation.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      const center = viewport.getBoundingClientRect().left + viewport.clientWidth / 2;
      const cardCenter = (card) => {
        const rect = card.getBoundingClientRect();
        return rect.left + rect.width / 2;
      };
      const visibleCards = copy.getClientRects().length ? [...cards, ...copy.children] : cards;
      let nearest = 0;
      let distance = Infinity;
      visibleCards.forEach((card, index) => {
        const offset = Math.abs(cardCenter(card) - center);
        if (offset < distance) {
          distance = offset;
          nearest = index;
        }
      });
      const next = (nearest + Number(button.dataset.step) + cards.length) % cards.length;
      const offset = center - cardCenter(cards[next]);
      const animation = list.parentElement.getAnimations().find((item) => item.animationName === "feedback-right");
      if (animation) {
        const distance = copy.getBoundingClientRect().left - list.getBoundingClientRect().left;
        const duration = animation.effect.getComputedTiming().duration;
        const time = animation.currentTime + (offset / distance) * duration;
        animation.currentTime = ((time % duration) + duration) % duration;
      } else {
        viewport.scrollLeft -= offset;
      }
    });
  });
  feedback.classList.add("is-animated");
  navigation.hidden = false;
}

/* Keep both lighting tracks at the scroll-selected moment. */
(() => {
  const runway = document.querySelector(".hero-runway");
  if (!runway) return;

  const hero = runway.querySelector(".hero");
  const night = runway.querySelector(".hero-video-night");
  const day = runway.querySelector(".hero-video-day");
  const content = runway.querySelector(".hero-content");
  const toggle = runway.querySelector(".hero-light-toggle");
  const label = toggle.querySelector(".hero-light-label");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let scheduled = false;
  let daylightRequested = false;

  function seek(video, time) {
    if (video.readyState < 1 || video.seeking || !Number.isFinite(video.duration)) return;
    const target = Math.min(time, Math.max(0, video.duration - 1 / 24));
    if (Math.abs(video.currentTime - target) > 1 / 48) video.currentTime = target;
  }

  function update() {
    scheduled = false;
    const distance = runway.offsetHeight - hero.offsetHeight;
    const progress = !motion.matches && distance > 0
      ? Math.min(1, Math.max(0, -runway.getBoundingClientRect().top / distance))
      : 0;
    const time = Number.isFinite(night.duration) ? progress * night.duration : 0;
    seek(night, time);
    seek(day, time);

    toggle.disabled = day.readyState < 2;
    if (!daylightRequested || (day.readyState >= 2 && !day.seeking)) {
      hero.classList.toggle("is-daylight", daylightRequested);
      toggle.setAttribute("aria-pressed", String(daylightRequested));
      label.textContent = daylightRequested ? "Day" : "Night";
    }

    const fade = Math.min(1, Math.max(0, (progress - 0.12) / 0.2));
    content.style.opacity = String(1 - fade);
    content.style.transform = `translateY(${-fade * 36}px)`;
    content.inert = fade >= 1;
  }

  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }

  toggle.addEventListener("click", () => {
    daylightRequested = !daylightRequested;
    update();
  });
  for (const video of [night, day]) {
    for (const event of ["loadedmetadata", "loadeddata", "seeked", "error"]) {
      video.addEventListener(event, scheduleUpdate);
    }
  }
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  motion.addEventListener("change", scheduleUpdate);
  scheduleUpdate();
})();
