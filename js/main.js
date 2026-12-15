/* ================================================================
   GIFT FOR HER — vanilla JavaScript interaction layer
   ================================================================ */

(() => {
  "use strict";

  // ----------------------------------------------------------------
  // PERSONAL CONFIGURATION
  // This setting is 31 October 2026 so the counter reads 1 month, 15 days
  // on 15 December 2026. Change it to the actual relationship start date
  // when needed. JavaScript month indexes are zero-based (9 = October).
  // ----------------------------------------------------------------
  const relationshipStartDate = new Date(2026, 9, 31, 0, 0, 0);

  // Optional: place a licensed MP3 at the path below and set this value.
  // Example: const MUSIC_FILE = "assets/audio/background-music.mp3";
  const MUSIC_FILE = "";

  const LETTER_TEXT = [
    "Hi, my love...",
    "",
    "I just wanted to remind you how special you are to me and celebrate every second we have shared.",
    "",
    "Our time together has been a wonderful gift, full of laughs, dreams and moments I will keep forever in my heart.",
    "",
    "Every day by your side is a new adventure and a reason to smile. You are the light that brightens my days.",
    "",
    "Thank you for so much love. I love you very much."
  ].join("\n");

  const scene = document.getElementById("scene");
  const startButton = document.getElementById("startButton");
  const pauseControl = document.getElementById("pauseControl");
  const soundControl = document.getElementById("soundControl");
  const canopy = document.getElementById("canopy");
  const floatingParticles = document.getElementById("floatingParticles");
  const letterTrigger = document.getElementById("letterTrigger");
  const letterOverlay = document.getElementById("letterOverlay");
  const letterPanel = document.getElementById("letterPanel");
  const closeLetterButton = document.getElementById("closeLetter");
  const letterTyped = document.getElementById("letterTyped");
  const typingCursor = document.getElementById("typingCursor");
  const announcement = document.getElementById("announcement");
  const characterCards = Array.from(document.querySelectorAll(".character-card"));

  let experienceStarted = false;
  let experienceFinished = false;
  let animationPaused = false;
  let timelineTimer = null;
  let timelineElapsed = 0;
  let lastTimelineTick = 0;
  let counterTimer = null;
  let typewriterTimer = null;
  let carouselTimer = null;
  let announcementTimer = null;
  let previousFocus = null;
  let music = null;
  let soundEnabled = false;

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ----------------------------------------------------------------
  // SVG heart canopy — every leaf is an individual vector heart.
  // ----------------------------------------------------------------
  function generateHeartCanopy() {
    const colours = [
      "#f32668", "#fb3b78", "#e71950", "#ff4d82", "#f78b38",
      "#ffad37", "#ffd05a", "#f6a6ba", "#d93683", "#ff6b55",
      "#ed3d91", "#f9c16b", "#ee5470", "#ff8f63"
    ];
    const heartPath = "M0 7 C-4 3 -13 -3 -12 -9 C-11 -16 -3 -17 0 -10 C4 -17 12 -15 13 -8 C14 -2 5 5 0 7Z";
    const fragment = document.createDocumentFragment();
    const count = 300;

    for (let index = 0; index < count; index += 1) {
      // A radial fill of the classic parametric heart curve gives a dense,
      // rounded upper canopy and a naturally tapering lower point.
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.sqrt(Math.random()) * 0.98;
      const xCurve = 16 * Math.pow(Math.sin(angle), 3);
      const yCurve = 13 * Math.cos(angle)
        - 5 * Math.cos(2 * angle)
        - 2 * Math.cos(3 * angle)
        - Math.cos(4 * angle);
      const x = 310 + xCurve * 8.15 * radius + (Math.random() - 0.5) * 5;
      const y = 185 - yCurve * 8.05 * radius + (Math.random() - 0.5) * 5;
      const rotation = Math.round((Math.random() - 0.5) * 76);
      const scale = (0.32 + Math.random() * 0.15).toFixed(3);
      const delay = (reducedMotion ? Math.random() * 0.15 : 2.8 + Math.random() * 3.25).toFixed(2) + "s";

      const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
      group.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);

      const leaf = document.createElementNS("http://www.w3.org/2000/svg", "path");
      leaf.setAttribute("class", "canopy-leaf");
      leaf.setAttribute("d", heartPath);
      leaf.setAttribute("fill", colours[Math.floor(Math.random() * colours.length)]);
      leaf.style.setProperty("--leaf-delay", delay);
      leaf.style.setProperty("--leaf-scale", scale);
      leaf.style.setProperty("--leaf-rotation", `${rotation}deg`);
      leaf.style.setProperty("--leaf-opacity", (0.9 + Math.random() * 0.1).toFixed(2));
      group.appendChild(leaf);
      fragment.appendChild(group);
    }

    canopy.appendChild(fragment);
  }

  function createFloatingHearts() {
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < 24; index += 1) {
      const heart = document.createElement("img");
      heart.className = "floating-heart";
      heart.src = "assets/images/floating-heart.svg";
      heart.alt = "";
      heart.draggable = false;
      heart.style.left = `${3 + Math.random() * 94}%`;
      heart.style.setProperty("--size", `${9 + Math.random() * 15}px`);
      heart.style.setProperty("--delay", `${Math.random() * 7}s`);
      heart.style.setProperty("--duration", `${7 + Math.random() * 7}s`);
      heart.style.setProperty("--sway", `${Math.round((Math.random() - 0.5) * 80)}px`);
      fragment.appendChild(heart);
    }
    floatingParticles.appendChild(fragment);
  }

  // ----------------------------------------------------------------
  // Calendar-aware relationship counter. Months are full calendar months,
  // with end-of-month dates clamped (31 Oct + 1 month = 30 Nov).
  // ----------------------------------------------------------------
  function addCalendarMonths(date, amount) {
    const result = new Date(date.getTime());
    const originalDay = result.getDate();
    result.setDate(1);
    result.setMonth(result.getMonth() + amount);
    const lastDayOfTargetMonth = new Date(
      result.getFullYear(), result.getMonth() + 1, 0
    ).getDate();
    result.setDate(Math.min(originalDay, lastDayOfTargetMonth));
    return result;
  }

  function updateRelationshipCounter() {
    const now = new Date();
    if (now < relationshipStartDate) {
      ["months", "days", "hours", "minutes", "seconds"].forEach((key) => {
        const target = document.querySelector(`[data-time="${key}"]`);
        if (target) target.textContent = key === "months" || key === "days" ? "0" : "00";
      });
      return;
    }

    let months = Math.max(
      0,
      (now.getFullYear() - relationshipStartDate.getFullYear()) * 12
        + now.getMonth() - relationshipStartDate.getMonth()
    );
    let monthAnchor = addCalendarMonths(relationshipStartDate, months);

    // Correct the month estimate if its anniversary has not arrived yet.
    while (months > 0 && monthAnchor > now) {
      months -= 1;
      monthAnchor = addCalendarMonths(relationshipStartDate, months);
    }
    while (addCalendarMonths(relationshipStartDate, months + 1) <= now) {
      months += 1;
      monthAnchor = addCalendarMonths(relationshipStartDate, months);
    }

    let remainder = Math.max(0, now.getTime() - monthAnchor.getTime());
    const dayMs = 24 * 60 * 60 * 1000;
    const days = Math.floor(remainder / dayMs);
    remainder -= days * dayMs;
    const hours = Math.floor(remainder / (60 * 60 * 1000));
    remainder -= hours * 60 * 60 * 1000;
    const minutes = Math.floor(remainder / (60 * 1000));
    remainder -= minutes * 60 * 1000;
    const seconds = Math.floor(remainder / 1000);

    const values = { months, days, hours, minutes, seconds };
    Object.entries(values).forEach(([key, value]) => {
      const target = document.querySelector(`[data-time="${key}"]`);
      if (target) {
        target.textContent = key === "hours" || key === "minutes" || key === "seconds"
          ? String(value).padStart(2, "0")
          : value.toLocaleString();
      }
    });

    const monthLabel = document.querySelector('[data-unit="months"]');
    const dayLabel = document.querySelector('[data-unit="days"]');
    if (monthLabel) monthLabel.textContent = months === 1 ? "month" : "months";
    if (dayLabel) dayLabel.textContent = days === 1 ? "day" : "days";
  }

  // ----------------------------------------------------------------
  // Small, temporary, accessible feedback message.
  // ----------------------------------------------------------------
  function showAnnouncement(message) {
    announcement.textContent = message;
    announcement.classList.add("is-visible");
    window.clearTimeout(announcementTimer);
    announcementTimer = window.setTimeout(() => {
      announcement.classList.remove("is-visible");
    }, 2800);
  }

  // ----------------------------------------------------------------
  // Growth timeline. CSS delays create the actual motion; this timer only
  // advances the final composition and correctly stops while paused.
  // ----------------------------------------------------------------
  function startExperience() {
    if (experienceStarted) return;
    experienceStarted = true;
    startButton.disabled = true;
    pauseControl.disabled = false;
    scene.classList.add("is-growing");
    startButton.setAttribute("aria-hidden", "true");
    timelineElapsed = 0;
    lastTimelineTick = performance.now();

    const finishAfter = reducedMotion ? 450 : 8150;
    timelineTimer = window.setInterval(() => {
      const now = performance.now();
      if (!animationPaused) timelineElapsed += Math.max(0, now - lastTimelineTick);
      lastTimelineTick = now;

      if (timelineElapsed >= finishAfter) {
        finishExperience();
      }
    }, 40);
  }

  function finishExperience() {
    if (experienceFinished) return;
    experienceFinished = true;
    window.clearInterval(timelineTimer);
    timelineTimer = null;
    scene.classList.add("is-finished");
    letterTrigger.disabled = false;
    updateRelationshipCounter();
  }

  // ----------------------------------------------------------------
  // Pause/resume all CSS motion and the JavaScript sequence/carousel clocks.
  // ----------------------------------------------------------------
  function pauseAnimations() {
    if (!experienceStarted || animationPaused) return;
    animationPaused = true;
    scene.classList.add("animations-paused");
    pauseControl.classList.add("is-paused");
    pauseControl.setAttribute("aria-label", "Resume animations");
    pauseControl.setAttribute("aria-pressed", "true");
    pauseControl.title = "Resume animations";
  }

  function resumeAnimations() {
    if (!animationPaused) return;
    animationPaused = false;
    scene.classList.remove("animations-paused");
    pauseControl.classList.remove("is-paused");
    pauseControl.setAttribute("aria-label", "Pause animations");
    pauseControl.setAttribute("aria-pressed", "false");
    pauseControl.title = "Pause animations";
    lastTimelineTick = performance.now();
  }

  // ----------------------------------------------------------------
  // Letter typewriter and 3D card carousel.
  // ----------------------------------------------------------------
  function startTypewriter() {
    window.clearTimeout(typewriterTimer);
    letterTyped.textContent = "";
    typingCursor.classList.remove("is-done");
    let position = 0;

    const writeNext = () => {
      if (position >= LETTER_TEXT.length) {
        typingCursor.classList.add("is-done");
        return;
      }
      const character = LETTER_TEXT.charAt(position);
      letterTyped.textContent += character;
      position += 1;

      let delay = 24 + Math.random() * 13;
      if (character === "\n") delay += 210;
      if (character === "." || character === "!") delay += 180;
      if (character === ",") delay += 75;
      typewriterTimer = window.setTimeout(writeNext, delay);
    };

    writeNext();
  }

  function updateCardSlots() {
    characterCards.forEach((card) => {
      const currentSlot = Number(card.dataset.slot);
      const nextSlot = currentSlot >= 1.5 ? -1.5 : Number((currentSlot + 1).toFixed(1));
      card.dataset.slot = String(nextSlot);
      card.style.setProperty("--slot", String(nextSlot));
      card.style.setProperty("--scale", Math.abs(nextSlot) < 1 ? "1" : ".88");
      card.style.setProperty("--depth", Math.abs(nextSlot) < 1 ? "20px" : "0px");
      card.style.setProperty("--tilt", `${nextSlot * 5.2}deg`);
    });
  }

  function startCarousel() {
    window.clearInterval(carouselTimer);
    carouselTimer = window.setInterval(() => {
      if (!animationPaused && letterOverlay.classList.contains("is-open")) updateCardSlots();
    }, 3600);
  }

  function openLetter() {
    if (!experienceFinished || letterOverlay.classList.contains("is-open")) return;
    previousFocus = document.activeElement;
    letterOverlay.classList.add("is-open");
    letterOverlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("letter-is-open");
    startTypewriter();
    startCarousel();
    window.setTimeout(() => closeLetterButton.focus(), 70);
  }

  function closeLetter() {
    if (!letterOverlay.classList.contains("is-open")) return;
    letterOverlay.classList.remove("is-open");
    letterOverlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("letter-is-open");
    window.clearTimeout(typewriterTimer);
    window.clearInterval(carouselTimer);
    carouselTimer = null;
    typingCursor.classList.add("is-done");
    if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
  }

  // ----------------------------------------------------------------
  // Optional local music. The site has no unlicensed bundled soundtrack.
  // ----------------------------------------------------------------
  function toggleSound() {
    if (!MUSIC_FILE) {
      showAnnouncement("No music track is included. Add your own licensed MP3 in assets/audio and set MUSIC_FILE in js/main.js.");
      return;
    }

    if (!music) {
      music = new Audio(MUSIC_FILE);
      music.loop = true;
      music.volume = 0.22;
    }

    if (!soundEnabled) {
      music.play().then(() => {
        soundEnabled = true;
        soundControl.setAttribute("aria-pressed", "true");
        soundControl.setAttribute("aria-label", "Turn sound off");
      }).catch(() => showAnnouncement("The music file could not be played. Check the path in js/main.js."));
    } else {
      music.pause();
      soundEnabled = false;
      soundControl.setAttribute("aria-pressed", "false");
      soundControl.setAttribute("aria-label", "Turn sound on");
    }
  }

  // ----------------------------------------------------------------
  // Keyboard support and focus containment for the letter dialog.
  // ----------------------------------------------------------------
  function handleKeydown(event) {
    if (!letterOverlay.classList.contains("is-open")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeLetter();
    } else if (event.key === "Tab") {
      // The close control is currently the only focusable control in the card.
      event.preventDefault();
      closeLetterButton.focus();
    }
  }

  // ----------------------------------------------------------------
  // Initialise. Only one counter interval is ever created.
  // ----------------------------------------------------------------
  function initialise() {
    generateHeartCanopy();
    createFloatingHearts();
    updateRelationshipCounter();
    counterTimer = window.setInterval(updateRelationshipCounter, 1000);

    pauseControl.disabled = true;
    pauseControl.addEventListener("click", () => {
      if (!experienceStarted) {
        showAnnouncement("Start the experience to pause or resume its animations.");
        return;
      }
      if (animationPaused) resumeAnimations(); else pauseAnimations();
    });

    startButton.addEventListener("click", startExperience);
    letterTrigger.addEventListener("click", openLetter);
    closeLetterButton.addEventListener("click", closeLetter);
    soundControl.addEventListener("click", toggleSound);
    document.addEventListener("keydown", handleKeydown);

    // Prevent background scroll if a smaller screen needs the card panel to scroll.
    letterPanel.addEventListener("click", (event) => event.stopPropagation());
  }

  initialise();
})();
