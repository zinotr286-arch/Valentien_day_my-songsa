const PASSWORD = "17/06/2024";
const SESSION_KEY = "valentine_unlocked_v1";

const noTexts = [
  "មិនព្រម",
  "ប្រាកដទេ អូន?",
  "គិតម្តងទៀតបានទេ?",
  "បងសុំទេ… 🥺",
  "បងនឹងសោកស្តាយណាស់…",
  "សោកស្តាយខ្លាំងណាស់…",
  "អូខេ… បងឈប់សួរហើយ…",
  "លេងទេ… សូមអូនព្រម ❤️",
];

const YES_URL = "assets/song/រៀបការនឹងបងបានទេ.mp4";
const CAROUSEL_IMAGES = [
  "assets/pic_cheat/image.png",
  "assets/pic_cheat/image1.png",
  "assets/pic_cheat/image2.png",
  "assets/pic_cheat/image3.png",
];
const FLOAT_IMAGES = ["assets/one.preview.png", "assets/two.preview.png"];
const RAIN_EMOJIS = ["💗", "💖", "💕", "💞", "✨", "🌸", "🎀", "🧸", "🍓", "🐰", "🌷"];
const RAIN_IMAGES = [
  "assets/pic_cheat/image.png",
  "assets/pic_cheat/image1.png",
  "assets/pic_cheat/image2.png",
  "assets/pic_cheat/image3.png",
];
const SIDE_FLOWER_EMOJIS = ["🌸", "🌼", "🌷", "🌺", "💐", "🍀", "🎀", "✨"];
const LETTER_LIVE_EMOJIS = ["✨", "💖", "💌", "🌸", "💕"];
const LETTER_INNER_EMOJIS = ["✨", "💗", "💖", "💕", "💌"];
let emojiRainBoost = 1;
let emojiBoostTimers = [];
let isPageVisible = !document.hidden;

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function getViewport() {
  return {
    vw: Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0),
    vh: Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0),
  };
}

function getPerfProfile() {
  const hasMatchMedia = typeof window.matchMedia === "function";
  const reducedMotion =
    hasMatchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer = hasMatchMedia && window.matchMedia("(pointer: coarse)").matches;
  const smallScreen = hasMatchMedia && window.matchMedia("(max-width: 520px)").matches;

  const deviceMemory = Number(window.navigator?.deviceMemory || 0);
  const cpuCores = Number(window.navigator?.hardwareConcurrency || 0);
  const lowSpec = (deviceMemory > 0 && deviceMemory <= 4) || (cpuCores > 0 && cpuCores <= 4);

  let factor = 1;
  if (coarsePointer) factor *= 0.75;
  if (smallScreen) factor *= 0.7;
  if (lowSpec) factor *= 0.6;
  if (reducedMotion) factor = 0;

  return {
    reducedMotion,
    coarsePointer,
    smallScreen,
    lowSpec,
    factor: clamp(factor, 0, 1),
    minimalDecor:
      reducedMotion ||
      (smallScreen && lowSpec) ||
      getViewport().vw < 360 ||
      getViewport().vh < 560,
  };
}

function applyPerformanceMode() {
  if (!document.body) return;
  const perf = getPerfProfile();
  const perfLite = perf.coarsePointer || perf.smallScreen || perf.lowSpec;
  document.body.classList.toggle("perf-lite", perfLite);
  document.body.classList.toggle("perf-minimal", perf.minimalDecor);
}

function scaledCount(base, min, max, factor) {
  if (factor <= 0) return 0;
  const target = Math.round(base * factor);
  return clamp(target, min, max);
}

function clearEmojiBoostTimers() {
  emojiBoostTimers.forEach((id) => window.clearTimeout(id));
  emojiBoostTimers = [];
}

function setAnimationPaused(paused) {
  document.body.classList.toggle("is-paused", paused);
}

function setupVisibilityHandling() {
  const onVisibilityChange = () => {
    isPageVisible = !document.hidden;
    setAnimationPaused(!isPageVisible);
  };
  document.addEventListener("visibilitychange", onVisibilityChange, { passive: true });
  onVisibilityChange();
}

function setEmojiRainBoost(boost) {
  emojiRainBoost = clamp(boost, 1, 2.8);
  initEmojiRain(emojiRainBoost);
}

