
/* =====================================
   OUR LITTLE UNIVERSE
   COMPLETE JAVASCRIPT
===================================== */

const SECRET_PIN = "1105";

const opening = document.getElementById("opening");
const dashboard = document.getElementById("dashboard");

const pinDigits = [...document.querySelectorAll(".pin-digit")];
const unlockButton = document.getElementById("unlockButton");
const pinMessage = document.getElementById("pinMessage");

let websiteUnlocked = false;


/* =====================================
   PIN INPUT
===================================== */

pinDigits.forEach((input, index) => {

  input.addEventListener("input", () => {

    input.value = input.value.replace(/\D/g, "").slice(0, 1);

    if (input.value && index < pinDigits.length - 1) {
      pinDigits[index + 1].focus();
    }

    if (pinDigits.every(digit => digit.value !== "")) {
      checkPIN();
    }

  });

  input.addEventListener("keydown", event => {

    if (
      event.key === "Backspace" &&
      !input.value &&
      index > 0
    ) {
      pinDigits[index - 1].focus();
    }

    if (event.key === "Enter") {
      checkPIN();
    }

  });

});


// Paste all four PIN digits
pinDigits[0].addEventListener("paste", event => {

  event.preventDefault();

  const pasted = event.clipboardData
    .getData("text")
    .replace(/\D/g, "")
    .slice(0, 4);

  pinDigits.forEach((input, index) => {
    input.value = pasted[index] || "";
  });

  if (pasted.length === 4) {
    checkPIN();
  } else {
    pinDigits[pasted.length]?.focus();
  }

});


/* =====================================
   CHECK PIN
===================================== */

unlockButton.addEventListener("click", checkPIN);

function checkPIN() {

  if (websiteUnlocked) return;

  const enteredPIN = pinDigits
    .map(input => input.value)
    .join("");

  if (enteredPIN.length !== 4) {

    pinMessage.textContent = "Please enter all four digits ♡";
    return;

  }

  if (enteredPIN === SECRET_PIN) {

    websiteUnlocked = true;

    pinMessage.textContent = "Welcome to our little world ♡";

    // Start the playlist after the correct PIN
    startPlaylist();

    // Animate opening screen away
    setTimeout(() => {

      opening.style.opacity = "0";
      opening.style.transform = "scale(.96)";

    }, 100);

    // Show dashboard
    setTimeout(() => {

      opening.style.display = "none";
      dashboard.hidden = false;

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });

    }, 850);

  } else {

    pinMessage.textContent = "Wrong code, my love. Try again ♡";

    pinDigits.forEach(input => {
      input.value = "";
    });

    pinDigits[0].focus();

  }

}


/* =====================================
   TWO-SONG PLAYLIST
===================================== */

const music = document.getElementById("backgroundMusic");
const musicButton = document.getElementById("musicButton");

const musicTracks = [
  "music/song1.mp3",
  "music/song2.mp3"
];

let currentTrack = 0;


// Start playlist
async function startPlaylist() {

  currentTrack = 0;

  await playCurrentTrack();

}


// Play current song
async function playCurrentTrack() {

  music.src = musicTracks[currentTrack];
  music.load();

  try {

    await music.play();

  } catch (error) {

    console.error("Music could not start:", error);

    musicButton.textContent = "♫ Tap to Play Music";

  }

}


// Automatically play the next song
music.addEventListener("ended", () => {

  currentTrack++;

  if (currentTrack >= musicTracks.length) {
    currentTrack = 0;
  }

  playCurrentTrack();

});


// Play/pause music button
musicButton.addEventListener("click", async () => {

  if (music.paused) {

    if (!music.getAttribute("src")) {

      currentTrack = 0;
      await playCurrentTrack();
      return;

    }

    try {

      await music.play();

    } catch (error) {

      console.error("Music playback error:", error);

    }

  } else {

    music.pause();

  }

});


// Update button label
music.addEventListener("play", () => {

  musicButton.textContent = "♫ Pause Music";
  musicButton.setAttribute("aria-label", "Pause background music");

});

music.addEventListener("pause", () => {

  musicButton.textContent = "♫ Play Music";
  musicButton.setAttribute("aria-label", "Play background music");

});

