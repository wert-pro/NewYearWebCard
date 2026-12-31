
// ===============================
// НАСТРОЙКИ
// ===============================

const CORRECT_PASSWORD = "2027";

const screens = {
    password: document.getElementById("passwordScreen"),
    start: document.getElementById("startScreen"),
    wish1: document.getElementById("wish1Screen"),
    wish2: document.getElementById("wish2Screen"),
    final: document.getElementById("finalScreen"),
    game: document.getElementById("gameScreen")
};

const music = document.getElementById("backgroundMusic");

let enteredPassword = "";
let gameStarted = false;

function showScreen(name) {
    Object.values(screens).forEach(screen => {
        screen.classList.remove("active");
    });

    screens[name].classList.add("active");

    if (name === "game" && !gameStarted) {
        startGame();
        gameStarted = true;
    }
}

// ===============================
// ПАРОЛЬ
// ===============================

const keypad = document.getElementById("keypad");
const passwordMessage = document.getElementById("passwordMessage");
const indicators = document.querySelectorAll("#passwordIndicator span");

function updatePasswordIndicator() {
    indicators.forEach((indicator, index) => {
        indicator.classList.toggle("filled", index < enteredPassword.length);
    });
}

function clearPassword() {
    enteredPassword = "";
    updatePasswordIndicator();
}

function checkPassword() {
    if (enteredPassword === CORRECT_PASSWORD) {
        passwordMessage.textContent = "";

        music.play().catch(() => {
            console.log("Браузер заблокировал автоматическое воспроизведение музыки.");
        });

        showScreen("start");
    } else {
        passwordMessage.textContent = "Неверный пароль. Попробуй ещё раз!";
        clearPassword();
    }
}

keypad.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.number !== undefined) {
        if (enteredPassword.length < 4) {
            enteredPassword += button.dataset.number;
            updatePasswordIndicator();

            if (enteredPassword.length === 4) {
                setTimeout(checkPassword, 250);
            }
        }
    }

    if (button.dataset.action === "clear") {
        clearPassword();
        passwordMessage.textContent = "";
    }

    if (button.dataset.action === "delete") {
        enteredPassword = enteredPassword.slice(0, -1);
        updatePasswordIndicator();
        passwordMessage.textContent = "";
    }
});

// ===============================
// ПЕРЕХОДЫ МЕЖДУ ЭКРАНАМИ
// ===============================

document.getElementById("continueButton").addEventListener("click", () => {
    showScreen("wish1");
});

document.getElementById("wish1Button").addEventListener("click", () => {
    showScreen("wish2");
});

document.getElementById("wish2Button").addEventListener("click", () => {
    showScreen("final");
});

document.getElementById("gameButton").addEventListener("click", () => {
    showScreen("game");
});

document.querySelectorAll("[data-back]").forEach(button => {
    button.addEventListener("click", () => {
        showScreen(button.dataset.back);
    });
});

// ===============================
// СНЕГ
// ===============================

function createSnow() {
    const snow = document.getElementById("snow");

    for (let i = 0; i < 45; i++) {
        const flake = document.createElement("div");

        flake.className = "snowflake";
        flake.style.left = Math.random() * 100 + "%";

        const size = Math.random() * 4 + 3;
        flake.style.width = size + "px";
        flake.style.height = size + "px";

        flake.style.animationDuration = (Math.random() * 6 + 5) + "s";
        flake.style.animationDelay = (Math.random() * 8) + "s";

        snow.appendChild(flake);
    }
}

createSnow();

// ===============================
// ИГРА С ЁЛКОЙ
// ===============================

const treeArea = document.getElementById("treeArea");
const decorationTray = document.getElementById("decorationTray");
const progressLabel = document.getElementById("progressLabel");
const doneButton = document.getElementById("doneButton");
const gameResult = document.getElementById("gameResult");
const saveTreeButton = document.getElementById("saveTreeButton");

const decorationEmojis = [
    "🔴", "🟡", "🔵", "🟣", "⭐",
    "🎀", "🟢", "🧡", "💎", "❄️"
];

let placedCount = 0;
let activeDecoration = null;
let pointerOffsetX = 0;
let pointerOffsetY = 0;

function startGame() {
    decorationTray.innerHTML = "";
    treeArea.querySelectorAll(".decoration").forEach(item => item.remove());

    placedCount = 0;
    activeDecoration = null;

    gameResult.classList.add("hidden");
    doneButton.classList.remove("ready");

    decorationEmojis.forEach((emoji, index) => {
        const decoration = document.createElement("div");

        decoration.className = "decoration";
        decoration.textContent = emoji;
        decoration.dataset.index = index;

        decorationTray.appendChild(decoration);
    });

    updateProgress();
}

function updateProgress() {
    progressLabel.textContent = `Украшено: ${placedCount} из 10`;

    if (placedCount === 10) {
        doneButton.classList.add("ready");
    } else {
        doneButton.classList.remove("ready");
    }
}

// ===============================
// ПЕРЕТАСКИВАНИЕ ИГРУШЕК
// ===============================