function setupLetterLiveFx(letterEl, afterYes) {
  if (!letterEl) return;
  const perf = getPerfProfile();

  const reduceMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) return;

  if (!letterEl.querySelector(".letterLive")) {
    const layer = document.createElement("span");
    layer.className = "letterLive";
    layer.setAttribute("aria-hidden", "true");

    const sparkCount = scaledCount(12, 6, 12, perf.factor || 1);
    for (let i = 0; i < sparkCount; i += 1) {
      const spark = document.createElement("i");
      spark.className = "letterSpark";
      spark.style.setProperty("--x", `${Math.round(6 + Math.random() * 88)}%`);
      spark.style.setProperty("--y", `${Math.round(8 + Math.random() * 82)}%`);
      spark.style.setProperty("--d", `${(1.6 + Math.random() * 1.6).toFixed(2)}s`);
      spark.style.setProperty("--delay", `${(-Math.random() * 2.4).toFixed(2)}s`);
      spark.style.setProperty("--s", `${(0.8 + Math.random() * 0.7).toFixed(2)}`);
      layer.appendChild(spark);
    }

    letterEl.appendChild(layer);
  }

  const triggerBoost = () => {
    letterEl.classList.remove("letterCard--live-boost");
    // Force reflow to restart animation.
    // eslint-disable-next-line no-unused-expressions
    letterEl.offsetHeight;
    letterEl.classList.add("letterCard--live-boost");
    window.setTimeout(() => {
      letterEl.classList.remove("letterCard--live-boost");
    }, 900);
  };

  letterEl.addEventListener("mouseenter", triggerBoost);
  letterEl.addEventListener("touchstart", triggerBoost, { passive: true });
  letterEl.addEventListener("click", triggerBoost);

  const popOne = () => {
    if (!isPageVisible || !document.body || !afterYes || afterYes.hidden) return;
    const rect = letterEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const pop = document.createElement("span");
    pop.className = "letterLivePop";
    pop.setAttribute("aria-hidden", "true");
    pop.textContent = LETTER_LIVE_EMOJIS[Math.floor(Math.random() * LETTER_LIVE_EMOJIS.length)];

    const x = rect.left + rect.width * (0.22 + Math.random() * 0.56);
    const y = rect.top + rect.height * (0.45 + Math.random() * 0.4);
    const dx = -20 + Math.random() * 40;
    const scale = (0.9 + Math.random() * 0.55).toFixed(2);
    const dur = Math.round(900 + Math.random() * 700);

    pop.style.setProperty("--x", `${x.toFixed(2)}px`);
    pop.style.setProperty("--y", `${y.toFixed(2)}px`);
    pop.style.setProperty("--dx", `${dx.toFixed(2)}px`);
    pop.style.setProperty("--scale", scale);
    pop.style.setProperty("--d", `${dur}ms`);

    document.body.appendChild(pop);
    window.setTimeout(() => pop.remove(), dur + 80);
  };

  const timer = window.setInterval(popOne, perf.lowSpec ? 1100 : 760);
  letterEl.dataset.liveTimer = String(timer);
}

function initSideFlowers() {
  if (!document.body) return;

  const { vw } = getViewport();
  const perf = getPerfProfile();
  const existing = document.getElementById("sideFlowers");

  if (perf.minimalDecor) {
    if (existing) existing.remove();
    return;
  }

  const container = existing || document.createElement("div");
  if (!existing) {
    container.id = "sideFlowers";
    container.className = "sideFlowers";
    container.setAttribute("aria-hidden", "true");
    document.body.appendChild(container);
  }

  container.textContent = "";

  const total = scaledCount(Math.round(vw / 90), 8, 18, perf.factor);
  const perSide = Math.max(4, Math.round(total / 2));
  const sizeMin = vw < 520 ? 46 : 76;
  const sizeMax = vw < 520 ? 92 : 170;

  const addFlower = (xMin, xMax) => {
    const el = document.createElement("span");
    el.className = "sideFlower";
    el.setAttribute("aria-hidden", "true");
    el.textContent = SIDE_FLOWER_EMOJIS[Math.floor(Math.random() * SIDE_FLOWER_EMOJIS.length)];

    const x = (xMin + Math.random() * (xMax - xMin)).toFixed(2);
    const driftFull = -10 + Math.random() * 20;
    const driftMid = driftFull * (0.35 + Math.random() * 0.25);
    const size = Math.round(sizeMin + Math.random() * (sizeMax - sizeMin));
    const op = (0.18 + Math.random() * 0.42).toFixed(2);
    const dur = (12 + Math.random() * 14).toFixed(2);
    const delay = (-Math.random() * 20).toFixed(2);
    const spin = Math.round(-520 + Math.random() * 1040);

    el.style.setProperty("--x", `${x}vw`);
    el.style.setProperty("--size", `${size}px`);
    el.style.setProperty("--op", op);
    el.style.setProperty("--dx1", `${driftMid.toFixed(2)}vw`);
    el.style.setProperty("--dx2", `${driftFull.toFixed(2)}vw`);
    el.style.setProperty("--dur", `${dur}s`);
    el.style.setProperty("--delay", `${delay}s`);
    el.style.setProperty("--spin", `${spin}deg`);

    container.appendChild(el);
  };

  for (let i = 0; i < perSide; i += 1) addFlower(2, 18);
  for (let i = 0; i < perSide; i += 1) addFlower(82, 98);
}

