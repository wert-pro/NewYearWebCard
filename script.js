
const CORRECT_PASSWORD = "2027";

const screens = {
    password: document.getElementById("passwordScreen"),
    start: document.getElementById("startScreen"),
    wish1: document.getElementById("wish1Screen"),
    wish2: document.getElementById("wish2Screen"),
    final: document.getElementById("finalScreen"),
    game: document.getElementById("gameScreen")
};

const passwordIndicator = document.getElementById("passwordIndicator");
const passwordKeypad = document.getElementById("keypad");
const passwordMessage = document.getElementById("passwordMessage");
const backgroundMusic = document.getElementById("backgroundMusic");

const continueButton = document.getElementById("continueButton");
const wish1Button = document.getElementById("wish1Button");
const wish2Button = document.getElementById("wish2Button");
const gameButton = document.getElementById("gameButton");

const treeArea = document.getElementById("treeArea");
const decorationTray = document.getElementById("decorationTray");
const progressLabel = document.getElementById("progressLabel");
const doneButton = document.getElementById("doneButton");
const gameResult = document.getElementById("gameResult");
const saveTreeButton = document.getElementById("saveTreeButton");

let enteredPassword = "";
let gameStarted = false;
let passwordCheckTimer = null;

const decorations = ["🔴", "🟡", "🔵", "🟣", "⭐", "🎀", "🟢", "❄️", "🧡", "💗"];
const totalDecorations = decorations.length;

// ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ
function showScreen(screenName) {
    Object.values(screens).forEach(screen => {
        if (screen) screen.classList.remove("active");
    });

    if (screens[screenName]) {
        screens[screenName].classList.add("active");
    }

    if (screenName === "game" && !gameStarted) {
        startGame();
        gameStarted = true;
    }
}

// ПАРОЛЬ
function updatePasswordIndicator() {
    if (!passwordIndicator) return;

    const dots = passwordIndicator.querySelectorAll("span");

    dots.forEach((dot, index) => {
        dot.classList.toggle("filled", index < enteredPassword.length);
    });
}

function resetPassword() {
    enteredPassword = "";
    updatePasswordIndicator();
}

function checkPassword() {
    passwordCheckTimer = null;

    if (enteredPassword === CORRECT_PASSWORD) {
        if (passwordMessage) {
            passwordMessage.textContent = "";
        }

        showScreen("start");

        if (backgroundMusic) {
            backgroundMusic.volume = 0.35;
            backgroundMusic.play().catch(() => {});
        }
    } else {
        resetPassword();

        if (passwordIndicator) {
            passwordIndicator.classList.add("wrong");

            setTimeout(() => {
                passwordIndicator.classList.remove("wrong");
            }, 500);
        }

        if (passwordMessage) {
            passwordMessage.textContent = "Неверный пароль";

            setTimeout(() => {
                passwordMessage.textContent = "";
            }, 1500);
        }
    }
}

// ОБРАБОТКА КНОПОК ПАРОЛЯ
if (passwordKeypad) {
    passwordKeypad.querySelectorAll("button").forEach(button => {
        button.addEventListener("click", event => {
            event.preventDefault();

            if (passwordCheckTimer !== null) {
                clearTimeout(passwordCheckTimer);
                passwordCheckTimer = null;
            }

            const number = button.getAttribute("data-number");
            const action = button.getAttribute("data-action");

            if (action === "clear") {
                resetPassword();
                return;
            }

            if (action === "delete") {
                enteredPassword = enteredPassword.slice(0, -1);
                updatePasswordIndicator();
                return;
            }

            if (number !== null) {
                if (!/^\d$/.test(number)) return;
                if (enteredPassword.length >= 4) return;

                enteredPassword += number;
                updatePasswordIndicator();

                if (enteredPassword.length === 4) {
                    passwordCheckTimer = setTimeout(checkPassword, 200);
                }
            }
        });
    });
} else {
    console.error("Ошибка: не найдена клавиатура с id keypad");
}

// НАВИГАЦИЯ
if (continueButton) {
    continueButton.addEventListener("click", () => showScreen("wish1"));
}

if (wish1Button) {
    wish1Button.addEventListener("click", () => showScreen("wish2"));
}

if (wish2Button) {
    wish2Button.addEventListener("click", () => showScreen("final"));
}

if (gameButton) {
    gameButton.addEventListener("click", () => showScreen("game"));
}

// КНОПКИ НАЗАД
document.querySelectorAll("[data-back]").forEach(button => {
    button.addEventListener("click", () => {
        const target = button.dataset.back;

        if (target && screens[target]) {
            showScreen(target);
        }
    });
});

// СНЕГ
function createSnow() {
    document.querySelectorAll(".snowflake").forEach(snowflake => {
        snowflake.remove();
    });

    Object.values(screens).forEach(screen => {
        if (!screen) return;

        for (let i = 0; i < 45; i++) {
            const snowflake = document.createElement("div");

            snowflake.className = "snowflake";
            snowflake.textContent = "❄";

            snowflake.style.left = Math.random() * 100 + "%";
            snowflake.style.animationDuration = (5 + Math.random() * 8) + "s";
            snowflake.style.animationDelay = (Math.random() * 8) + "s";
            snowflake.style.fontSize = (8 + Math.random() * 13) + "px";

            screen.appendChild(snowflake);
        }
    });
}

createSnow();

