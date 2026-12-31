
// =====================================
// НАСТРОЙКИ
// =====================================

const PASSWORD = "2027";
const TOTAL_DECORATIONS = 10;

// =====================================
// ЭКРАНЫ
// =====================================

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

const screenOrder = [
    "password",
    "start",
    "video",
    "wish1",
    "wish2",
    "final",
    "game"
];

// =====================================
// МУЗЫКА И ВИДЕО
// =====================================

const video = document.getElementById("newYearVideo");
const skipButton = document.getElementById("skipButton");
const backgroundMusic = document.getElementById("backgroundMusic");

let videoFinished = false;

// Музыка запускается один раз.
// При переходах между экранами она не останавливается.
function startMusic() {
    backgroundMusic.volume = 0.35;

    if (!backgroundMusic.paused) return;

    const playPromise = backgroundMusic.play();

    if (playPromise !== undefined) {
        playPromise.catch(() => {});
    }
}

// =====================================
// ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ
// =====================================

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

// =====================================
// ФОНОВЫЕ ФОТОГРАФИИ
// =====================================

document.querySelectorAll("[data-photo]").forEach(element => {
    const photo = element.dataset.photo;

    element.style.backgroundImage = `url("media/${photo}")`;
});

// =====================================
// ПАРОЛЬ
// =====================================

let enteredPassword = "";

const passwordIndicator = document.getElementById("passwordIndicator");
const passwordMessage = document.getElementById("passwordMessage");

const passwordDots = passwordIndicator.querySelectorAll("span");

function updatePasswordDisplay() {
    passwordDots.forEach((dot, index) => {
        dot.classList.toggle(
            "active",
            index < enteredPassword.length
        );
    });
}

function checkPassword() {
    if (enteredPassword === PASSWORD) {
        passwordMessage.textContent = "";

        showScreen("start");

        // Музыка начинает играть после правильного пароля
        startMusic();

    } else {
        passwordMessage.textContent = "Неверный пароль";

        enteredPassword = "";
        updatePasswordDisplay();
    }
}

document.querySelectorAll(".keypad button").forEach(button => {
    button.addEventListener("click", () => {
        const key = button.dataset.key;

        passwordMessage.textContent = "";

        if (key === "DEL") {
            enteredPassword = enteredPassword.slice(0, -1);

        } else if (key === "OK") {
            checkPassword();
            return;

        } else if (
            /^[0-9]$/.test(key) &&
            enteredPassword.length < 4
        ) {
            enteredPassword += key;
        }

        updatePasswordDisplay();
    });
});

// =====================================
// НАЧАЛЬНЫЙ ЭКРАН
// =====================================

document.getElementById("continueButton").addEventListener("click", () => {
    openVideo();
});

// =====================================
// ВИДЕО
// =====================================

function openVideo() {
    showScreen("video");

    videoFinished = false;

    skipButton.classList.add("hidden");

    video.currentTime = 0;

    // Фоновую музыку не останавливаем.
    // Видео воспроизводится одновременно с ней.
    video.play().catch(() => {});
}

// Кнопка появляется только после полного окончания видео
video.addEventListener("ended", () => {
    videoFinished = true;
    skipButton.classList.remove("hidden");
});

// Переход к первому пожеланию
skipButton.addEventListener("click", () => {
    if (!videoFinished) return;

    showScreen("wish1");

    // Музыка продолжает играть без перезапуска
});

// =====================================
// ПОЖЕЛАНИЯ И ФИНАЛ
// =====================================

document.getElementById("wish1Button").addEventListener("click", () => {
    showScreen("wish2");
});

document.getElementById("wish2Button").addEventListener("click", () => {
    showScreen("final");
});

document.getElementById("gameButton").addEventListener("click", () => {
    showScreen("game");
});

// =====================================
// КНОПКА НАЗАД
// =====================================

backButton.addEventListener("click", () => {
    const activeScreen = Object.keys(screens).find(key =>
        screens[key].classList.contains("active")
    );

    const currentIndex = screenOrder.indexOf(activeScreen);

    if (currentIndex <= 0) return;

    const previousScreen = screenOrder[currentIndex - 1];

    showScreen(previousScreen);
});

// =====================================
// ИГРА: НАРЯДИ ЁЛКУ
// =====================================

const treeArea = document.getElementById("treeArea");
const tree = treeArea.querySelector(".tree");

const decorationTray = document.getElementById("decorationTray");
const progressLabel = document.getElementById("progressLabel");
const gameInfo = document.getElementById("gameInfo");

const doneButton = document.getElementById("doneButton");
const gameResult = document.getElementById("gameResult");
const saveTreeButton = document.getElementById("saveTreeButton");

const decorationTypes = [
    "🔴",
    "🔵",
    "🟡",
    "🎀",
    "⭐",
    "🎁",
    "🔔",
    "❤️",
    "❄️",
    "✨"
];

let placedDecorations = 0;
let draggedDecoration = null;
let dragOffsetX = 0;
let dragOffsetY = 0;
let gameStarted = false;

// Создание украшений
function startGame() {
    decorationTray.innerHTML = "";
    tree.querySelectorAll(".decoration").forEach(item => item.remove());

    placedDecorations = 0;
    draggedDecoration = null;
    gameStarted = true;

    gameResult.classList.add("hidden");
    doneButton.classList.remove("hidden");
    doneButton.disabled = true;

    gameInfo.textContent = "Перетаскивай украшения на ёлку";

    decorationTypes.forEach((symbol, index) => {
        const decoration = document.createElement("div");

        decoration.className = "decoration";
        decoration.textContent = symbol;
        decoration.dataset.index = index;

        decorationTray.appendChild(decoration);

        decoration.addEventListener("pointerdown", startDragging);
    });

    updateProgress();
}