function initEmojiRain(intensity = emojiRainBoost) {
  if (!document.body) return;
  const perf = getPerfProfile();
  const existing = document.getElementById("emojiRain");

  const container = existing || document.createElement("div");
  if (!existing) {
    container.id = "emojiRain";
    container.className = "emojiRain";
    container.setAttribute("aria-hidden", "true");
    document.body.appendChild(container);
  }
  container.textContent = "";

  const { vw } = getViewport();
  const rainFactor = perf.reducedMotion ? 0.32 : perf.factor * (perf.lowSpec ? 0.6 : 1);
  const emojiCount = scaledCount(Math.round((vw / 18) * intensity), 10, 72, rainFactor);
  const photoCount = scaledCount(Math.round((vw / 46) * intensity), 4, 24, rainFactor);
  const frag = document.createDocumentFragment();

  for (let i = 0; i < emojiCount; i += 1) {
    const el = document.createElement("span");
    el.className = "emojiRainEmoji";
    el.setAttribute("aria-hidden", "true");
    el.textContent = RAIN_EMOJIS[Math.floor(Math.random() * RAIN_EMOJIS.length)];

    const x = (Math.random() * 100).toFixed(2);
    const drift = (-10 + Math.random() * 20).toFixed(2);
    const dur = (7 + Math.random() * 10).toFixed(2);
    const delay = (-Math.random() * 14).toFixed(2);
    const size = Math.round(18 + Math.random() * 22);
    const op = (0.45 + Math.random() * 0.5).toFixed(2);
    const rot = Math.round(-160 + Math.random() * 320);

    el.style.setProperty("--x", `${x}vw`);
    el.style.setProperty("--drift", `${drift}vw`);
    el.style.setProperty("--dur", `${dur}s`);
    el.style.setProperty("--delay", `${delay}s`);
    el.style.setProperty("--size", `${size}px`);
    el.style.setProperty("--op", op);
    el.style.setProperty("--rot", `${rot}deg`);

    frag.appendChild(el);
  }

  for (let i = 0; i < photoCount; i += 1) {
    const el = document.createElement("span");
    el.className = "emojiRainPhoto";
    el.setAttribute("aria-hidden", "true");

    const src = RAIN_IMAGES[Math.floor(Math.random() * RAIN_IMAGES.length)];
    const x = (Math.random() * 100).toFixed(2);
    const drift = (-12 + Math.random() * 24).toFixed(2);
    const dur = (9 + Math.random() * 9).toFixed(2);
    const delay = (-Math.random() * 18).toFixed(2);
    const size = Math.round(54 + Math.random() * 64);
    const op = (0.55 + Math.random() * 0.35).toFixed(2);
    const rot = Math.round(-36 + Math.random() * 72);

    el.style.setProperty("--x", `${x}vw`);
    el.style.setProperty("--drift", `${drift}vw`);
    el.style.setProperty("--dur", `${dur}s`);
    el.style.setProperty("--delay", `${delay}s`);
    el.style.setProperty("--size", `${size}px`);
    el.style.setProperty("--op", op);
    el.style.setProperty("--rot", `${rot}deg`);
    el.style.backgroundImage = `url("${src}")`;

    frag.appendChild(el);
  }
  container.appendChild(frag);
}

