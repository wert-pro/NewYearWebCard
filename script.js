
const PASSWORD = "2027";

const screens = document.querySelectorAll(".screen");
const passwordDots = document.getElementById("passwordDots");
const passwordMessage = document.getElementById("passwordMessage");
const music = document.getElementById("music");
const musicButton = document.getElementById("musicButton");

let enteredPassword = "";
let musicPlaying = false;

function showScreen(id) {
  screens.forEach(screen => {
    screen.classList.toggle("active", screen.id === id);
  });
}

function updatePassword() {
  passwordDots.textContent =
    Array.from({ length: 4 }, (_, i) =>
      i < enteredPassword.length ? "●" : "○"
    ).join(" ");

  if (enteredPassword.length === 4) {
    checkPassword();
  }
}

function checkPassword() {
  if (enteredPassword === PASSWORD) {
    passwordMessage.textContent = "";
    showScreen("startScreen");
    startMusic();
  } else {
    passwordMessage.textContent = "Неверный код. Попробуй ещё раз.";
    enteredPassword = "";
    updatePassword();
  }
}

document.querySelectorAll("[data-key]").forEach(button => {
  button.addEventListener("click", () => {
    const key = button.dataset.key;

    if (key === "DEL") {
      enteredPassword = enteredPassword.slice(0, -1);
    } else if (key === "OK") {
      checkPassword();
    } else if (/^\d$/.test(key) && enteredPassword.length < 4) {
      enteredPassword += key;
    }

    updatePassword();
  });
});

async function startMusic() {
  try {
    await music.play();
    musicPlaying = true;
    musicButton.textContent = "🔊";
  } catch {
    musicPlaying = false;
    musicButton.textContent = "🔇";
  }
}

musicButton.addEventListener("click", async () => {
  if (musicPlaying) {
    music.pause();
    musicPlaying = false;
    musicButton.textContent = "🔇";
  } else {
    await startMusic();
  }
});

document.getElementById("continueButton").addEventListener("click", () => {
  showScreen("wish1");
});

document.querySelectorAll(".next-button").forEach(button => {
  button.addEventListener("click", () => {
    showScreen(button.dataset.next);
  });
});

document.getElementById("gameButton").addEventListener("click", () => {
  showScreen("gameScreen");
});

document.getElementById("backButton").addEventListener("click", () => {
  showScreen("passwordScreen");
  enteredPassword = "";
  updatePassword();
});

document.querySelectorAll("[data-decoration]").forEach(button => {
  button.addEventListener("click", () => {
    const decoration = document.createElement("span");
    decoration.textContent = button.dataset.decoration;
    decoration.style.fontSize = "25px";
    decoration.style.margin = "4px";
    document.getElementById("tree").appendChild(decoration);
  });
});

// Фотографии
document.querySelectorAll(".photo-screen").forEach(screen => {
  const photo = screen.dataset.photo;

  if (photo) {
    screen.style.backgroundImage = `url("media/${photo}")`;
  }
});

// Снег
function createSnow() {
  const snow = document.getElementById("snow");

  for (let i = 0; i < 35; i++) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = "❄";
    flake.style.left = Math.random() * 100 + "%";
    flake.style.fontSize = 8 + Math.random() * 14 + "px";
    flake.style.animationDuration = 5 + Math.random() * 10 + "s";
    flake.style.animationDelay = -Math.random() * 10 + "s";
    snow.appendChild(flake);
  }
}

createSnow();

// Сохранение ёлки
document.getElementById("saveButton").addEventListener("click", async () => {
  const tree = document.getElementById("tree");
  const content = tree.innerText;

  try {
    await navigator.clipboard.writeText("Моя новогодняя ёлка: " + content);
    alert("Описание ёлки скопировано!");
  } catch {
    alert("Твоя ёлка украшена! Сделай скриншот, чтобы сохранить её.");
  }
});
