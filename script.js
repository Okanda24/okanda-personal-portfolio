const menuToggle = document.querySelector("#menuToggle");
const navLinks = document.querySelector("#navLinks");
const navItems = document.querySelectorAll(".nav-link");
const progress = document.querySelector("#scrollProgress");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

navItems.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

window.addEventListener("scroll", () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progress.style.width = `${percent}%`;
}, { passive: true });

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

document.querySelector("#year").textContent = new Date().getFullYear();

document.querySelector("#contactForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.querySelector("#name").value.trim();
  const email = document.querySelector("#email").value.trim();
  const message = document.querySelector("#message").value.trim();
  const recipient = "okandanirosh2024@gmail.com"; // Replace with your real email address.
  const subject = encodeURIComponent(`Portfolio message from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
});


// Dark / light theme control. The choice is saved in this browser.
const themeToggle = document.querySelector("#themeToggle");
const themeIcon = themeToggle.querySelector("i");

function setTheme(theme) {
  const isLight = theme === "light";
  document.documentElement.setAttribute("data-theme", isLight ? "light" : "dark");
  themeIcon.className = isLight ? "fa-solid fa-moon" : "fa-solid fa-sun";
  themeToggle.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
  themeToggle.setAttribute("title", isLight ? "Switch to dark theme" : "Switch to light theme");
  themeToggle.setAttribute("aria-pressed", String(isLight));
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem("okanda-portfolio-theme");
} catch (error) {
  // If browser storage is unavailable, the site still works with dark mode.
}
setTheme(savedTheme === "light" ? "light" : "dark");

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
  setTheme(nextTheme);
  try {
    localStorage.setItem("okanda-portfolio-theme", nextTheme);
  } catch (error) {
    // Theme changes still work for the current page session.
  }
});


// Photo gallery filters and accessible lightbox viewer
const galleryItems = [...document.querySelectorAll(".gallery-item")];
const galleryFilters = document.querySelectorAll(".gallery-filter");
const lightbox = document.querySelector("#galleryLightbox");
const lightboxImage = document.querySelector("#lightboxImage");
const lightboxCaption = document.querySelector("#lightboxCaption");
const lightboxClose = document.querySelector("#lightboxClose");
const lightboxPrev = document.querySelector("#lightboxPrev");
const lightboxNext = document.querySelector("#lightboxNext");
let currentGalleryIndex = 0;
let visibleGalleryItems = [...galleryItems];

galleryFilters.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    galleryFilters.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    galleryItems.forEach((item, index) => {
      const shouldShow = filter === "all" || item.dataset.category === filter;
      item.classList.remove("filter-in", "filter-out");
      if (!shouldShow && !item.hidden) {
        item.classList.add("filter-out");
        window.setTimeout(() => { item.hidden = true; item.classList.remove("filter-out"); }, 220);
      } else if (shouldShow) {
        item.hidden = false;
        item.classList.add("filter-in");
        item.style.animationDelay = `${Math.min(index * 55, 330)}ms`;
      }
    });
    visibleGalleryItems = galleryItems.filter((item) => filter === "all" || item.dataset.category === filter);
  });
});

function showGalleryImage(index) {
  if (!visibleGalleryItems.length) return;
  currentGalleryIndex = (index + visibleGalleryItems.length) % visibleGalleryItems.length;
  const item = visibleGalleryItems[currentGalleryIndex];
  const image = item.querySelector("img");
  lightboxImage.classList.remove("image-change");
  void lightboxImage.offsetWidth;
  lightboxImage.src = item.dataset.full || image.src;
  lightboxImage.alt = image.alt;
  lightboxCaption.textContent = item.querySelector(".gallery-overlay strong")?.textContent || image.alt;
}

function openGallery(item) {
  visibleGalleryItems = galleryItems.filter((entry) => !entry.hidden);
  showGalleryImage(visibleGalleryItems.indexOf(item));
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");
  lightboxClose.focus();
}

function closeGallery() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lightbox-open");
}

// Subtle 3D pointer movement on desktop; disabled on touch and reduced-motion devices.
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
if (finePointer.matches && !motionPreference.matches) {
  galleryItems.forEach((item) => {
    item.addEventListener("pointermove", (event) => {
      if (item.hidden) return;
      const rect = item.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 5;
      const rotateX = (0.5 - y) * 5;
      item.style.transform = `translateY(-3px) scale(1.015) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    item.addEventListener("pointerleave", () => {
      item.style.transform = "";
    });
  });
}

// Ensure gallery photos enter smoothly when they scroll into view.
if ("IntersectionObserver" in window) {
  const galleryRevealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  galleryItems.forEach((item) => galleryRevealObserver.observe(item));
} else {
  galleryItems.forEach((item) => item.classList.add("visible"));
}

galleryItems.forEach((item) => item.addEventListener("click", () => openGallery(item)));
lightboxClose.addEventListener("click", closeGallery);
lightboxPrev.addEventListener("click", () => showGalleryImage(currentGalleryIndex - 1));
lightboxNext.addEventListener("click", () => showGalleryImage(currentGalleryIndex + 1));

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeGallery();
});
document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("open")) return;
  if (event.key === "Escape") closeGallery();
  if (event.key === "ArrowLeft") showGalleryImage(currentGalleryIndex - 1);
  if (event.key === "ArrowRight") showGalleryImage(currentGalleryIndex + 1);
});