function initRoseBloom() {
  if (!document.body) return;

  const { vw } = getViewport();
  const perf = getPerfProfile();
  const existing = document.getElementById("roseBloom");

  if (perf.minimalDecor || vw < 340) {
    if (existing) existing.remove();
    return;
  }

  const container = existing || document.createElement("div");
  if (!existing) {
    container.id = "roseBloom";
    container.className = "roseBloom";
    container.setAttribute("aria-hidden", "true");
    document.body.appendChild(container);
  }

  container.textContent = "";

  const count = scaledCount(Math.round(vw / 105), 6, 14, perf.factor);
  for (let i = 0; i < count; i += 1) {
    const el = document.createElement("span");
    el.className = "roseBloomItem";
    el.setAttribute("aria-hidden", "true");

    const rose = document.createElement("span");
    rose.className = "rose";

    const bloom = document.createElement("span");
    bloom.className = "roseHead";

    for (let p = 1; p <= 6; p += 1) {
      const petal = document.createElement("span");
      petal.className = `rosePetal rosePetal--${p}`;
      bloom.appendChild(petal);
    }

    const core = document.createElement("span");
    core.className = "roseCore";
    bloom.appendChild(core);

    const stem = document.createElement("span");
    stem.className = "roseStem";
    const leafA = document.createElement("span");
    leafA.className = "roseLeaf roseLeaf--a";
    const leafB = document.createElement("span");
    leafB.className = "roseLeaf roseLeaf--b";

    rose.appendChild(bloom);
    rose.appendChild(stem);
    rose.appendChild(leafA);
    rose.appendChild(leafB);
    el.appendChild(rose);

    const x = (Math.random() * 100).toFixed(2);
    const y = (8 + Math.random() * 84).toFixed(2);
    const size = Math.round(30 + Math.random() * 28);
    const op = (0.24 + Math.random() * 0.34).toFixed(2);
    const dur = (5.5 + Math.random() * 4.5).toFixed(2);
    const delay = (-Math.random() * 8).toFixed(2);
    const sway = (-18 + Math.random() * 36).toFixed(2);
    const spin = Math.round(-26 + Math.random() * 52);
    const hue = Math.round(-6 + Math.random() * 14);

    el.style.setProperty("--x", `${x}vw`);
    el.style.setProperty("--y", `${y}vh`);
    el.style.setProperty("--size", `${size}px`);
    el.style.setProperty("--op", op);
    el.style.setProperty("--dur", `${dur}s`);
    el.style.setProperty("--delay", `${delay}s`);
    el.style.setProperty("--sway", `${sway}px`);
    el.style.setProperty("--spin", `${spin}deg`);
    el.style.setProperty("--hue", `${hue}deg`);

    container.appendChild(el);
  }
}

function normalizeDateLike(input) {
  const raw = String(input || "").trim();
  if (!raw) return "";

  const digits = raw.replace(/[^\d]/g, "");
  if (digits.length === 8) {
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
  }

  return raw
    .replace(/\s+/g, "")
    .replace(/[.\-]/g, "/")
    .replace(/\/{2,}/g, "/");
}

function setYesSize(yesBtn, step) {
  // Grow the Yes button, but cap based on viewport so it behaves on phones/tablets.
  const { vw, vh } = getViewport();

  const maxFont = clamp(Math.floor(Math.min(vw, vh) * 0.34), 90, 280);
  const maxPadX = clamp(Math.floor(vw * 0.45), 160, 620);
  const maxPadY = clamp(Math.floor(vh * 0.30), 110, 420);

  const fontSize = clamp(16 + step * 34, 16, maxFont);
  const padX = clamp(20 + step * 60, 20, maxPadX);
  const padY = clamp(10 + step * 38, 10, maxPadY);

  yesBtn.style.setProperty("--scale", "1");
  yesBtn.style.fontSize = `${fontSize}px`;
  yesBtn.style.padding = `${padY}px ${padX}px`;
  yesBtn.style.maxWidth = "96vw";
}