// ИГРА С ЁЛКОЙ
function startGame() {
    if (!decorationTray || !treeArea) return;

    decorationTray.innerHTML = "";

    if (gameResult) {
        gameResult.classList.add("hidden");
        gameResult.style.display = "";
    }

    if (doneButton) {
        doneButton.disabled = true;
        doneButton.style.display = "";
    }

    if (saveTreeButton) {
        saveTreeButton.style.display = "none";
    }

    decorations.forEach((emoji, index) => {
        const decoration = document.createElement("div");

        decoration.className = "decoration";
        decoration.textContent = emoji;
        decoration.draggable = false;
        decoration.dataset.index = index;

        decorationTray.appendChild(decoration);

        addDragEvents(decoration);
    });

    updateProgress();
}

// ПЕРЕТАСКИВАНИЕ ИГРУШЕК
function addDragEvents(decoration) {
    let dragging = false;
    let pointerOffsetX = 0;
    let pointerOffsetY = 0;

    decoration.addEventListener("pointerdown", event => {
        if (decoration.classList.contains("placed")) return;

        dragging = true;
        decoration.classList.add("dragging");

        const rect = decoration.getBoundingClientRect();

        pointerOffsetX = event.clientX - rect.left;
        pointerOffsetY = event.clientY - rect.top;

        decoration.setPointerCapture(event.pointerId);

        decoration.style.position = "fixed";
        decoration.style.left = rect.left + "px";
        decoration.style.top = rect.top + "px";
        decoration.style.zIndex = "1000";
    });

    decoration.addEventListener("pointermove", event => {
        if (!dragging) return;

        decoration.style.left = event.clientX - pointerOffsetX + "px";
        decoration.style.top = event.clientY - pointerOffsetY + "px";
    });

    decoration.addEventListener("pointerup", event => {
        if (!dragging) return;

        dragging = false;
        decoration.classList.remove("dragging");

        const treeRect = treeArea.getBoundingClientRect();

        const insideTree =
            event.clientX >= treeRect.left &&
            event.clientX <= treeRect.right &&
            event.clientY >= treeRect.top &&
            event.clientY <= treeRect.bottom;

        if (insideTree) {
            const x = event.clientX - treeRect.left;
            const y = event.clientY - treeRect.top;

            decoration.classList.add("placed");
            decoration.style.position = "absolute";
            decoration.style.left = x + "px";
            decoration.style.top = y + "px";
            decoration.style.transform = "translate(-50%, -50%)";
            decoration.style.zIndex = "5";

            treeArea.appendChild(decoration);

            updateProgress();
        } else {
            decoration.style.position = "";
            decoration.style.left = "";
            decoration.style.top = "";
            decoration.style.zIndex = "";
        }
    });

    decoration.addEventListener("pointercancel", () => {
        if (!dragging) return;

        dragging = false;
        decoration.classList.remove("dragging");

        decoration.style.position = "";
        decoration.style.left = "";
        decoration.style.top = "";
        decoration.style.zIndex = "";
    });
}

// ПРОГРЕСС ИГРЫ
function updateProgress() {
    if (!treeArea || !progressLabel || !doneButton) return;

    const placed = treeArea.querySelectorAll(".decoration.placed").length;

    progressLabel.textContent = `Украшено: ${placed} / ${totalDecorations}`;

    doneButton.disabled = placed !== totalDecorations;

    if (placed === totalDecorations) {
        doneButton.classList.add("ready");
    } else {
        doneButton.classList.remove("ready");
    }
}

// ЗАВЕРШЕНИЕ ИГРЫ
if (doneButton) {
    doneButton.addEventListener("click", () => {
        if (!treeArea) return;

        const placed = treeArea.querySelectorAll(".decoration.placed").length;

        if (placed !== totalDecorations) return;

        if (gameResult) {
            gameResult.classList.remove("hidden");
            gameResult.style.display = "block";
        }

        doneButton.style.display = "none";

        if (saveTreeButton) {
            saveTreeButton.style.display = "inline-block";
        }
    });
}

// СОХРАНЕНИЕ ЁЛКИ
if (saveTreeButton) {
    saveTreeButton.addEventListener("click", () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.width = 700;
        canvas.height = 850;

        ctx.fillStyle = "#06243a";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const layers = [
            { top: 90, width: 220, height: 230 },
            { top: 220, width: 340, height: 260 },
            { top: 380, width: 460, height: 270 },
            { top: 540, width: 580, height: 230 }
        ];

        layers.forEach(layer => {
            ctx.fillStyle = "#08713b";
            ctx.beginPath();
            ctx.moveTo(350, layer.top);
            ctx.lineTo(350 - layer.width / 2, layer.top + layer.height);
            ctx.lineTo(350 + layer.width / 2, layer.top + layer.height);
            ctx.closePath();
            ctx.fill();
        });

        // Ствол
        ctx.fillStyle = "#704323";
        ctx.fillRect(320, 650, 60, 115);

        // Снежное основание
        ctx.fillStyle = "#d7edfa";
        ctx.beginPath();
        ctx.ellipse(350, 770, 290, 25, 0, 0, Math.PI * 2);
        ctx.fill();

        // Звезда
        ctx.font = "65px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#ffcf39";
        ctx.fillText("★", 350, 100);

        // Украшения
        const placedDecorations = treeArea.querySelectorAll(".decoration.placed");
        const rect = treeArea.getBoundingClientRect();

        placedDecorations.forEach(decoration => {
            const x = parseFloat(decoration.style.left) / rect.width * 700;
            const y = parseFloat(decoration.style.top) / rect.height * 680;

            ctx.font = "34px Arial";
            ctx.textAlign = "center";
            ctx.fillText(decoration.textContent, x, y + 100);
        });

        // Надпись
        ctx.fillStyle = "white";
        ctx.font = "bold 30px Arial";
        ctx.textAlign = "center";
        ctx.fillText("С Новым 2027 годом!", 350, 825);

        const link = document.createElement("a");
        link.download = "my-christmas-tree.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    });
}
