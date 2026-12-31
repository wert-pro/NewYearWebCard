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
    wish1: document.getElementById("wish1Screen"),
    wish2: document.getElementById("wish2Screen"),
    final: document.getElementById("finalScreen"),
    game: document.getElementById("gameScreen")
};

const backButton = document.getElementById("backButton");

const screenOrder = [
    "password",
    "start",
    "wish1",
    "wish2",
    "final",
    "game"
];

// =====================================
// ФОНОВАЯ МУЗЫКА
// =====================================

const backgroundMusic = document.getElementById("backgroundMusic");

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
// СНЕГ
// =====================================

document.querySelectorAll(".snow").forEach(snowContainer => {
    for (let i = 0; i < 24; i++) {
        const snowflake = document.createElement("span");

        snowflake.className = "snowflake";

        const size = Math.random() * 4 + 2;

        snowflake.style.left = Math.random() * 100 + "%";
        snowflake.style.width = size + "px";
        snowflake.style.height = size + "px";
        snowflake.style.animationDuration =
            (Math.random() * 6 + 5) + "s";

        snowflake.style.animationDelay =
            (Math.random() * 8) + "s";

        snowflake.style.opacity =
            (Math.random() * 0.5 + 0.4);

        snowContainer.appendChild(snowflake);
    }
});

// =====================================
// ПАРОЛЬ
// =====================================

let enteredPassword = "";

const passwordIndicator =
    document.getElementById("passwordIndicator");

const passwordMessage =
    document.getElementById("passwordMessage");

const passwordDots =
    passwordIndicator.querySelectorAll("span");

function updatePasswordDisplay() {
    passwordDots.forEach((dot, index) => {
        dot.classList.toggle(
            "filled",
            index < enteredPassword.length
        );
    });
}

