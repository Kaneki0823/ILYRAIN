
/* =====================================================
   A BOUQUET FOR RAIN
   THE GRAND EDITION
   Main animation and interaction engine
===================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  // ===================================================
  // 01. UTILITIES
  // ===================================================

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];

  const wait = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

  const random = (min, max) =>
    Math.random() * (max - min) + min;

  const clamp = (value, min, max) =>
    Math.max(min, Math.min(max, value));

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const scenes = $$(".scene");

  let currentScene = 1;
  let transitioning = false;

  const chapterNumber = $("#chapter-number");
  const progressFill = $("#progress-fill");

  // ===================================================
  // 02. SCENE NAVIGATION
  // ===================================================

  async function showScene(number) {

    if (transitioning) return;
    if (number < 1 || number > 5) return;
    if (number === currentScene) return;

    transitioning = true;

    const oldScene = $(`#scene-${currentScene}`);
    const newScene = $(`#scene-${number}`);

    oldScene.classList.add("leaving");

    await wait(550);

    oldScene.classList.remove("active", "leaving");

    currentScene = number;

    newScene.classList.add("active");

    chapterNumber.textContent =
      String(number).padStart(2, "0");

    progressFill.style.width =
      `${number * 20}%`;

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });

    await wait(250);

    transitioning = false;

    if (number === 2) startGarden();
    if (number === 3) startCelebration();
    if (number === 5) prepareFinalBouquet();
  }

  // ===================================================
  // 03. BACKGROUND PARTICLES
  // ===================================================

  const petalLayer = $("#petal-layer");
  const butterflyLayer = $("#butterfly-layer");

  let petalTimer = null;
  let butterflyTimer = null;

  function createPetal() {

    if (document.hidden) return;

    const petal = document.createElement("div");

    petal.className = "petal";

    const size = random(7, 15);
    const duration = random(9, 16);

    petal.style.left = `${random(0, 100)}%`;

    petal.style.width = `${size}px`;
    petal.style.height = `${size * 1.4}px`;

    petal.style.animationDuration = `${duration}s`;

    petal.style.setProperty(
      "--drift",
      `${random(-130, 130)}px`
    );

    petalLayer.appendChild(petal);

    setTimeout(() => petal.remove(), duration * 1000 + 1000);
  }

  function startPetals(intensity = 1) {

    if (petalTimer) {
      clearInterval(petalTimer);
    }

    const delay = intensity > 1 ? 600 : 1800;

    petalTimer = setInterval(() => {

      if (document.hidden) return;

      createPetal();

      if (intensity > 1) {
        createPetal();

        if (Math.random() > .5) {
          createPetal();
        }
      }

    }, delay);
  }

  function createButterfly() {

    if (document.hidden) return;

    const butterfly = document.createElement("div");

    butterfly.className = "butterfly";
    butterfly.textContent = "🦋";

    butterfly.style.left = `${random(10, 85)}%`;
    butterfly.style.top = `${random(60, 90)}%`;

    butterfly.style.animationDuration =
      `${random(10, 15)}s`;

    butterflyLayer.appendChild(butterfly);

    setTimeout(() => butterfly.remove(), 16000);
  }

  function startButterflies() {

    if (butterflyTimer) {
      clearInterval(butterflyTimer);
    }

    butterflyTimer = setInterval(() => {
      createButterfly();
    }, 5000);
  }

  // ===================================================
  // 04. ORIGINAL PIANO-STYLE MUSIC
  // ===================================================

  let audioContext = null;
  let masterGain = null;
  let musicPlaying = false;
  let musicTimer = null;
  let noteIndex = 0;

  const musicToggle = $("#music-toggle");

  const chords = [
    [261.63, 329.63, 392.00],
    [293.66, 349.23, 440.00],
    [220.00, 261.63, 329.63],
    [246.94, 293.66, 392.00],
    [261.63, 329.63, 440.00],
    [196.00, 246.94, 329.63],
    [220.00, 293.66, 349.23],
    [261.63, 329.63, 392.00]
  ];

  const melody = [
    523.25, 493.88, 440.00, 392.00,
    440.00, 392.00, 349.23, 392.00,
    523.25, 587.33, 523.25, 440.00,
    493.88, 440.00, 392.00, 329.63
  ];

  function playNote(frequency, duration = 1.7, volume = .04) {

    if (!audioContext || !masterGain) return;

    const oscillator = audioContext.createOscillator();
    const overtone = audioContext.createOscillator();

    const gain = audioContext.createGain();
    const overtoneGain = audioContext.createGain();

    const now = audioContext.currentTime;

    oscillator.type = "triangle";
    oscillator.frequency.value = frequency;

    overtone.type = "sine";
    overtone.frequency.value = frequency * 2;

    gain.gain.setValueAtTime(0, now);

    gain.gain.linearRampToValueAtTime(
      volume,
      now + .025
    );

    gain.gain.exponentialRampToValueAtTime(
      .001,
      now + duration
    );

    overtoneGain.gain.setValueAtTime(0, now);

    overtoneGain.gain.linearRampToValueAtTime(
      volume * .12,
      now + .03
    );

    overtoneGain.gain.exponentialRampToValueAtTime(
      .001,
      now + duration * .6
    );

    oscillator.connect(gain);
    gain.connect(masterGain);

    overtone.connect(overtoneGain);
    overtoneGain.connect(masterGain);

    oscillator.start(now);
    overtone.start(now);

    oscillator.stop(now + duration + .1);
    overtone.stop(now + duration + .1);
  }

  function musicStep() {

    if (!musicPlaying || !audioContext) return;

    const chord = chords[noteIndex % chords.length];

    chord.forEach((frequency, index) => {

      playNote(
        frequency,
        2.6,
        index === 0 ? .042 : .027
      );

    });

    const melodyNote =
      melody[noteIndex % melody.length];

    playNote(melodyNote, 2, .034);

    noteIndex++;

    musicTimer = setTimeout(musicStep, 1450);
  }

  async function startMusic() {

    try {

      const AudioContextClass =
        window.AudioContext ||
        window.webkitAudioContext;

      if (!AudioContextClass) return;

      if (!audioContext) {

        audioContext = new AudioContextClass();

        masterGain = audioContext.createGain();

        masterGain.gain.value = .4;

        masterGain.connect(audioContext.destination);
      }

      await audioContext.resume();

      if (musicPlaying) return;

      musicPlaying = true;

      musicToggle.classList.add("playing");
      musicToggle.innerHTML = "♫ <span>Music on</span>";

      musicStep();

    } catch (error) {

      console.warn("Music could not start:", error);

    }
  }

  function stopMusic() {

    musicPlaying = false;

    clearTimeout(musicTimer);

    musicToggle.classList.remove("playing");
    musicToggle.innerHTML = "♫ <span>Music off</span>";
  }

  musicToggle.addEventListener("click", async () => {

    if (musicPlaying) {
      stopMusic();
    } else {
      await startMusic();
    }

  });

  // ===================================================
  // 05. FLORAL DESIGN SYSTEM
  // ===================================================

  const flowerPalettes = [

    {
      main: "#d98e9b",
      light: "#f8d5d3",
      deep: "#a95f73",
      center: "#d9a866"
    },

    {
      main: "#e7b5ad",
      light: "#ffe2d7",
      deep: "#bd7d7b",
      center: "#d6a56b"
    },

    {
      main: "#c88899",
      light: "#f1c8d0",
      deep: "#925d75",
      center: "#d6aa76"
    },

    {
      main: "#d8a88e",
      light: "#f7dcc4",
      deep: "#a97762",
      center: "#d3a65f"
    },

    {
      main: "#d69ba4",
      light: "#f5d0d1",
      deep: "#a96577",
      center: "#e0b46f"
    }
  ];

  // ===================================================
  // 06. CREATE INDIVIDUAL FLOWERS
  // ===================================================

  function createFlowerHead(index, garden = false) {

    const palette =
      flowerPalettes[index % flowerPalettes.length];

    const head = document.createElement("div");

    head.className = garden
      ? "garden-flower-head"
      : "plant-head";

    const petalCount = index === 3 ? 10 : 12;

    // Outer petals
    for (let i = 0; i < petalCount; i++) {

      const petal = document.createElement("div");

      petal.className = "flower-petal";

      const angle = (360 / petalCount) * i;

      petal.style.setProperty(
        "--angle",
        `${angle}deg`
      );

      petal.style.setProperty(
        "--main",
        palette.main
      );

      petal.style.setProperty(
        "--light",
        palette.light
      );

      petal.style.setProperty(
        "--deep",
        palette.deep
      );

      petal.style.setProperty(
        "--duration",
        `${random(2, 3.1)}s`
      );

      head.appendChild(petal);
    }

    // Inner petals
    for (let i = 0; i < 7; i++) {

      const petal = document.createElement("div");

      petal.className =
        "flower-petal inner-petal";

      petal.style.width = "27%";
      petal.style.height = "43%";

      petal.style.setProperty(
        "--angle",
        `${(360 / 7) * i + 14}deg`
      );

      petal.style.setProperty(
        "--main",
        palette.light
      );

      petal.style.setProperty(
        "--light",
        "#fff0e7"
      );

      petal.style.setProperty(
        "--deep",
        palette.main
      );

      petal.style.setProperty(
        "--duration",
        `${random(2.3, 3.3)}s`
      );

      head.appendChild(petal);
    }

    const calyx = document.createElement("div");
    calyx.className = "flower-calyx";

    const heart = document.createElement("div");
    heart.className = "flower-heart";

    head.append(calyx, heart);

    return head;
  }

  // ===================================================
  // 07. CREATE THE OPENING BOUQUET PLANTS
  // ===================================================

  const openingFlowers = $("#opening-flowers");
  const bouquetStage = $("#bouquet-stage");

  const openingPlantData = [

    {
      x: "15%",
      base: 4,
      height: 165,
      size: 80,
      head: 76,
      depth: 2,
      leaf1: 43,
      leaf2: 67,
      sway: 1.2
    },

    {
      x: "32%",
      base: 0,
      height: 218,
      size: 90,
      head: 88,
      depth: 4,
      leaf1: 45,
      leaf2: 69,
      sway: 2
    },

    {
      x: "50%",
      base: 5,
      height: 258,
      size: 95,
      head: 98,
      depth: 5,
      leaf1: 47,
      leaf2: 75,
      sway: 1.7
    },

    {
      x: "68%",
      base: 2,
      height: 215,
      size: 90,
      head: 87,
      depth: 4,
      leaf1: 43,
      leaf2: 71,
      sway: 2.5
    },

    {
      x: "85%",
      base: 4,
      height: 170,
      size: 80,
      head: 74,
      depth: 2,
      leaf1: 40,
      leaf2: 65,
      sway: 1.4
    },

    {
      x: "5%",
      base: 15,
      height: 128,
      size: 66,
      head: 59,
      depth: 1,
      leaf1: 35,
      leaf2: 57,
      sway: 2.4
    },

    {
      x: "95%",
      base: 15,
      height: 135,
      size: 68,
      head: 62,
      depth: 1,
      leaf1: 35,
      leaf2: 59,
      sway: 1.8
    }

  ];

  function createOpeningPlant(data, index) {

    const plant = document.createElement("div");

    plant.className = "flower-plant";

    plant.style.setProperty("--x", data.x);
    plant.style.setProperty("--base", `${data.base}px`);
    plant.style.setProperty("--height", `${data.height}px`);
    plant.style.setProperty("--size", `${data.size}px`);
    plant.style.setProperty("--depth", data.depth);

    plant.style.setProperty(
      "--head-size",
      `${data.head}px`
    );

    plant.style.setProperty(
      "--sway-delay",
      `${index * .35}s`
    );

    plant.style.setProperty(
      "--sway-duration",
      `${data.sway}s`
    );

    const stem = document.createElement("div");
    stem.className = "plant-stem";

    const branch = document.createElement("div");
    branch.className = "stem-branch";

    branch.style.setProperty(
      "--branch-angle",
      index % 2 === 0 ? "-30deg" : "30deg"
    );

    const leaf1 = document.createElement("div");
    leaf1.className = "plant-leaf";

    leaf1.style.setProperty(
      "--leaf-y",
      `${data.leaf1}%`
    );

    leaf1.style.setProperty(
      "--leaf-angle",
      index % 2 === 0 ? "-32deg" : "32deg"
    );

    const leaf2 = document.createElement("div");
    leaf2.className = "plant-leaf";

    leaf2.style.setProperty(
      "--leaf-y",
      `${data.leaf2}%`
    );

    leaf2.style.setProperty(
      "--leaf-angle",
      index % 2 === 0 ? "35deg" : "-35deg"
    );

    const head = createFlowerHead(index);

    plant.append(
      stem,
      branch,
      leaf1,
      leaf2,
      head
    );

    return {
      plant,
      stem,
      branch,
      leaf1,
      leaf2,
      head
    };
  }

  const openingPlants = openingPlantData.map(
    createOpeningPlant
  );

  openingPlants.forEach(item => {
    openingFlowers.appendChild(item.plant);
  });

  // ===================================================
  // 08. SPARKLE CREATION
  // ===================================================

  const sparkleContainer = $("#bouquet-sparkles");

  function createBouquetSparkles() {

    sparkleContainer.innerHTML = "";

    for (let i = 0; i < 35; i++) {

      const sparkle = document.createElement("div");

      sparkle.className = "sparkle";

      sparkle.style.left = `${random(8, 92)}%`;
      sparkle.style.top = `${random(8, 85)}%`;

      sparkle.style.setProperty(
        "--sparkle-size",
        `${random(2, 5)}px`
      );

      sparkle.style.setProperty(
        "--sparkle-duration",
        `${random(2.5, 5.5)}s`
      );

      sparkle.style.setProperty(
        "--sparkle-delay",
        `${random(0, 5)}s`
      );

      sparkleContainer.appendChild(sparkle);
    }
  }

  createBouquetSparkles();

  // ===================================================
  // 09. THE GRAND BOUQUET ANIMATION
  // ===================================================

  const beginButton = $("#begin-button");
  const replayButton = $("#replay-bloom");
  const continueButton = $("#continue-opening");
  const openingCaption = $("#opening-caption");

  let bouquetAnimating = false;
  let bouquetCompleted = false;
  let bouquetRun = 0;

  async function runBouquetAnimation() {

    if (bouquetAnimating) return;

    bouquetAnimating = true;
    bouquetCompleted = false;

    const thisRun = ++bouquetRun;

    bouquetStage.classList.remove(
      "opening",
      "stems-grown",
      "fully-bloomed"
    );

    // Reset all plants
    openingPlants.forEach(item => {

      item.head.classList.remove(
        "bud-ready",
        "bloomed"
      );

      item.head.style.transitionDelay = "0s";

    });

    beginButton.disabled = true;
    replayButton.hidden = true;
    continueButton.hidden = true;

    openingCaption.textContent =
      "Take your time. Something beautiful is growing...";

    // Start music from the user's button interaction.
    await startMusic();

    // STAGE 1: THE RIBBON STARTS MOVING
    // The bouquet remains closed while the ribbon loosens.

    await wait(900);

    if (thisRun !== bouquetRun) return;

    bouquetStage.classList.add("opening");

    // STAGE 2: THE PAPER BEGINS TO UNFOLD
    // The upper folds move apart and reveal the inner wrapping.

    await wait(2400);

    if (thisRun !== bouquetRun) return;

    // STAGE 3: THE STEMS BEGIN TO EMERGE

    bouquetStage.classList.add("stems-grown");

    // Start petals in the background
    startPetals(1);

    // STAGE 4: BUDS RISE ABOVE THE WRAPPING

    await wait(3000);

    if (thisRun !== bouquetRun) return;

    openingPlants.forEach((item, index) => {

      setTimeout(() => {

        if (thisRun !== bouquetRun) return;

        item.head.classList.add("bud-ready");

      }, index * 380);

    });

    // STAGE 5: FIRST OUTER PETALS OPEN
    // Each flower gets its own timing.

    await wait(2200);

    if (thisRun !== bouquetRun) return;

    openingPlants.forEach((item, index) => {

      setTimeout(() => {

        if (thisRun !== bouquetRun) return;

        item.head.classList.add("bloomed");

      }, index * 1450);

    });

    // STAGE 6: LET THE FLOWERS FINISH BLOOMING

    await wait(8500);

    if (thisRun !== bouquetRun) return;

    // STAGE 7: THE ENTIRE ARRANGEMENT COMES TO LIFE

    bouquetStage.classList.add("fully-bloomed");

    startPetals(2);
    createButterfly();

    openingCaption.textContent =
      "Every flower, carefully grown just for you.";

    // FINAL HOLD
    await wait(2200);

    if (thisRun !== bouquetRun) return;

    bouquetAnimating = false;
    bouquetCompleted = true;

    beginButton.hidden = true;
    replayButton.hidden = false;
    continueButton.hidden = false;

  }

  beginButton.addEventListener("click", runBouquetAnimation);

  replayButton.addEventListener("click", runBouquetAnimation);

  continueButton.addEventListener("click", () => {

    if (!bouquetCompleted) return;

    showScene(2);

  });

  // ===================================================
  // 10. GARDEN GENERATOR
  // ===================================================

  const gardenFlowers = $("#garden-flowers");

  const gardenData = [

    {
      x: "12%",
      height: 205,
      delay: 0
    },

    {
      x: "30%",
      height: 235,
      delay: 350
    },

    {
      x: "50%",
      height: 255,
      delay: 700
    },

    {
      x: "70%",
      height: 225,
      delay: 1050
    },

    {
      x: "88%",
      height: 195,
      delay: 1400
    }

  ];

  const flowerMessages = [

    {
      title: "A flower of achievement",
      icon: "🌹",
      text:
        "Look at you, Rain. 130 out of 150! Every bit of effort you put into studying matters. I hope you give yourself the credit you deserve."
    },

    {
      title: "A flower of courage",
      icon: "🌷",
      text:
        "You might have difficult exams ahead, but remember how many challenges you've already faced. You're stronger and more capable than you sometimes realize."
    },

    {
      title: "A flower of patience",
      icon: "🌸",
      text:
        "You don't need to have everything figured out immediately. Take things one lesson, one topic, and one exam at a time. Progress is still progress."
    },

    {
      title: "A flower of kindness",
      icon: "🤍",
      text:
        "Please remember to be gentle with yourself. You're a student and a person who deserves rest too. You don't have to exhaust yourself to prove your worth."
    },

    {
      title: "A flower of hope",
      icon: "🌼",
      text:
        "I believe in the nurse you're working so hard to become. Keep learning, keep growing, and never forget how far you've already come."
    }

  ];

  const discoveredFlowers = new Set();

  let gardenStarted = false;

  function createGardenPlant(data, index) {

    const plant = document.createElement("div");

    plant.className = "garden-plant";

    plant.style.setProperty("--plant-x", data.x);
    plant.style.setProperty("--plant-height", `${data.height}px`);
    plant.style.setProperty("--plant-delay", `${data.delay}ms`);

    const stem = document.createElement("div");
    stem.className = "garden-stem";

    const leaf1 = document.createElement("div");
    leaf1.className = "garden-leaf";

    const leaf2 = document.createElement("div");
    leaf2.className = "garden-leaf right";

    const head = createFlowerHead(index, true);

    plant.append(stem, leaf1, leaf2, head);

    plant.addEventListener("click", () => {
      discoverFlower(index, plant);
    });

    return plant;
  }

  async function startGarden() {

    if (gardenStarted) return;

    gardenStarted = true;

    gardenFlowers.innerHTML = "";

    gardenData.forEach((data, index) => {

      const plant = createGardenPlant(data, index);

      gardenFlowers.appendChild(plant);

    });

    const lights = $("#garden-fireflies");

    for (let i = 0; i < 18; i++) {

      const light = document.createElement("div");

      light.className = "firefly";

      light.style.left = `${random(5, 95)}%`;
      light.style.top = `${random(8, 85)}%`;

      light.style.animationDelay = `${random(0, 5)}s`;
      light.style.animationDuration = `${random(3, 7)}s`;

      lights.appendChild(light);

    }

    startButterflies();
  }

  function discoverFlower(index, plant) {

    const data = flowerMessages[index];

    $("#message-flower").textContent = data.icon;
    $("#message-title").textContent = data.title;
    $("#message-text").textContent = data.text;

    $("#flower-message").classList.add("show");

    plant.classList.add("discovered");

    discoveredFlowers.add(index);

    $("#flower-count").textContent =
      discoveredFlowers.size;

    if (discoveredFlowers.size === 5) {

      $("#garden-next").disabled = false;

    }

    createPetal();
  }

  $("#close-message").addEventListener("click", () => {

    $("#flower-message").classList.remove("show");

  });

  $("#garden-next").addEventListener("click", () => {

    if (discoveredFlowers.size < 5) return;

    $("#flower-message").classList.remove("show");

    showScene(3);

  });

  // ===================================================
  // 11. ACHIEVEMENT ANIMATION
  // ===================================================

  let celebrationStarted = false;

  function animateNumber(element, target, duration) {

    const start = performance.now();

    function update(now) {

      const progress = clamp(
        (now - start) / duration,
        0,
        1
      );

      const eased =
        1 - Math.pow(1 - progress, 4);

      element.textContent =
        Math.round(target * eased);

      if (progress < 1) {

        requestAnimationFrame(update);

      } else {

        element.textContent = target;

      }

    }

    requestAnimationFrame(update);
  }

  async function startCelebration() {

    if (celebrationStarted) return;

    celebrationStarted = true;

    await wait(900);

    animateNumber($("#score-value"), 130, 2600);

    await wait(500);

    $("#score-bar").style.width =
      `${(130 / 150) * 100}%`;

    for (let i = 0; i < 20; i++) {

      setTimeout(createPetal, i * 180);

    }

  }

  $("#score-next").addEventListener("click", () => {

    showScene(4);

  });

  // ===================================================
  // 12. MOTIVATIONAL REMINDERS
  // ===================================================

  const reminderData = [

    {
      icon: "🌷",
      title: "Trust yourself",
      text:
        "You've studied, practiced, learned, and worked so hard to get here. When you sit down for your next exam, take a deep breath and trust what you've learned. You know more than you think."
    },

    {
      icon: "🌹",
      title: "Take your time",
      text:
        "One difficult question doesn't define your entire exam. Read carefully, think calmly, and don't let pressure make you forget what you know. You can do this at your own pace."
    },

    {
      icon: "🤍",
      title: "Don't forget to rest",
      text:
        "You deserve sleep, proper meals, and moments when you don't have to think about school. Resting isn't falling behind. Taking care of yourself is part of taking care of your future."
    },

    {
      icon: "🌸",
      title: "Keep growing",
      text:
        "You don't need to become the perfect student overnight. Every duty, every lesson, every mistake, and every little victory is helping you grow into the nurse you want to become."
    }

  ];

  const openedReminders = new Set();

  const reminderModal = $("#reminder-modal");

  $$(".reminder-card").forEach(card => {

    card.addEventListener("click", () => {

      const index = Number(card.dataset.reminder);
      const data = reminderData[index];

      $("#reminder-emoji").textContent = data.icon;
      $("#reminder-title").textContent = data.title;
      $("#reminder-description").textContent = data.text;

      reminderModal.classList.add("show");

      card.classList.add("opened");

      openedReminders.add(index);

      $("#reminder-count").textContent =
        openedReminders.size;

      if (openedReminders.size === 4) {

        $("#reminder-next").disabled = false;

      }

    });

  });

  $("#reminder-close").addEventListener("click", () => {

    reminderModal.classList.remove("show");

  });

  reminderModal.addEventListener("click", event => {

    if (event.target === reminderModal) {

      reminderModal.classList.remove("show");

    }

  });

  $("#reminder-next").addEventListener("click", () => {

    if (openedReminders.size < 4) return;

    reminderModal.classList.remove("show");

    showScene(5);

  });

  // ===================================================
  // 13. FINAL BOUQUET
  // ===================================================

  const finalBouquet = $("#final-bouquet");
  const finalFlowers = $("#final-flowers");

  let finalPrepared = false;
  let finalBloomed = false;

  const finalFlowerData = [

    { x: 20, y: 80, size: 48, rotation: -16, delay: 300 },
    { x: 34, y: 45, size: 56, rotation: -9, delay: 650 },
    { x: 50, y: 10, size: 68, rotation: 0, delay: 1000 },
    { x: 66, y: 45, size: 58, rotation: 10, delay: 1350 },
    { x: 80, y: 80, size: 48, rotation: 16, delay: 1700 },
    { x: 11, y: 130, size: 42, rotation: -22, delay: 2000 },
    { x: 89, y: 130, size: 45, rotation: 22, delay: 2300 },
    { x: 35, y: 120, size: 47, rotation: -6, delay: 2600 },
    { x: 65, y: 120, size: 47, rotation: 6, delay: 2900 },
    { x: 50, y: 92, size: 46, rotation: 0, delay: 3200 }

  ];

  function prepareFinalBouquet() {

    if (finalPrepared) return;

    finalPrepared = true;

    finalFlowers.innerHTML = "";

    finalFlowerData.forEach((data, index) => {

      const flower = document.createElement("div");

      flower.className = "final-flower";

      flower.textContent = [
        "🌹", "🌸", "🌷", "🌹", "🌸",
        "🌼", "🌷", "🌹", "🌸", "🌼"
      ][index];

      flower.style.setProperty("--x", `${data.x}%`);
      flower.style.setProperty("--y", `${data.y}px`);
      flower.style.setProperty("--size", `${data.size}px`);

      flower.style.setProperty(
        "--rotation",
        `${data.rotation}deg`
      );

      flower.style.setProperty(
        "--delay",
        `${data.delay}ms`
      );

      finalFlowers.appendChild(flower);

    });

  }

  $("#bloom-final").addEventListener("click", async () => {

    if (finalBloomed) return;

    finalBloomed = true;

    const button = $("#bloom-final");

    button.disabled = true;

    button.querySelector("span").textContent =
      "Letting everything bloom...";

    finalBouquet.classList.add("bloomed");

    startPetals(2);
    startButterflies();

    // Give every flower time to settle.
    await wait(5600);

    $("#final-message").classList.add("show");

    for (let i = 0; i < 35; i++) {

      setTimeout(createPetal, i * 140);

    }

    await wait(1800);

    $("#end-note").classList.add("show");

    button.querySelector("span").textContent =
      "A bouquet made just for you ♡";

    button.disabled = true;

  });

  // ===================================================
  // 14. VISIBILITY AND CLEANUP
  // ===================================================

  document.addEventListener("visibilitychange", () => {

    if (document.hidden) {

      clearTimeout(musicTimer);

      return;

    }

    if (musicPlaying && audioContext) {

      audioContext.resume().catch(() => {});

    }

  });

  // ===================================================
  // 15. INITIALIZATION
  // ===================================================

  startPetals(1);

  console.log(
    "A Bouquet for Rain — The Grand Edition is ready. ♡"
  );

});
