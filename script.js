
const garden = document.getElementById("garden");
const startButton = document.getElementById("startButton");

const starsContainer = document.getElementById("stars");
const mainFlowersContainer = document.getElementById("mainFlowers");
const wildflowersContainer = document.getElementById("wildflowers");
const firefliesContainer = document.getElementById("fireflies");
const petalsContainer = document.getElementById("floatingPetals");
const grassBack = document.getElementById("grassBack");
const grassFront = document.getElementById("grassFront");

const achievement = document.getElementById("achievement");
const encouragement = document.getElementById("encouragement");
const closing = document.getElementById("closing");

let started = false;

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

/* FLOWER CONFIGURATION */

const flowerData = [
  { type: "daisy", left: 12, bottom: 13, width: 88, height: 215, delay: 0.5, color: "#f1e6d2", inner: "#e6cda5", center: "#b98b52" },
  { type: "rose", left: 27, bottom: 11, width: 108, height: 255, delay: 1.7, color: "#d99f9c", inner: "#bd777b", center: "#9d5d61" },
  { type: "tulip", left: 43, bottom: 12, width: 93, height: 230, delay: 2.8, color: "#e8c5ad", inner: "#d59a8d", center: "#bd806f" },
  { type: "daisy", left: 58, bottom: 11, width: 100, height: 240, delay: 3.9, color: "#e9d8b9", inner: "#d5b889", center: "#a98048" },
  { type: "rose", left: 74, bottom: 12, width: 105, height: 250, delay: 5.0, color: "#dba7a1", inner: "#c68180", center: "#a96568" },
  { type: "tulip", left: 89, bottom: 10, width: 84, height: 205, delay: 6.1, color: "#e8d0b4", inner: "#d5a58f", center: "#b77c69" },
  { type: "daisy", left: 4, bottom: 8, width: 72, height: 170, delay: 6.8, color: "#eadfc9", inner: "#d8c49c", center: "#b38b54" }
];

/* FLOWER SVG GENERATORS */

function createDaisyPetals() {
  let petals = "";

  for (let i = 0; i < 12; i++) {
    petals += `
      <g transform="rotate(${i * 30} 60 60)">
        <ellipse cx="60" cy="34" rx="7.2" ry="24"
          class="flower-petal"/>
        <path d="M60 15 Q62 29 60 48" class="petal-vein"/>
      </g>
    `;
  }

  return `
    <svg class="flower-svg" viewBox="0 0 120 120" aria-hidden="true">
      ${petals}
      <circle cx="60" cy="60" r="13" class="flower-center"/>
      <circle cx="60" cy="60" r="7" class="flower-inner"/>
      <circle cx="56" cy="56" r="2" fill="rgba(255,255,255,.35)"/>
    </svg>
  `;
}

function createRosePetals() {
  let petals = "";

  for (let layer = 0; layer < 3; layer++) {
    const count = layer === 0 ? 8 : layer === 1 ? 7 : 6;
    const radius = layer === 0 ? 27 : layer === 1 ? 19 : 11;
    const width = layer === 0 ? 15 : layer === 1 ? 13 : 11;
    const height = layer === 0 ? 25 : layer === 1 ? 20 : 15;

    for (let i = 0; i < count; i++) {
      const angle = (360 / count) * i + layer * 15;

      petals += `
        <g transform="rotate(${angle} 60 60)">
          <ellipse cx="60" cy="${60 - radius}"
            rx="${width / 2}" ry="${height / 2}"
            class="flower-petal"
            style="fill:${layer === 0 ? "var(--petal-color)" : "var(--inner-color)"}"/>
        </g>
      `;
    }
  }

  return `
    <svg class="flower-svg" viewBox="0 0 120 120" aria-hidden="true">
      ${petals}
      <circle cx="60" cy="60" r="9" fill="var(--inner-color)"/>
      <circle cx="57" cy="57" r="3" fill="rgba(255,235,215,.35)"/>
    </svg>
  `;
}

function createTulipPetals() {
  return `
    <svg class="flower-svg" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M60 91 C42 82 27 65 29 43
        C30 27 42 18 51 19 C56 20 59 28 60 38
        C62 26 67 18 75 20 C91 24 96 43 90 61
        C85 76 73 86 60 91Z"
        class="flower-petal"/>
      <path d="M60 87 C49 73 46 52 51 27
        C57 32 59 42 60 52 C63 40 68 31 75 25
        C77 50 72 73 60 87Z"
        fill="var(--inner-color)" opacity=".8"/>
      <path d="M60 86 Q57 57 60 38" class="petal-vein"/>
      <path d="M60 88 Q72 62 83 43" class="petal-vein"/>
      <path d="M60 88 Q48 62 39 45" class="petal-vein"/>
    </svg>
  `;
}

function createFlowerSVG(flower) {
  if (flower.type === "rose") return createRosePetals();
  if (flower.type === "tulip") return createTulipPetals();
  return createDaisyPetals();
}

/* BUILD MAIN FLOWERS */

function createMainFlowers() {
  flowerData.forEach(flower => {
    const element = document.createElement("div");

    element.className = `flower flower-${flower.type}`;

    element.style.setProperty("--left", `${flower.left}%`);
    element.style.setProperty("--bottom", `${flower.bottom}%`);
    element.style.setProperty("--width", `${flower.width}px`);
    element.style.setProperty("--height", `${flower.height}px`);
    element.style.setProperty("--grow-delay", `${flower.delay}s`);
    element.style.setProperty("--petal-color", flower.color);
    element.style.setProperty("--inner-color", flower.inner);
    element.style.setProperty("--center-color", flower.center);

    element.innerHTML = `
      <div class="flower-stem"></div>
      <div class="flower-leaf left" style="--leaf-rotation:35deg"></div>
      <div class="flower-leaf right" style="--leaf-rotation:70deg"></div>
      <div class="flower-head">${createFlowerSVG(flower)}</div>
    `;

    mainFlowersContainer.appendChild(element);
  });
}