function runFullVideoMode() {
  const perf = getPerfProfile();
  document.body.classList.add("videoMode");
  const baseBoost = perf.smallScreen ? 1.8 : 2.2;
  setEmojiRainBoost(baseBoost);
  clearEmojiBoostTimers();
  emojiBoostTimers.push(
    window.setTimeout(() => setEmojiRainBoost(perf.smallScreen ? 1.5 : 1.8), 1800),
    window.setTimeout(() => setEmojiRainBoost(perf.smallScreen ? 1.3 : 1.5), 4200)
  );

  /* ===== Camera Zoom ===== */
  const target = document.querySelector(".card");
  if (target && target.animate) {
    target.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.06)" },
        { transform: "scale(1)" },
      ],
      {
        duration: 2200,
        easing: "cubic-bezier(0.16,1,0.3,1)",
      }
    );
  }

  /* ===== Flash Overlay ===== */
  const flash = document.createElement("div");
  flash.className = "videoFlash";
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 1200);

  /* ===== Glow Card ===== */
  if (target) target.classList.add("videoGlow");

  /* ===== Explosion + Particles ===== */
  spawnHearts(scaledCount(22, 8, 24, perf.factor || 1));
  spawnFloaters(scaledCount(16, 6, 18, perf.factor || 1));

  setTimeout(() => {
    spawnHearts(scaledCount(14, 6, 16, perf.factor || 1));
    spawnFloaters(scaledCount(10, 4, 12, perf.factor || 1));
  }, 500);

  setTimeout(() => {
    spawnHearts(scaledCount(10, 4, 12, perf.factor || 1));
    spawnFloaters(scaledCount(6, 3, 8, perf.factor || 1));
  }, 900);

  /* ===== Emoji Rain Boost ===== */
  initEmojiRain(emojiRainBoost);
}

