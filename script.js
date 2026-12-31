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
const passwordMessage = document.getElementById("passwordMessage");
const keypad = document.getElementById("keypad");
const backgroundMusic = document.getElementById("backgroundMusic");

const continueButton = document.getElementById("continueButton");
const wish1Button = document.getElementById("wish1Button");
const wish2Button = document.getElementById("wish2Button");
const gameButton = document.getElementById("gameButton");

const tree = document.getElementById("tree");
const decorationTray = document.getElementById("decorationTray");
const progressLabel = document.getElementById("progressLabel");
const doneButton = document.getElementById("doneButton");
const gameResult = document.getElementById("gameResult");
const saveTreeButton = document.getElementById("saveTreeButton");

let enteredPassword = "";
let gameStarted = false;

const decorations = [
    "🔴", "🟡", "🔵", "🟣", "⭐",
    "🎀", "🟢", "❄️", "🧡", "💗"
];

const totalDecorations = decorations.length;
let placedDecorations = 0;

// Переключение экранов

function showScreen(screenName) {
    Object.values(screens).forEach(screen => {
        if (screen) {
            screen.classList.remove("active");
        }
    });

    if (screens[screenName]) {
        screens[screenName].classList.add("active");
    }

    if (screenName === "game" && !gameStarted) {
        startGame();
        gameStarted = true;
    }
}

// Пароль

function updatePasswordIndicator() {
    const dots = passwordIndicator.querySelectorAll("span");

    dots.forEach((dot, index) => {
        dot.classList.toggle(
            "filled",
            index < enteredPassword.length
        );
    });
}

function checkPassword() {
    if (enteredPassword.length !== 4) {
        passwordMessage.textContent = "Введи 4 цифры";
        return;
    }

    if (enteredPassword === CORRECT_PASSWORD) {
        passwordMessage.textContent = "";
        showScreen("start");

        if (backgroundMusic) {
            backgroundMusic.volume = 0.35;
            backgroundMusic.play().catch(() => {});
        }
    } else {
        passwordMessage.textContent = "Неверный пароль";

        enteredPassword = "";
        updatePasswordIndicator();

        passwordIndicator.classList.add("wrong");

        setTimeout(() => {
            passwordIndicator.classList.remove("wrong");
        }, 500);
    }
}

// Обработчик цифровой клавиатуры

keypad.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
        const action = button.dataset.action;
        const number = button.dataset.number;

        // Очистить все цифры
        if (action === "clear") {
            enteredPassword = "";
            passwordMessage.textContent = "";
            updatePasswordIndicator();
            return;
        }

        // Проверить пароль по галочке
        if (action === "check") {
            checkPassword();
            return;
        }

        // Ввести цифру
        if (number !== undefined) {
            if (enteredPassword.length < 4) {
                enteredPassword += number;
                passwordMessage.textContent = "";
                updatePasswordIndicator();
            }
        }
    });
});

// Навигация

continueButton.addEventListener("click", () => {
    showScreen("wish1");
});

wish1Button.addEventListener("click", () => {
    showScreen("wish2");
});

wish2Button.addEventListener("click", () => {
    showScreen("final");
});

gameButton.addEventListener("click", () => {
    showScreen("game");
});

document.querySelectorAll("[data-back]").forEach(button => {
    button.addEventListener("click", () => {
        showScreen(button.dataset.back);
    });
});

// Снег

const snow = document.getElementById("snow");

function createSnowflake() {
    const flake = document.createElement("div");

    flake.className = "snowflake";
    flake.textContent = "❄";

    flake.style.left = Math.random() * 100 + "%";
    flake.style.animationDuration = (5 + Math.random() * 7) + "s";
    flake.style.opacity = 0.4 + Math.random() * 0.6;
    flake.style.fontSize = (10 + Math.random() * 15) + "px";

    snow.appendChild(flake);

    setTimeout(() => {
        flake.remove();
    }, 12000);
}

