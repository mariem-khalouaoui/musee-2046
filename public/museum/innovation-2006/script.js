const cards = [...document.querySelectorAll(".card")];
const track = document.querySelector("#track");
const currentNumber = document.querySelector("#cur");
const yearLabel = document.querySelector("#slideYear");
const titleLabel = document.querySelector("#slideTitle");
const summaryLabel = document.querySelector("#slideSummary");
const progressTrack = document.querySelector(".progress-track");
const progressFill = document.querySelector("#progressFill");
const stepsContainer = document.querySelector("#steps");
const previousButton = document.querySelector("#up");
const nextButton = document.querySelector("#dn");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let target = 0;
let position = 0;
let activeIndex = -1;
let frame = 0;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const scrollRange = () => Math.max(1, track.offsetHeight - window.innerHeight);

const stepButtons = cards.map((card, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "step";
  button.setAttribute("aria-label", `Afficher ${card.dataset.title} (${card.dataset.year})`);
  button.addEventListener("click", () => goTo(index));
  stepsContainer.append(button);
  return button;
});

function readScroll() {
  target = clamp((window.scrollY / scrollRange()) * (cards.length - 1), 0, cards.length - 1);
  requestRender();
}

function goTo(index) {
  const destination = clamp(index, 0, cards.length - 1);
  window.scrollTo({
    top: (destination / (cards.length - 1)) * scrollRange(),
    behavior: reducedMotion.matches ? "auto" : "smooth",
  });
}

function updateLabels(index) {
  if (index === activeIndex) return;
  activeIndex = index;
  const card = cards[index];

  currentNumber.textContent = String(index + 1).padStart(2, "0");
  yearLabel.textContent = `INNOVATION · ${card.dataset.year}`;
  titleLabel.textContent = card.dataset.title;
  summaryLabel.textContent = card.dataset.summary;
  progressTrack.setAttribute("aria-valuenow", String(index + 1));
  progressTrack.setAttribute("aria-valuetext", `Innovation ${index + 1} sur ${cards.length}`);
  previousButton.disabled = index === 0;
  nextButton.disabled = index === cards.length - 1;

  stepButtons.forEach((button, stepIndex) => {
    if (stepIndex === index) {
      button.setAttribute("aria-current", "step");
    } else {
      button.removeAttribute("aria-current");
    }
  });
}

function render() {
  const difference = target - position;
  position += difference * (reducedMotion.matches ? 1 : 0.1);
  const active = Math.round(position);
  const mobile = window.matchMedia("(max-width: 760px)").matches;
  const progress = (position + 1) / cards.length;

  cards.forEach((card, index) => {
    const distance = index - position;
    let opacity = 1;
    let dim = 0;

    if (distance < 0) {
      const offset = Math.max(distance, -1.2);
      card.style.transform = `translate3d(${offset * -4}%, ${offset * 92}%, ${offset * -70}px) rotateX(${offset * -12}deg) scale(${1 + offset * 0.05})`;
      opacity = Math.max(0, 1 + distance * 1.4);
    } else {
      card.style.transform = `translate3d(0, ${distance * 8}%, ${distance * -135}px) scale(${1 - distance * 0.045})`;
      opacity = Math.max(0, 1 - distance * 0.44);
      dim = Math.min(0.7, distance * 0.35);
    }

    card.style.opacity = String(opacity);
    card.style.zIndex = String(100 - Math.round(Math.abs(distance) * 10));
    card.style.setProperty("--dim", String(dim));
    card.style.visibility = opacity <= 0 ? "hidden" : "visible";
    card.setAttribute("aria-hidden", String(index !== active));
  });

  progressFill.style.transform = mobile ? `scaleX(${progress})` : `scaleY(${progress})`;
  updateLabels(active);

  if (Math.abs(difference) > 0.001) {
    frame = requestAnimationFrame(render);
  } else {
    position = target;
    frame = 0;
  }
}

function requestRender() {
  if (!frame) frame = requestAnimationFrame(render);
}

previousButton.addEventListener("click", () => goTo(Math.round(target) - 1));
nextButton.addEventListener("click", () => goTo(Math.round(target) + 1));
window.addEventListener("scroll", readScroll, { passive: true });
window.addEventListener("resize", readScroll);
window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" || event.key === "ArrowRight") {
    event.preventDefault();
    goTo(Math.round(target) + 1);
  } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
    event.preventDefault();
    goTo(Math.round(target) - 1);
  }
});

readScroll();