function initValentine() {
  const question = document.getElementById("question");
  const yesBtn = document.getElementById("yesBtn");
  const noBtn = document.getElementById("noBtn");
  const catImg = document.getElementById("catImg");
  const videoWrap = document.getElementById("videoWrap");
  const yesVideo = document.getElementById("yesVideo");
  const soundHint = document.getElementById("soundHint");
  const afterYes = document.getElementById("afterYes");
  const openLetter = document.getElementById("openLetter");
  const letterModal = document.getElementById("letterModal");
  const closeLetter = document.getElementById("closeLetter");
  const letterSheet = letterModal ? letterModal.querySelector(".letterSheet") : null;
  const letterBody = letterModal ? letterModal.querySelector(".letterBody") : null;
  const carousel = document.getElementById("carousel");
  const carouselImg = document.getElementById("carouselImg");
  const carouselDots = document.querySelector(".carouselDots");

  let step = 0;
  let carouselIndex = 0;
  let carouselTimer = null;
  let letterInnerTimer = null;
  let preloadedCarousel = false;
  let letterLiveFxInitialized = false;

  const stopLetterInnerLiveFx = () => {
    if (letterInnerTimer) {
      window.clearInterval(letterInnerTimer);
      letterInnerTimer = null;
    }
    if (letterSheet) letterSheet.classList.remove("live-inner-active");
  };

  const setupLetterInnerLiveFx = () => {
    if (!letterSheet || !letterBody) return null;
    const perf = getPerfProfile();
    let layer = letterSheet.querySelector(".letterInnerLive");
    if (layer) return layer;

    layer = document.createElement("span");
    layer.className = "letterInnerLive";
    layer.setAttribute("aria-hidden", "true");

    const sparks = scaledCount(14, 7, 14, perf.factor || 1);
    for (let i = 0; i < sparks; i += 1) {
      const spark = document.createElement("i");
      spark.className = "letterInnerSpark";
      spark.style.setProperty("--x", `${Math.round(8 + Math.random() * 84)}%`);
      spark.style.setProperty("--y", `${Math.round(8 + Math.random() * 84)}%`);
      spark.style.setProperty("--s", `${(0.8 + Math.random() * 0.8).toFixed(2)}`);
      spark.style.setProperty("--d", `${(1.8 + Math.random() * 1.9).toFixed(2)}s`);
      spark.style.setProperty("--delay", `${(-Math.random() * 2.6).toFixed(2)}s`);
      layer.appendChild(spark);
    }

    letterSheet.appendChild(layer);
    return layer;
  };

  const spawnLetterInnerPop = () => {
    if (
      !isPageVisible ||
      !letterModal ||
      letterModal.hidden ||
      !letterModal.classList.contains("is-active")
    ) return;
    const layer = setupLetterInnerLiveFx();
    if (!layer) return;

    const pop = document.createElement("span");
    pop.className = "letterInnerPop";
    pop.setAttribute("aria-hidden", "true");
    pop.textContent = LETTER_INNER_EMOJIS[Math.floor(Math.random() * LETTER_INNER_EMOJIS.length)];

    pop.style.setProperty("--x", `${Math.round(14 + Math.random() * 72)}%`);
    pop.style.setProperty("--dx", `${(-16 + Math.random() * 32).toFixed(2)}px`);
    pop.style.setProperty("--s", `${(0.86 + Math.random() * 0.54).toFixed(2)}`);
    const dur = Math.round(1100 + Math.random() * 900);
    pop.style.setProperty("--d", `${dur}ms`);

    layer.appendChild(pop);
    window.setTimeout(() => pop.remove(), dur + 120);
  };

  const startLetterInnerLiveFx = () => {
    const perf = getPerfProfile();
    const reduceMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !letterSheet) return;

    setupLetterInnerLiveFx();
    letterSheet.classList.add("live-inner-active");
    spawnLetterInnerPop();
    if (letterInnerTimer) window.clearInterval(letterInnerTimer);
    letterInnerTimer = window.setInterval(spawnLetterInnerPop, perf.lowSpec ? 980 : 620);
  };

  const ensureLetterLiveFx = () => {
    if (letterLiveFxInitialized || !openLetter || !afterYes) return;
    setupLetterLiveFx(openLetter, afterYes);
    letterLiveFxInitialized = true;
  };

  if (soundHint && yesVideo) {
    soundHint.addEventListener("click", () => {
      yesVideo.muted = false;
      yesVideo.volume = 1;
      yesVideo.loop = true;
      const playPromise = yesVideo.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise.then(() => {
          soundHint.hidden = true;
        });
      }
    });
  }

  const openLetterModal = () => {
    if (!letterModal) return;
    letterModal.hidden = false;
    letterModal.classList.remove("is-active");
    document.body.classList.add("letter-open");
    window.requestAnimationFrame(() => {
      letterModal.classList.add("is-active");
      startLetterInnerLiveFx();
      if (closeLetter) closeLetter.focus();
    });
  };

  const playLetterEffectThenOpen = () => {
    if (!openLetter) return;

    const reduceMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      openLetterModal();
      return;
    }

    openLetter.disabled = true;
    openLetter.classList.remove("letterCard--opening");
    // Force reflow to restart animation.
    // eslint-disable-next-line no-unused-expressions
    openLetter.offsetHeight;
    openLetter.classList.add("letterCard--opening");

    const cleanup = () => {
      openLetter.disabled = false;
      openLetter.classList.remove("letterCard--opening");
    };

    window.setTimeout(() => {
      cleanup();
      openLetterModal();
    }, 600);
  };

  const closeLetterModal = () => {
    if (!letterModal) return;
    stopLetterInnerLiveFx();
    letterModal.classList.remove("is-active");
    document.body.classList.remove("letter-open");
    window.setTimeout(() => {
      letterModal.hidden = true;
      if (openLetter) openLetter.focus();
    }, 220);
  };

  if (openLetter && letterModal) {
    openLetter.addEventListener("click", playLetterEffectThenOpen);
  }

  if (closeLetter && letterModal) {
    closeLetter.addEventListener("click", closeLetterModal);
  }

  if (letterModal) {
    letterModal.addEventListener("click", (e) => {
      if (e.target === letterModal) closeLetterModal();
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && letterModal && !letterModal.hidden) {
      closeLetterModal();
    }
  });



  const setCarouselIndex = (idx) => {
    if (!carouselImg || !carouselDots) return;
    carouselIndex = idx % CAROUSEL_IMAGES.length;
    if (carouselIndex < 0) carouselIndex += CAROUSEL_IMAGES.length;

    carouselImg.classList.remove("is-active");
    window.setTimeout(() => {
      carouselImg.src = CAROUSEL_IMAGES[carouselIndex];
      carouselImg.onload = () => {
        carouselImg.classList.add("is-active");
      };
    }, 40);

    const dots = carouselDots.querySelectorAll(".carouselDot");
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === carouselIndex);
    });
  };

  const startCarousel = () => {
    if (!carousel || !carouselImg || !carouselDots) return;
    carousel.hidden = false;

    if (!carouselDots.childElementCount) {
      CAROUSEL_IMAGES.forEach(() => {
        const dot = document.createElement("span");
        dot.className = "carouselDot";
        carouselDots.appendChild(dot);
      });
    }

    setCarouselIndex(0);
    if (!preloadedCarousel) {
      preloadedCarousel = true;
      CAROUSEL_IMAGES.forEach((src) => {
        const img = new Image();
        img.src = src;
        if (typeof img.decode === "function") {
          img.decode().catch(() => {});
        }
      });
    }

    if (carouselTimer) window.clearInterval(carouselTimer);
    carouselTimer = window.setInterval(() => {
      setCarouselIndex(carouselIndex + 1);
    }, 2400);
  };

  const moveNoRandomly = () => {
    const bounds = noBtn.parentElement.getBoundingClientRect();
    const btn = noBtn.getBoundingClientRect();

    const pad = 10;
    const halfW = btn.width / 2;
    const halfH = btn.height / 2;

    // We keep translate(-50%, -50%) in CSS, so left/top represent the button center.
    const minX = pad + halfW;
    const maxX = Math.max(minX, bounds.width - pad - halfW);
    const minY = pad + halfH;
    const maxY = Math.max(minY, bounds.height - pad - halfH);

    // Slight bias towards the middle so it feels connected to the "Yes" button.
    const rx = (Math.random() + Math.random()) / 2;
    const ry = (Math.random() + Math.random()) / 2;
    const x = minX + rx * (maxX - minX);
    const y = minY + ry * (maxY - minY);

    noBtn.style.left = `${x}px`;
    noBtn.style.top = `${y}px`;
  };

  noBtn.addEventListener("click", () => {
    step += 1;

    // After the first click, switch into "dodging" layout
    // where Yes stays centered and No can move anywhere.
    if (step === 1) {
      document.body.classList.add("dodging");
    }

    const idx = clamp(step, 0, noTexts.length - 1);
    noBtn.textContent = noTexts[idx];
    catImg.src = "assets/one.gif";
    setYesSize(yesBtn, step);

    moveNoRandomly();
  });

  // Dodge on hover/touch too.
  noBtn.addEventListener("mouseenter", () => {
    if (step > 0) moveNoRandomly();
  });

  noBtn.addEventListener(
    "touchstart",
    () => {
      if (step > 0) moveNoRandomly();
    },
    { passive: true }
  );

  yesBtn.addEventListener("click", () => {
    question.textContent = "បងដឹងហើយថា អូននឹងព្រម ❤️";
    catImg.src = "assets/two.gif";

    // Collapse dodge mode layout so the carousel can sit higher on the page.
    document.body.classList.remove("dodging");
    const buttonsWrap = document.querySelector(".buttons");
    if (buttonsWrap) buttonsWrap.hidden = true;
    const stageWrap = document.querySelector(".stage");
    if (stageWrap) stageWrap.hidden = true;
    yesBtn.style.display = "none";
    noBtn.style.display = "none";
    if (catImg) catImg.style.display = "none";
    if (videoWrap) videoWrap.hidden = false;
    if (afterYes) {
      afterYes.hidden = false;
      afterYes.classList.remove("is-active");
      window.requestAnimationFrame(() => {
        afterYes.classList.add("is-active");
        ensureLetterLiveFx();
      });
    }
    if (yesVideo) {
      yesVideo.src = YES_URL;
      yesVideo.muted = false;
      yesVideo.volume = 1;
      yesVideo.loop = true;
      yesVideo.load();
      if (soundHint) soundHint.hidden = true;
      const playPromise = yesVideo.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          if (soundHint) soundHint.hidden = false;
        });
      }
    }

    startCarousel();

    const reduceMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reduceMotion) {
      runFullVideoMode();
      initEmojiRain(emojiRainBoost);
    }
  });
}

