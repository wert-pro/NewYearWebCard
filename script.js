
const PASSWORD = "2027";
const TOTAL_DECORATIONS = 10;

const screens = {
    password: document.getElementById("passwordScreen"),
    start: document.getElementById("startScreen"),
    video: document.getElementById("videoScreen"),
    wish1: document.getElementById("wish1Screen"),
    wish2: document.getElementById("wish2Screen"),
    final: document.getElementById("finalScreen"),
    game: document.getElementById("gameScreen")
};

const backButton = document.getElementById("backButton");
const screenOrder = ["password", "start", "video", "wish1", "wish2", "final", "game"];

const video = document.getElementById("newYearVideo");
const skipButton = document.getElementById("skipButton");
const backgroundMusic = document.getElementById("backgroundMusic");

let videoFinished = false;
let enteredPassword = "";

// Музыка запускается один раз и дальше играет непрерывно
function startMusic() {
    backgroundMusic.volume = 0.35;

    if (!backgroundMusic.paused) return;

    const playPromise = backgroundMusic.play();

    if (playPromise !== undefined) {
        playPromise.catch(() => {});
    }
}

// Переключение экранов
function showScreen(name) {
    Object.values(screens).forEach(screen => {
        screen.classList.remove("active");
    });

    screens[name].classList.add("active");

    if (name !== "video") {
        video.pause();
    }

    backButton.classList.toggle(
        "hidden",
        name === "password" || name === "start"
    );

    if (name === "game") {
        startGame();
    }
}

// Установка фоновых фотографий
document.querySelectorAll("[data-photo]").forEach(element => {
    const photo = element.dataset.photo;
    element.style.backgroundImage = `url("media/${photo}")`;
});

// Снег
function createSnow() {
    const snowContainer = document.getElementById("snowContainer");

    if (!snowContainer) return;

    snowContainer.innerHTML = "";

    for (let i = 0; i < 35; i++) {
        const snow = document.createElement("div");
        snow.className = "snow";
        snow.textContent = "❄";

        snow.style.left = Math.random() * 100 + "%";
        snow.style.animationDuration = (5 + Math.random() * 8) + "s";
        snow.style.animationDelay = Math.random() * 5 + "s";
        snow.style.fontSize = (10 + Math.random() * 15) + "px";

        snowContainer.appendChild(snow);
    }
}

createSnow();

// Клавиатура пароля
document.querySelectorAll(".key").forEach(button => {
    button.addEventListener("click", () => {
        const value = button.dataset.value;

        if (value === "clear") {
            enteredPassword = "";
        } else if (value === "delete") {
            enteredPassword = enteredPassword.slice(0, -1);
        } else if (value === "enter") {
            checkPassword();
            return;
        } else if (enteredPassword.length < 4) {
            enteredPassword += value;
        }

        updatePasswordDisplay();
    });
});

function updatePasswordDisplay() {
    const display = document.getElementById("passwordDisplay");

    if (display) {
        display.textContent = "•".repeat(enteredPassword.length);
    }
}

function checkPassword() {
    if (enteredPassword === PASSWORD) {
        showScreen("start");

        // Запускаем музыку после правильного пароля
        startMusic();
    } else {
        const display = document.getElementById("passwordDisplay");

        if (display) {
            display.textContent = "Неверный пароль";
        }

        enteredPassword = "";

        setTimeout(updatePasswordDisplay, 1000);
    }
}

// Открытие видео
function openVideo() {
    showScreen("video");

    videoFinished = false;
    skipButton.classList.add("hidden");
    skipButton.textContent = "Далее";

    video.currentTime = 0;

    // Фоновую музыку НЕ останавливаем
    // Видео воспроизводится одновременно с ней
    video.play().catch(() => {});
}

// Кнопка «Далее» появляется только после окончания видео
video.addEventListener("ended", () => {
    videoFinished = true;
    skipButton.classList.remove("hidden");
});

// Переход после видео
function finishVideo() {
    if (!videoFinished) return;

    video.pause();
    showScreen("wish1");

    // Музыка продолжает играть без перезапуска
}

skipButton.addEventListener("click", finishVideo);

// Кнопки переходов
document.getElementById("startButton").addEventListener("click", openVideo);

document.getElementById("wish1Button").addEventListener("click", () => {
    showScreen("wish2");
});

document.getElementById("wish2Button").addEventListener("click", () => {
    showScreen("final");
});

document.getElementById("gameButton").addEventListener("click", () => {
    showScreen("game");
});

// Кнопка назад
backButton.addEventListener("click", () => {
    const activeScreen = Object.keys(screens).find(
        key => screens[key].classList.contains("active")
    );

    const currentIndex = screenOrder.indexOf(activeScreen);

    if (currentIndex <= 0) return;

    const previousScreen = screenOrder[currentIndex - 1];

    if (previousScreen === "video") {
        openVideo();
    } else {
        showScreen(previousScreen);
    }
});