music.addEventListener("error", () => {

  musicButton.textContent = "♫ Music unavailable";

  console.error(
    "Check your music folder and MP3 filenames."
  );

});


/* =====================================
   OPEN AND CLOSE MODALS
===================================== */

const modalButtons = document.querySelectorAll("[data-modal]");
const modals = document.querySelectorAll(".modal");
const closeButtons = document.querySelectorAll(".close");


// Open letter or poem
modalButtons.forEach(button => {

  button.addEventListener("click", () => {

    const modal = document.getElementById(button.dataset.modal);

    if (modal) {
      openModal(modal);
    }

  });

});


function openModal(modal) {

  if (!modal) return;

  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");

  // Start the letter animation when opened
  if (modal.id === "letterModal") {
    startLetterWriting();
  }

}


// Close modal
function closeModal(modal) {

  if (!modal) return;

  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");

  // Stop and reset the letter animation
  if (modal.id === "letterModal") {
    resetLetterWriting();
  }

}


// Close using X buttons
closeButtons.forEach(button => {

  button.addEventListener("click", () => {

    const modal = button.closest(".modal");

    closeModal(modal);

  });

});


// Close by clicking outside
modals.forEach(modal => {

  modal.addEventListener("click", event => {

    if (event.target === modal) {
      closeModal(modal);
    }

  });

});


// Close using Escape
document.addEventListener("keydown", event => {

  if (event.key === "Escape") {

    modals.forEach(modal => {
      closeModal(modal);
    });

  }

});


/* =====================================
   CLICKABLE PHOTO MEMORIES
===================================== */

const memoryButtons = document.querySelectorAll(".memory-button");

const memoryModal = document.getElementById("memoryModal");
const memoryTitle = document.getElementById("memoryTitle");
const memoryMessage = document.getElementById("memoryMessage");


// Every picture has its own message
memoryButtons.forEach(button => {

  button.addEventListener("click", () => {

    const title = button.dataset.memoryTitle;
    const message = button.dataset.memoryMessage;

    memoryTitle.textContent = title;
    memoryMessage.textContent = message;

    openModal(memoryModal);

  });

});


/* =====================================
   GRADUALLY WRITTEN LOVE LETTER
===================================== */

const letterText = document.getElementById("letterText");

let completeLetter = "";
let typingTimer = null;
let characterIndex = 0;
let letterHasStarted = false;


// Save the original letter before clearing it
if (letterText) {

  completeLetter = letterText.textContent.trim();

  letterText.textContent = "";

}


function startLetterWriting() {

  if (!letterText || letterHasStarted) return;

  letterHasStarted = true;
  characterIndex = 0;

  letterText.textContent = "";

  function writeNextCharacter() {

    if (characterIndex >= completeLetter.length) {

      typingTimer = null;
      return;

    }

    const character = completeLetter.charAt(characterIndex);

    letterText.textContent += character;

    characterIndex++;

    // Typing speed
    let delay = 18;

    // Pause after punctuation
    if ([".", "!", "?"].includes(character)) {
      delay = 350;
    } else if ([",", ";", ":"].includes(character)) {
      delay = 180;
    } else if (character === "\n") {
      delay = 100;
    }

    typingTimer = setTimeout(writeNextCharacter, delay);

  }

  writeNextCharacter();

}


// Reset letter so it writes again next time
function resetLetterWriting() {

  if (typingTimer) {
    clearTimeout(typingTimer);
  }

  typingTimer = null;
  characterIndex = 0;
  letterHasStarted = false;

  if (letterText) {
    letterText.textContent = "";
  }

}


/* =====================================
   FLOATING PARTICLES
===================================== */

const particlesContainer = document.getElementById("particles");

function createParticle() {

  if (!particlesContainer) return;

  const particle = document.createElement("span");

  particle.classList.add("particle");

  const size = Math.random() * 6 + 3;
  const duration = Math.random() * 8 + 7;

  particle.style.left = Math.random() * 100 + "%";
  particle.style.width = size + "px";
  particle.style.height = size + "px";
  particle.style.animationDuration = duration + "s";

  particlesContainer.appendChild(particle);

  setTimeout(() => {
    particle.remove();
  }, duration * 1000);

}

setInterval(createParticle, 600);


/* =====================================
   INITIAL SETUP
===================================== */

pinDigits[0]?.focus();