function spawnHearts(count) {
  const { vw, vh } = getViewport();
  const frag = document.createDocumentFragment();

  for (let i = 0; i < count; i += 1) {
    const heart = document.createElement("span");
    heart.className = "heart";

    const x = Math.random() * vw;
    const y = vh * (0.72 + Math.random() * 0.24);
    const s = 14 + Math.random() * 26;
    const d = 2400 + Math.random() * 1800;

    heart.style.setProperty("--x", `${x}px`);
    heart.style.setProperty("--y", `${y}px`);
    heart.style.setProperty("--s", `${s}px`);
    heart.style.setProperty("--d", `${d}ms`);
    frag.appendChild(heart);

    window.setTimeout(() => heart.remove(), d + 80);
  }
  document.body.appendChild(frag);
}

function spawnFloaters(count) {
  const { vw, vh } = getViewport();
  const frag = document.createDocumentFragment();

  for (let i = 0; i < count; i += 1) {
    const floater = document.createElement("span");
    floater.className = "floater";

    const x = vw * (0.14 + Math.random() * 0.72);
    const y = vh * (0.74 + Math.random() * 0.20);
    const s = 26 + Math.random() * 34;
    const d = 2600 + Math.random() * 2200;
    const dx = -80 + Math.random() * 160;
    const r = -14 + Math.random() * 28;

    const src = FLOAT_IMAGES[Math.floor(Math.random() * FLOAT_IMAGES.length)];

    floater.style.setProperty("--x", `${x}px`);
    floater.style.setProperty("--y", `${y}px`);
    floater.style.setProperty("--s", `${s}px`);
    floater.style.setProperty("--d", `${d}ms`);
    floater.style.setProperty("--dx", `${dx}px`);
    floater.style.setProperty("--r", `${r}deg`);
    floater.style.backgroundImage = `url("${src}")`;
    frag.appendChild(floater);

    window.setTimeout(() => floater.remove(), d + 90);
  }
  document.body.appendChild(frag);
}

