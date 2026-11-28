"use strict";

const cards = Array.from(document.querySelectorAll(".game-card"));
const filterButtons = Array.from(document.querySelectorAll(".filter-chip"));
const searchInput = document.querySelector("#game-search");
const resultsCount = document.querySelector("#results-count b");
const emptyState = document.querySelector("#empty-state");
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

let activeCategory = "All";

function updateGames() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  let visibleCount = 0;

  cards.forEach((card) => {
    const matchesCategory = activeCategory === "All" || card.dataset.category === activeCategory;
    const matchesSearch = card.dataset.title.toLocaleLowerCase().includes(query);
    const isVisible = matchesCategory && matchesSearch;

    card.hidden = !isVisible;
    if (isVisible) visibleCount += 1;
  });

  resultsCount.textContent = String(visibleCount);
  emptyState.hidden = visibleCount !== 0;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.filter;
    filterButtons.forEach((filter) => {
      const isActive = filter === button;
      filter.classList.toggle("active", isActive);
      filter.setAttribute("aria-pressed", String(isActive));
    });
    updateGames();
  });
});

searchInput.addEventListener("input", updateGames);

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open menu" : "Close menu");
  mainNav.classList.toggle("open", !isExpanded);
});

mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }
});

document.querySelector("#year").textContent = String(new Date().getFullYear());
filterButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.classList.contains("active"))));

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (!prefersReducedMotion.matches && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  document.querySelectorAll(".section-heading, .game-tools, .results-line, .game-card, .about-strip, .site-footer")
    .forEach((element, index) => {
      element.classList.add("reveal");
      if (element.classList.contains("game-card")) {
        const cardIndex = cards.indexOf(element);
        element.style.setProperty("--reveal-delay", `${(cardIndex % 4) * 55}ms`);
      } else {
        element.style.setProperty("--reveal-delay", `${Math.min(index * 35, 140)}ms`);
      }
      revealObserver.observe(element);
    });
}

if (!prefersReducedMotion.matches) {
  const hero = document.querySelector(".hero");
  const heroArt = document.querySelector(".hero-art");
  const heroGrid = document.querySelector(".hero-grid");
  const heroOrbOne = document.querySelector(".hero-orb-one");
  const heroOrbTwo = document.querySelector(".hero-orb-two");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  let pointerX = 0;
  let pointerY = 0;
  let framePending = false;

  function updateParallax() {
    const heroProgress = Math.min(Math.max(-hero.getBoundingClientRect().top, 0), hero.offsetHeight);
    const scrollOffset = heroProgress * 0.045;

    heroArt.style.setProperty("--art-x", `${pointerX * 0.7}px`);
    heroArt.style.setProperty("--art-y", `${pointerY * 0.45 + scrollOffset}px`);
    heroGrid.style.setProperty("--pointer-x", `${pointerX * 0.35}px`);
    heroGrid.style.setProperty("--scroll-y", `${scrollOffset * 0.55}px`);
    heroOrbOne.style.setProperty("--orb-x", `${pointerX * -0.5}px`);
    heroOrbOne.style.setProperty("--orb-y", `${pointerY * -0.45 + scrollOffset * 0.3}px`);
    heroOrbTwo.style.setProperty("--orb-x", `${pointerX * 0.3}px`);
    heroOrbTwo.style.setProperty("--orb-y", `${pointerY * 0.35 + scrollOffset * 0.7}px`);
    framePending = false;
  }

  function scheduleParallax() {
    if (!framePending) {
      framePending = true;
      window.requestAnimationFrame(updateParallax);
    }
  }

  window.addEventListener("scroll", scheduleParallax, { passive: true });
  window.addEventListener("resize", scheduleParallax, { passive: true });
  if (finePointer.matches) {
    window.addEventListener("pointermove", (event) => {
      pointerX = (event.clientX / window.innerWidth - 0.5) * 24;
      pointerY = (event.clientY / window.innerHeight - 0.5) * 18;
      scheduleParallax();
    }, { passive: true });

    cards.forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        card.style.setProperty("--tilt-x", `${y * -5}deg`);
        card.style.setProperty("--tilt-y", `${x * 5}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      });
    });
  }

  scheduleParallax();
}