// ---------------------------------
// ИГРА С НАРЯЖАНИЕМ ЁЛКИ
// ---------------------------------

const tree = document.getElementById("tree");
const decorationsContainer = document.getElementById("decorations");
const gameProgress = document.getElementById("gameProgress");
const doneButton = document.getElementById("doneButton");

let placedDecorations = 0;
let draggedDecoration = null;
let decorationStartX = 0;
let decorationStartY = 0;

const decorationTypes = ["🎄", "⭐", "🎁", "🔔", "🎀", "🧸", "❄️", "🟡", "❤️", "✨"];

function startGame() {
    if (!decorationsContainer) return;

    decorationsContainer.innerHTML = "";
    placedDecorations = 0;

    updateProgress();

    decorationTypes.forEach((type, index) => {
        const decoration = document.createElement("div");

        decoration.className = "decoration";
        decoration.textContent = type;
        decoration.dataset.index = index;

        decorationsContainer.appendChild(decoration);

        decoration.addEventListener("pointerdown", startDragging);
    });
}

function startDragging(event) {
    const decoration = event.currentTarget;

    if (decoration.classList.contains("placed")) return;

    draggedDecoration = decoration;

    const rect = decoration.getBoundingClientRect();

    decorationStartX = event.clientX - rect.left;
    decorationStartY = event.clientY - rect.top;

    decoration.setPointerCapture(event.pointerId);

    decoration.addEventListener("pointermove", dragDecoration);
    decoration.addEventListener("pointerup", stopDragging);
}

function dragDecoration(event) {
    if (!draggedDecoration) return;

    const containerRect = decorationsContainer.getBoundingClientRect();

    draggedDecoration.style.position = "fixed";
    draggedDecoration.style.left = (event.clientX - decorationStartX) + "px";
    draggedDecoration.style.top = (event.clientY - decorationStartY) + "px";
    draggedDecoration.style.zIndex = "1000";
}

function stopDragging(event) {
    if (!draggedDecoration) return;

    const treeRect = tree.getBoundingClientRect();

    const insideTree =
        event.clientX >= treeRect.left &&
        event.clientX <= treeRect.right &&
        event.clientY >= treeRect.top &&
        event.clientY <= treeRect.bottom;

    if (insideTree) {
        placeDecoration(draggedDecoration, event.clientX, event.clientY);
    } else {
        returnDecoration(draggedDecoration);
    }

    draggedDecoration.removeEventListener("pointermove", dragDecoration);
    draggedDecoration.removeEventListener("pointerup", stopDragging);

    draggedDecoration = null;
}

function placeDecoration(decoration, x, y) {
    const treeRect = tree.getBoundingClientRect();

    decoration.classList.add("placed");
    decoration.style.position = "absolute";
    decoration.style.left = (x - treeRect.left) + "px";
    decoration.style.top = (y - treeRect.top) + "px";
    decoration.style.zIndex = "10";

    tree.appendChild(decoration);

    placedDecorations++;

    updateProgress();
}

function returnDecoration(decoration) {
    decoration.style.position = "";
    decoration.style.left = "";
    decoration.style.top = "";
    decoration.style.zIndex = "";
}

function updateProgress() {
    if (gameProgress) {
        gameProgress.textContent =
            `Украшено: ${placedDecorations} / ${TOTAL_DECORATIONS}`;
    }

    if (doneButton) {
        doneButton.disabled = placedDecorations < TOTAL_DECORATIONS;
    }
}

// Создание изображения ёлки
function createTreeImage() {
    const canvas = document.createElement("canvas");

    canvas.width = 600;
    canvas.height = 800;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#e9f6ff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = "bold 34px Arial";
    ctx.textAlign = "center";
    ctx.fillStyle = "#14532d";
    ctx.fillText("С Новым 2027 годом!", 300, 65);

    ctx.font = "260px Arial";
    ctx.fillText("🎄", 300, 430);

    const decorations = tree.querySelectorAll(".decoration.placed");

    decorations.forEach(decoration => {
        const treeRect = tree.getBoundingClientRect();
        const rect = decoration.getBoundingClientRect();

        const x = ((rect.left - treeRect.left) / treeRect.width) * 600;
        const y = ((rect.top - treeRect.top) / treeRect.height) * 800;

        ctx.font = "38px Arial";
        ctx.fillText(decoration.textContent, x, y);
    });

    return canvas;
}

// Сохранение ёлки
if (doneButton) {
    doneButton.addEventListener("click", () => {
        if (placedDecorations < TOTAL_DECORATIONS) return;

        const canvas = createTreeImage();
        const link = document.createElement("a");

        link.download = "my-new-year-tree-2027.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    });
}