function celebrateBurst() {
  const perf = getPerfProfile();
  spawnHearts(scaledCount(14, 5, 16, perf.factor || 1));
  spawnFloaters(scaledCount(9, 4, 12, perf.factor || 1));

  let burstsLeft = 3;
  const timer = window.setInterval(() => {
    spawnHearts(scaledCount(10, 4, 12, perf.factor || 1));
    spawnFloaters(scaledCount(6, 2, 8, perf.factor || 1));
    burstsLeft -= 1;
    if (burstsLeft <= 0) window.clearInterval(timer);
  }, 520);
}

function unlockGate(gateEl) {
  try {
    sessionStorage.setItem(SESSION_KEY, "1");
  } catch (_) {
    // Ignore storage failures (private mode etc).
  }

  document.body.classList.remove("gate-open");
  document.body.classList.add("intro");

  if (!gateEl) return;
  gateEl.classList.add("gate--out");

  window.setTimeout(() => {
    gateEl.remove();
  }, 280);
}

function setupGateThenStart() {
  const gateEl = document.getElementById("gate");
  if (!gateEl) {
    document.body.classList.add("intro");
    initValentine();
    return;
  }

  const alreadyUnlocked = (() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch (_) {
      return false;
    }
  })();

  if (alreadyUnlocked) {
    gateEl.remove();
    document.body.classList.add("intro");
    initValentine();
    return;
  }

  document.body.classList.add("gate-open");

  const form = document.getElementById("gateForm");
  const input = document.getElementById("gateInput");
  const error = document.getElementById("gateError");
  const card = gateEl.querySelector(".gateCard");

  const showError = (msg) => {
    if (error) error.textContent = msg;
    if (card) {
      card.classList.remove("gateShake");
      // Force reflow to restart animation.
      // eslint-disable-next-line no-unused-expressions
      card.offsetHeight;
      card.classList.add("gateShake");
    }
  };

  if (input) {
    // Focus after paint so mobile keyboards behave better.
    window.setTimeout(() => input.focus(), 50);
  }

  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = normalizeDateLike(input ? input.value : "");

    if (val === PASSWORD) {
      unlockGate(gateEl);
      initValentine();
      return;
    }

    showError("Password ខុស។ សូមព្យាយាមម្ដងទៀត។");
    if (input) input.select();
  });
}

setupGateThenStart();
setupVisibilityHandling();
applyPerformanceMode();
initEmojiRain();
initSideFlowers();
initRoseBloom();

let sideFlowersResizeTimer = null;
let noButtonResizeTimer = null;
window.addEventListener("resize", () => {
  if (sideFlowersResizeTimer) window.clearTimeout(sideFlowersResizeTimer);
  sideFlowersResizeTimer = window.setTimeout(() => {
    applyPerformanceMode();
    initSideFlowers();
    initEmojiRain();
    initRoseBloom();
  }, 200);

  const noBtn = document.getElementById("noBtn");
  if (noButtonResizeTimer) window.clearTimeout(noButtonResizeTimer);
  noButtonResizeTimer = window.setTimeout(() => {
    if (document.body.classList.contains("dodging") && noBtn) {
      noBtn.style.left = "";
      noBtn.style.top = "";
    }
  }, 140);
});

window.addEventListener("orientationchange", () => {
  window.setTimeout(() => {
    applyPerformanceMode();
    initSideFlowers();
    initEmojiRain();
    initRoseBloom();
  }, 220);
});