// Начало перетаскивания
function startDragging(event) {
    if (!gameStarted) return;

    if (event.currentTarget.classList.contains("placed")) return;

    event.preventDefault();

    draggedDecoration = event.currentTarget;

    const rect = draggedDecoration.getBoundingClientRect();

    dragOffsetX = event.clientX - rect.left;
    dragOffsetY = event.clientY - rect.top;

    draggedDecoration.classList.add("dragging");

    draggedDecoration.style.position = "fixed";
    draggedDecoration.style.left = rect.left + "px";
    draggedDecoration.style.top = rect.top + "px";
    draggedDecoration.style.zIndex = "1000";

    document.addEventListener("pointermove", moveDecoration);
    document.addEventListener("pointerup", stopDragging);
}

// Перемещение украшения
function moveDecoration(event) {
    if (!draggedDecoration) return;

    draggedDecoration.style.left =
        (event.clientX - dragOffsetX) + "px";

    draggedDecoration.style.top =
        (event.clientY - dragOffsetY) + "px";
}

// Завершение перетаскивания
function stopDragging(event) {
    if (!draggedDecoration) return;

    document.removeEventListener("pointermove", moveDecoration);
    document.removeEventListener("pointerup", stopDragging);

    const treeRect = treeArea.getBoundingClientRect();

    const insideTree =
        event.clientX >= treeRect.left &&
        event.clientX <= treeRect.right &&
        event.clientY >= treeRect.top &&
        event.clientY <= treeRect.bottom;

    draggedDecoration.classList.remove("dragging");

    if (insideTree) {
        placeDecoration(
            draggedDecoration,
            event.clientX,
            event.clientY
        );
    } else {
        returnDecoration(draggedDecoration);
    }

    draggedDecoration = null;
}

// Размещение украшения на ёлке
function placeDecoration(decoration, x, y) {
    const treeRect = treeArea.getBoundingClientRect();

    const relativeX = x - treeRect.left;
    const relativeY = y - treeRect.top;

    decoration.style.position = "absolute";
    decoration.style.left = relativeX + "px";
    decoration.style.top = relativeY + "px";
    decoration.style.zIndex = "20";

    decoration.classList.add("placed");

    treeArea.appendChild(decoration);

    placedDecorations++;

    updateProgress();
}

// Возврат украшения в лоток
function returnDecoration(decoration) {
    decoration.style.position = "";
    decoration.style.left = "";
    decoration.style.top = "";
    decoration.style.zIndex = "";

    decoration.classList.remove("placed");

    decorationTray.appendChild(decoration);
}

// Обновление прогресса
function updateProgress() {
    progressLabel.textContent =
        `Украшения: ${placedDecorations}/${TOTAL_DECORATIONS}`;

    doneButton.disabled =
        placedDecorations < TOTAL_DECORATIONS;

    if (placedDecorations === TOTAL_DECORATIONS) {
        gameInfo.textContent = "Ёлка готова! Нажми «Готово»";
    } else {
        gameInfo.textContent = "Перетаскивай украшения на ёлку";
    }
}

// Кнопка «Готово»
doneButton.addEventListener("click", () => {
    if (placedDecorations !== TOTAL_DECORATIONS) return;

    gameStarted = false;

    gameResult.classList.remove("hidden");
    doneButton.classList.add("hidden");

    gameInfo.textContent = "Ты украсил(а) ёлку!";
});

// =====================================
// СОХРАНЕНИЕ ИЗОБРАЖЕНИЯ ЁЛКИ
// =====================================

function createTreeImage() {
    const canvas = document.createElement("canvas");

    canvas.width = 700;
    canvas.height = 900;

    const ctx = canvas.getContext("2d");

    // Фон
    const gradient = ctx.createLinearGradient(0, 0, 0, 900);

    gradient.addColorStop(0, "#dff3ff");
    gradient.addColorStop(1, "#ffffff");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 700, 900);

    // Заголовок
    ctx.fillStyle = "#123c57";
    ctx.font = "bold 42px Arial";
    ctx.textAlign = "center";

    ctx.fillText("С Новым 2027 годом!", 350, 85);

    // Ёлка
    ctx.fillStyle = "#176b3a";

    ctx.beginPath();
    ctx.moveTo(350, 150);
    ctx.lineTo(120, 690);
    ctx.lineTo(580, 690);
    ctx.closePath();
    ctx.fill();

    // Ствол
    ctx.fillStyle = "#80502c";
    ctx.fillRect(310, 690, 80, 95);

    // Украшения
    const treeRect = treeArea.getBoundingClientRect();

    tree.querySelectorAll(".decoration.placed").forEach(decoration => {
        const rect = decoration.getBoundingClientRect();

        const x =
            ((rect.left + rect.width / 2 - treeRect.left) /
                treeRect.width) * 700;

        const y =
            ((rect.top + rect.height / 2 - treeRect.top) /
                treeRect.height) * 700 + 100;

        ctx.font = "36px Arial";
        ctx.textAlign = "center";

        ctx.fillText(decoration.textContent, x, y);
    });

    // Звезда
    ctx.fillStyle = "#ffd700";
    ctx.font = "65px Arial";
    ctx.fillText("★", 350, 160);

    // Подпись
    ctx.fillStyle = "#123c57";
    ctx.font = "26px Arial";
    ctx.fillText("Пусть сбываются мечты! ✨", 350, 850);

    return canvas;
}

// Кнопка сохранения
saveTreeButton.addEventListener("click", () => {
    const canvas = createTreeImage();

    const link = document.createElement("a");

    link.download = "my-new-year-tree-2027.png";
    link.href = canvas.toDataURL("image/png");

    link.click();
});