setInterval(createSnowflake, 250);

// Игра

function startGame() {
    decorationTray.innerHTML = "";

    tree.querySelectorAll(".decoration").forEach(item => {
        item.remove();
    });

    placedDecorations = 0;
    updateProgress();

    gameResult.classList.add("hidden");
    doneButton.style.display = "block";

    decorations.forEach((emoji, index) => {
        const decoration = document.createElement("div");

        decoration.className = "decoration";
        decoration.textContent = emoji;
        decoration.draggable = false;
        decoration.dataset.index = index;

        decorationTray.appendChild(decoration);

        addDragEvents(decoration);
    });
}

function updateProgress() {
    progressLabel.textContent =
        `Украшено: ${placedDecorations} из ${totalDecorations}`;
}

// Перетаскивание игрушек

function addDragEvents(decoration) {
    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    decoration.addEventListener("pointerdown", event => {
        if (decoration.classList.contains("placed")) {
            return;
        }

        dragging = true;

        const rect = decoration.getBoundingClientRect();

        offsetX = event.clientX - rect.left;
        offsetY = event.clientY - rect.top;

        decoration.classList.add("dragging");

        decoration.style.left = rect.left + "px";
        decoration.style.top = rect.top + "px";

        document.body.appendChild(decoration);

        decoration.setPointerCapture(event.pointerId);
    });

    decoration.addEventListener("pointermove", event => {
        if (!dragging) {
            return;
        }

        decoration.style.left =
            (event.clientX - offsetX) + "px";

        decoration.style.top =
            (event.clientY - offsetY) + "px";
    });

    decoration.addEventListener("pointerup", event => {
        if (!dragging) {
            return;
        }

        dragging = false;

        const treeRect = tree.getBoundingClientRect();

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

            decoration.style.left = (x - 14) + "px";
            decoration.style.top = (y - 14) + "px";

            tree.appendChild(decoration);

            placedDecorations++;
            updateProgress();
        } else {
            decoration.style.left = "";
            decoration.style.top = "";

            decorationTray.appendChild(decoration);
        }
    });

    decoration.addEventListener("pointercancel", () => {
        if (!dragging) {
            return;
        }

        dragging = false;

        decoration.classList.remove("dragging");

        decoration.style.left = "";
        decoration.style.top = "";

        decorationTray.appendChild(decoration);
    });
}

// Кнопка «Готово»

doneButton.addEventListener("click", () => {
    if (placedDecorations === totalDecorations) {
        gameResult.classList.remove("hidden");
        doneButton.style.display = "none";
    } else {
        document.getElementById("gameInfo").textContent =
            "Размести все игрушки на ёлке! 🎄";
    }
});

// Сохранение ёлки

saveTreeButton.addEventListener("click", () => {
    const treeRect = tree.getBoundingClientRect();

    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 700;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#123b5b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#087a3c";

    ctx.beginPath();
    ctx.moveTo(300, 70);
    ctx.lineTo(90, 530);
    ctx.lineTo(510, 530);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#75421f";
    ctx.fillRect(260, 530, 80, 100);

    ctx.fillStyle = "gold";
    ctx.font = "65px Arial";
    ctx.textAlign = "center";
    ctx.fillText("★", 300, 75);

    const placed = tree.querySelectorAll(".decoration");

    placed.forEach(decoration => {
        const rect = decoration.getBoundingClientRect();

        const x =
            ((rect.left + rect.width / 2 - treeRect.left) /
            treeRect.width) * 600;

        const y =
            ((rect.top + rect.height / 2 - treeRect.top) /
            treeRect.height) * 700;

        ctx.font = "35px Arial";
        ctx.fillText(decoration.textContent, x, y);
    });

    const link = document.createElement("a");

    link.download = "my-christmas-tree.png";
    link.href = canvas.toDataURL("image/png");

    link.click();
});