/* BACKGROUND WILDFLOWERS */

function createWildflowers() {
  const colors = [
    "#e8d9bd",
    "#d9aaa1",
    "#e8c8b1",
    "#d8c6a2",
    "#c7c9a2"
  ];

  for (let i = 0; i < 42; i++) {
    const flower = document.createElement("div");
    const color = colors[i % colors.length];

    flower.className = "wildflower";

    flower.style.setProperty("--left", `${Math.random() * 100}%`);
    flower.style.setProperty("--size", `${13 + Math.random() * 19}px`);
    flower.style.setProperty("--bottom", `${4 + Math.random() * 13}%`);
    flower.style.setProperty("--delay", `${5 + Math.random() * 9}s`);

    flower.innerHTML = `
      <svg viewBox="0 0 50 50" aria-hidden="true">
        <g fill="${color}" opacity=".9">
          <ellipse cx="25" cy="10" rx="5" ry="10"/>
          <ellipse cx="25" cy="10" rx="5" ry="10" transform="rotate(60 25 25)"/>
          <ellipse cx="25" cy="10" rx="5" ry="10" transform="rotate(120 25 25)"/>
          <ellipse cx="25" cy="10" rx="5" ry="10" transform="rotate(180 25 25)"/>
          <ellipse cx="25" cy="10" rx="5" ry="10" transform="rotate(240 25 25)"/>
          <ellipse cx="25" cy="10" rx="5" ry="10" transform="rotate(300 25 25)"/>
        </g>
        <circle cx="25" cy="25" r="5" fill="#d5b77f"/>
      </svg>
    `;

    wildflowersContainer.appendChild(flower);
  }
}

/* STARS */

function createStars() {
  for (let i = 0; i < 100; i++) {
    const star = document.createElement("span");

    star.className = "star";
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 66}%`;

    const size = 1 + Math.random() * 2;

    star.style.width = `${size}px`;
    star.style.height = `${size}px`;

    star.style.setProperty("--duration", `${2.5 + Math.random() * 4}s`);
    star.style.setProperty("--delay", `${Math.random() * 5}s`);

    starsContainer.appendChild(star);
  }
}

/* GRASS */

function createGrass(container, count, minHeight, maxHeight) {
  for (let i = 0; i < count; i++) {
    const blade = document.createElement("span");

    blade.className = "grass-blade";

    blade.style.left = `${Math.random() * 100}%`;
    blade.style.setProperty(
      "--height",
      `${minHeight + Math.random() * (maxHeight - minHeight)}px`
    );
    blade.style.setProperty("--angle", `${-18 + Math.random() * 36}deg`);
    blade.style.setProperty("--delay", `${2 + Math.random() * 6}s`);

    container.appendChild(blade);
  }
}

/* FIREFLIES */

function createFireflies() {
  for (let i = 0; i < 28; i++) {
    const firefly = document.createElement("span");

    firefly.className = "firefly";
    firefly.style.setProperty("--x", `${Math.random() * 100}%`);
    firefly.style.setProperty("--y", `${30 + Math.random() * 55}%`);
    firefly.style.setProperty("--duration", `${5 + Math.random() * 7}s`);
    firefly.style.setProperty("--delay", `${Math.random() * 9}s`);

    firefliesContainer.appendChild(firefly);
  }
}

/* FLOATING PETALS */

function createFloatingPetals() {
  for (let i = 0; i < 17; i++) {
    const petal = document.createElement("span");

    petal.className = "floating-petal";
    petal.style.setProperty("--x", `${Math.random() * 100}%`);
    petal.style.setProperty("--size", `${7 + Math.random() * 8}px`);
    petal.style.setProperty("--duration", `${13 + Math.random() * 12}s`);
    petal.style.setProperty("--delay", `${Math.random() * 15}s`);

    petalsContainer.appendChild(petal);
  }
}

/* MESSAGE HELPERS */

function showMessage(element) {
  element.classList.remove("hidden");
  element.classList.add("visible");
}

function hideMessage(element) {
  element.classList.remove("visible");
  element.classList.add("hidden");
}

/* THE SLOW EXPERIENCE */

function startExperience() {
  if (started) return;

  started = true;

  garden.classList.add("started", "is-growing");
  startButton.disabled = true;

  // Reduced-motion users still receive the full reading time.
  // The visual effects are simplified, not the experience itself.

  // 00:03 — Congratulate Rain.
  window.setTimeout(() => {
    showMessage(achievement);
  }, 3000);

  // 00:30 — Slowly transition away from the congratulations.
  window.setTimeout(() => {
    hideMessage(achievement);
  }, 30000);

  // 00:33 — Show the exam encouragement.
  window.setTimeout(() => {
    showMessage(encouragement);
  }, 33000);

  // 01:13 — Slowly transition into the final message.
  window.setTimeout(() => {
    hideMessage(encouragement);
  }, 73000);

  // 01:16 — Final message.
  window.setTimeout(() => {
    closing.classList.add("visible");
  }, 76000);
}

/* INITIALIZE */

function initializeGarden() {
  createStars();
  createMainFlowers();
  createWildflowers();

  createGrass(grassBack, 65, 25, 85);
  createGrass(grassFront, 85, 35, 115);

  createFireflies();
  createFloatingPetals();

  startButton.addEventListener("click", startExperience);
}

initializeGarden();