function checkPassword() {
    if (enteredPassword === PASSWORD) {
        passwordMessage.textContent = "";

        showScreen("start");

        // Музыка запускается после правильного пароля.
        // При переходах между экранами она не перезапускается.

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
// НАВИГАЦИЯ
// =====================================

// Начальный экран → первое пожелание

document.getElementById("continueButton").addEventListener("click", () => {
    showScreen("wish1");
});

// Первое пожелание → второе

document.getElementById("wish1Button").addEventListener("click", () => {
    showScreen("wish2");
});

// Второе пожелание → финал

document.getElementById("wish2Button").addEventListener("click", () => {
    showScreen("final");
});

// Финал → игра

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

const decorationTray =
    document.getElementById("decorationTray");

const progressLabel =
    document.getElementById("progressLabel");

const gameInfo =
    document.getElementById("gameInfo");

const doneButton =
    document.getElementById("doneButton");

const gameResult =
    document.getElementById("gameResult");

const saveTreeButton =
    document.getElementById("saveTreeButton");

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

// =====================================
// СОЗДАНИЕ УКРАШЕНИЙ
// =====================================

function startGame() {
    decorationTray.innerHTML = "";

    // Удаляем все украшения с предыдущей игры.

    treeArea.querySelectorAll(".decoration").forEach(item => {
        item.remove();
    });

    placedDecorations = 0;
    draggedDecoration = null;
    gameStarted = true;

    gameResult.classList.add("hidden");

    doneButton.classList.remove("hidden", "ready");
    doneButton.disabled = true;

    gameInfo.textContent = "Перетаскивай украшения на ёлку";

    decorationTypes.forEach((symbol, index) => {
        const decoration = document.createElement("div");

        decoration.className = "decoration";
        decoration.textContent = symbol;
        decoration.dataset.index = index;

        decorationTray.appendChild(decoration);

        decoration.addEventListener(
            "pointerdown",
            startDragging
        );
    });

    updateProgress();
}

// =====================================
// НАЧАЛО ПЕРЕТАСКИВАНИЯ
// =====================================

function startDragging(event) {
    if (!gameStarted) return;

    if (event.currentTarget.classList.contains("placed")) {
        return;
    }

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
    document.addEventListener("pointercancel", cancelDragging);
}

// =====================================
// ПЕРЕМЕЩЕНИЕ УКРАШЕНИЯ
// =====================================

function moveDecoration(event) {
    if (!draggedDecoration) return;

    draggedDecoration.style.left =
        (event.clientX - dragOffsetX) + "px";

    draggedDecoration.style.top =
        (event.clientY - dragOffsetY) + "px";
}

// =====================================
// ЗАВЕРШЕНИЕ ПЕРЕТАСКИВАНИЯ
// =====================================

function stopDragging(event) {
    if (!draggedDecoration) return;

    document.removeEventListener("pointermove", moveDecoration);
    document.removeEventListener("pointerup", stopDragging);
    document.removeEventListener("pointercancel", cancelDragging);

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

function cancelDragging() {
    if (!draggedDecoration) return;

    document.removeEventListener("pointermove", moveDecoration);
    document.removeEventListener("pointerup", stopDragging);
    document.removeEventListener("pointercancel", cancelDragging);

    returnDecoration(draggedDecoration);

    draggedDecoration = null;
}

// =====================================
// РАЗМЕЩЕНИЕ УКРАШЕНИЯ НА ЁЛКЕ
// =====================================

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

// =====================================
// ВОЗВРАТ УКРАШЕНИЯ В ЛОТОК
// =====================================

function returnDecoration(decoration) {
    decoration.style.position = "";
    decoration.style.left = "";
    decoration.style.top = "";
    decoration.style.zIndex = "";

    decoration.classList.remove("dragging", "placed");

    decorationTray.appendChild(decoration);
}

// =====================================
// ОБНОВЛЕНИЕ ПРОГРЕССА
// =====================================

function updateProgress() {
    progressLabel.textContent =
        `Украшения: ${placedDecorations}/${TOTAL_DECORATIONS}`;

    const allPlaced =
        placedDecorations === TOTAL_DECORATIONS;

    doneButton.disabled = !allPlaced;

    doneButton.classList.toggle("ready", allPlaced);

    if (allPlaced) {
        gameInfo.textContent = "Ёлка готова! Нажми «Готово»";
    } else {
        gameInfo.textContent = "Перетаскивай украшения на ёлку";
    }
}

// =====================================
// КНОПКА «ГОТОВО»
// =====================================

doneButton.addEventListener("click", () => {
    if (placedDecorations !== TOTAL_DECORATIONS) {
        return;
    }

    gameStarted = false;

    gameResult.classList.remove("hidden");
    doneButton.classList.add("hidden");

    gameInfo.textContent = "Ты украсил(а) ёлку!";
});

// =====================================
// СОЗДАНИЕ ИЗОБРАЖЕНИЯ ЁЛКИ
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

    function drawTreeLayer(top, bottom, width) {
        ctx.fillStyle = "#176b3a";

        ctx.beginPath();
        ctx.moveTo(350, top);
        ctx.lineTo(350 - width / 2, bottom);
        ctx.lineTo(350 + width / 2, bottom);
        ctx.closePath();

        ctx.fill();
    }

    drawTreeLayer(150, 400, 220);
    drawTreeLayer(260, 530, 330);
    drawTreeLayer(370, 650, 430);
    drawTreeLayer(480, 700, 500);

    // Ствол

    ctx.fillStyle = "#80502c";
    ctx.fillRect(310, 690, 80, 95);

    // Украшения

    const treeRect = treeArea.getBoundingClientRect();

    treeArea.querySelectorAll(".decoration.placed").forEach(decoration => {
        const rect = decoration.getBoundingClientRect();

        const x =
            ((rect.left + rect.width / 2 - treeRect.left) /
                treeRect.width) * 700;

        const y =
            ((rect.top + rect.height / 2 - treeRect.top) /
                treeRect.height) * 550 + 150;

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

// =====================================
// КНОПКА СОХРАНЕНИЯ
// =====================================

saveTreeButton.addEventListener("click", () => {
    const canvas = createTreeImage();

    const link = document.createElement("a");

    link.download = "my-new-year-tree-2027.png";
    link.href = canvas.toDataURL("image/png");

    link.click();
});