function moveDecoration(event) {
    if (!activeDecoration) return;

    activeDecoration.style.left =
        (event.clientX - pointerOffsetX) + "px";

    activeDecoration.style.top =
        (event.clientY - pointerOffsetY) + "px";
}

function beginDrag(event) {
    const decoration = event.target.closest(".decoration");

    if (!decoration || activeDecoration) return;

    event.preventDefault();

    activeDecoration = decoration;

    const rect = decoration.getBoundingClientRect();

    pointerOffsetX = event.clientX - rect.left;
    pointerOffsetY = event.clientY - rect.top;

    decoration.classList.add("dragging");

    decoration.style.position = "fixed";
    decoration.style.left = rect.left + "px";
    decoration.style.top = rect.top + "px";

    document.body.appendChild(decoration);

    decoration.setPointerCapture?.(event.pointerId);
}

function finishDrag(event) {
    if (!activeDecoration) return;

    const decoration = activeDecoration;
    const treeRect = treeArea.getBoundingClientRect();

    const insideTree =
        event.clientX >= treeRect.left &&
        event.clientX <= treeRect.right &&
        event.clientY >= treeRect.top &&
        event.clientY <= treeRect.bottom;

    decoration.classList.remove("dragging");

    if (insideTree) {
        const x = event.clientX - treeRect.left;
        const y = event.clientY - treeRect.top;

        decoration.classList.add("placed");
        decoration.style.position = "absolute";
        decoration.style.left = x + "px";
        decoration.style.top = y + "px";

        treeArea.appendChild(decoration);

        placedCount = treeArea.querySelectorAll(".decoration.placed").length;
        updateProgress();
    } else if (decoration.classList.contains("placed")) {
        const trayRect = decorationTray.getBoundingClientRect();

        if (
            event.clientX >= trayRect.left &&
            event.clientX <= trayRect.right &&
            event.clientY >= trayRect.top &&
            event.clientY <= trayRect.bottom
        ) {
            decoration.classList.remove("placed");
            decoration.removeAttribute("style");
            decorationTray.appendChild(decoration);

            placedCount = treeArea.querySelectorAll(".decoration.placed").length;
            updateProgress();
        } else {
            const x = Math.max(0, Math.min(treeRect.width, event.clientX - treeRect.left));
            const y = Math.max(0, Math.min(treeRect.height, event.clientY - treeRect.top));

            decoration.style.position = "absolute";
            decoration.style.left = x + "px";
            decoration.style.top = y + "px";
            treeArea.appendChild(decoration);
        }
    } else {
        decoration.classList.remove("placed");
        decoration.removeAttribute("style");
        decorationTray.appendChild(decoration);
    }

    activeDecoration = null;
}

document.addEventListener("pointerdown", beginDrag);
document.addEventListener("pointermove", moveDecoration);
document.addEventListener("pointerup", finishDrag);
document.addEventListener("pointercancel", finishDrag);

// ===============================
// ЗАВЕРШЕНИЕ ИГРЫ
// ===============================

doneButton.addEventListener("click", () => {
    if (placedCount !== 10) return;

    gameResult.classList.remove("hidden");
});

// ===============================
// СОХРАНЕНИЕ ЁЛКИ
// ===============================

saveTreeButton.addEventListener("click", () => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = 700;
    canvas.height = 850;

    ctx.fillStyle = "#06243a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Снег под ёлкой
    ctx.fillStyle = "#d7edfa";
    ctx.beginPath();
    ctx.ellipse(350, 770, 290, 25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ствол
    ctx.fillStyle = "#704323";
    ctx.fillRect(320, 680, 60, 90);

    // Ярусы ёлки
    const layers = [
        { top: 90, width: 220, height: 230 },
        { top: 220, width: 340, height: 260 },
        { top: 380, width: 460, height: 270 },
        { top: 540, width: 580, height: 230 }
    ];

    ctx.fillStyle = "#08713b";

    layers.forEach(layer => {
        ctx.beginPath();
        ctx.moveTo(350, layer.top);
        ctx.lineTo(350 - layer.width / 2, layer.top + layer.height);
        ctx.lineTo(350 + layer.width / 2, layer.top + layer.height);
        ctx.closePath();
        ctx.fill();
    });

    // Звезда
    ctx.font = "65px Arial";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffcf39";
    ctx.fillText("★", 350, 100);

    // Украшения
    const decorations = treeArea.querySelectorAll(".decoration.placed");
    const rect = treeArea.getBoundingClientRect();

    decorations.forEach(decoration => {
        const x = parseFloat(decoration.style.left) / rect.width * 700;
        const y = parseFloat(decoration.style.top) / rect.height * 680;

        ctx.font = "34px Arial";
        ctx.fillText(decoration.textContent, x, y + 100);
    });

    // Надпись
    ctx.fillStyle = "white";
    ctx.font = "bold 30px Arial";
    ctx.fillText("С Новым 2027 годом!", 350, 825);

    const link = document.createElement("a");
    link.download = "my-christmas-tree.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
});
