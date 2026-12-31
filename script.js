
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

let enteredPassword = "";
let videoTimer = null;
let placedCount = 0;
let decorations = [];
let currentDrag = null;

const music = document.getElementById("backgroundMusic");
const video = document.getElementById("newYearVideo");

const indicator = document.getElementById("passwordIndicator");
const passwordMessage = document.getElementById("passwordMessage");

const tray = document.getElementById("decorationTray");
const treeArea = document.getElementById("treeArea");
const gameInfo = document.getElementById("gameInfo");
const progressLabel = document.getElementById("progressLabel");
const gameResult = document.getElementById("gameResult");
const doneButton = document.getElementById("doneButton");

const skipButton = document.getElementById("skipButton");

// ------------------------------------------
// ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ
// ------------------------------------------

// История экранов для кнопки «Назад»
let screenHistory = [];
let gameInitialized = false;

function showScreen(name, fromBack = false) {
    // Запоминаем предыдущий экран
    if (!fromBack) {
        const currentScreen = Object.keys(screens).find(
            key => screens[key].classList.contains("active")
        );

        if (currentScreen && currentScreen !== name) {
            screenHistory.push(currentScreen);
        }
    }

    Object.values(screens).forEach(screen => {
        screen.classList.remove("active");
    });

    screens[name].classList.add("active");

    if (name !== "video") {
        video.pause();
        clearTimeout(videoTimer);
    }

    // Игра создаётся только при первом входе,
    // поэтому возвращение назад не стирает украшения
    if (name === "game" && !gameInitialized) {
        startGame();
        gameInitialized = true;
    }
}

// ------------------------------------------
// ФОНОВЫЕ ФОТОГРАФИИ
// ------------------------------------------

document.querySelectorAll(".photo-screen").forEach(screen => {
    const photo = screen.dataset.photo;
    screen.style.backgroundImage = `url("media/${photo}")`;
});

// ------------------------------------------
// ПАДАЮЩИЙ СНЕГ
// ------------------------------------------

function createSnow() {
    document.querySelectorAll(".snow").forEach(container => {
        container.innerHTML = "";

        for (let i = 0; i < 45; i++) {
            const flake = document.createElement("span");
            flake.className = "snowflake";

            const size = 2 + Math.random() * 4;

            flake.style.left = `${Math.random() * 100}%`;
            flake.style.width = `${size}px`;
            flake.style.height = `${size}px`;
            flake.style.animationDuration =
                `${6 + Math.random() * 9}s`;
            flake.style.animationDelay =
                `${-Math.random() * 12}s`;

            container.appendChild(flake);
        }
    });
}

createSnow();

// ------------------------------------------
// ПАРОЛЬ
// ------------------------------------------

function updateIndicator() {
    [...indicator.children].forEach((dot, index) => {
        dot.classList.toggle(
            "filled",
            index < enteredPassword.length
        );
    });
}

function pressKey(key) {
    if (key === "DEL") {
        enteredPassword = enteredPassword.slice(0, -1);
        passwordMessage.textContent = "";
    } else if (key === "OK") {
        checkPassword();
        return;
    } else if (enteredPassword.length < 4) {
        enteredPassword += key;
        passwordMessage.textContent = "";
    }

    updateIndicator();
}

function checkPassword() {
    if (enteredPassword === PASSWORD) {
        passwordMessage.textContent = "";

        music.volume = 0.5;
        music.play().catch(() => {});

        showScreen("start");
    } else {
        passwordMessage.textContent = "Неверный пароль";
        enteredPassword = "";
        updateIndicator();
    }
}

document.querySelectorAll("[data-key]").forEach(button => {
    button.addEventListener("click", () => {
        pressKey(button.dataset.key);
    });
});

// ------------------------------------------
// СТАРТОВЫЙ ЭКРАН
// ------------------------------------------

document.getElementById("continueButton").addEventListener("click", () => {
    openVideo();
});

// ------------------------------------------
// ВИДЕО
// ------------------------------------------

function openVideo() {
    showScreen("video");

    skipButton.classList.add("hidden");
    video.currentTime = 0;

    video.play().catch(() => {
        skipButton.classList.remove("hidden");
    });

    clearTimeout(videoTimer);

    videoTimer = setTimeout(() => {
        if (screens.video.classList.contains("active")) {
            skipButton.classList.remove("hidden");
        }
    }, 5000);
}

function finishVideo() {
    clearTimeout(videoTimer);
    video.pause();
    showScreen("wish1");
}

skipButton.addEventListener("click", finishVideo);
video.addEventListener("ended", finishVideo);

// ------------------------------------------
// ПОЗДРАВЛЕНИЯ
// ------------------------------------------

document.getElementById("wish1Button").addEventListener("click", () => {
    showScreen("wish2");
});

document.getElementById("wish2Button").addEventListener("click", () => {
    showScreen("final");
});

document.getElementById("gameButton").addEventListener("click", () => {
    showScreen("game");
});

// ------------------------------------------
// СОЗДАНИЕ ИГРЫ
// ------------------------------------------

const decorationData = [
    "🔴",
    "🟡",
    "🔵",
    "🟣",
    "🟢",
    "❄️",
    "💎",
    "🧦",
    "🎀",
    "⭐"
];

function startGame() {
    placedCount = 0;
    decorations = [];
    currentDrag = null;

    tray.innerHTML = "";

    treeArea.querySelectorAll(".decoration").forEach(item => {
        item.remove();
    });

    gameResult.classList.add("hidden");

    doneButton.classList.remove("ready");
    doneButton.disabled = false;
    doneButton.style.opacity = "1";

    gameInfo.textContent = "Перетащи все 10 украшений на ёлку";
    progressLabel.textContent = "Украшения: 0/10";

    decorationData.forEach((symbol, index) => {
        const item = document.createElement("div");

        item.className = "decoration";
        item.textContent = symbol;
        item.dataset.index = index;
        item.dataset.placed = "false";

        tray.appendChild(item);
        decorations.push(item);

        makeDraggable(item);
    });
}

// ------------------------------------------
// НАЧАЛО ПЕРЕТАСКИВАНИЯ
// ------------------------------------------

function makeDraggable(item) {
    item.addEventListener("pointerdown", event => {
        if (doneButton.disabled || currentDrag) {
            return;
        }

        event.preventDefault();

        const rect = item.getBoundingClientRect();

        currentDrag = {
            item: item,
            pointerId: event.pointerId,

            // Точка, за которую пользователь схватил игрушку
            grabX: event.clientX - rect.left,
            grabY: event.clientY - rect.top,

            // Сохраняем исходное место
            originalParent: item.parentElement,
            originalNextSibling: item.nextSibling,
            wasPlaced: item.dataset.placed === "true",
            oldLeft: item.style.left,
            oldTop: item.style.top
        };

        item.classList.remove("placed");
        item.classList.add("dragging");

        item.style.width = `${rect.width}px`;
        item.style.height = `${rect.height}px`;
        item.style.left = `${rect.left}px`;
        item.style.top = `${rect.top}px`;

        document.body.appendChild(item);
    });
}

// ------------------------------------------
// ДВИЖЕНИЕ ИГРУШКИ
// ------------------------------------------

window.addEventListener("pointermove", event => {
    if (!currentDrag) return;
    if (event.pointerId !== currentDrag.pointerId) return;

    event.preventDefault();

    const item = currentDrag.item;

    item.style.left =
        `${event.clientX - currentDrag.grabX}px`;

    item.style.top =
        `${event.clientY - currentDrag.grabY}px`;
});

// ------------------------------------------
// ВОЗВРАЩЕНИЕ ИГРУШКИ НА ПРЕЖНЕЕ МЕСТО
// ------------------------------------------

function restoreDecoration(drag) {
    const item = drag.item;

    item.classList.remove("dragging");
    item.style.width = "";
    item.style.height = "";

    if (drag.originalNextSibling &&
        drag.originalNextSibling.parentElement === drag.originalParent) {
        drag.originalParent.insertBefore(
            item,
            drag.originalNextSibling
        );
    } else {
        drag.originalParent.appendChild(item);
    }

    if (drag.wasPlaced) {
        item.classList.add("placed");
        item.dataset.placed = "true";
        item.style.left = drag.oldLeft;
        item.style.top = drag.oldTop;
    } else {
        item.classList.remove("placed");
        item.dataset.placed = "false";
        item.style.left = "";
        item.style.top = "";
    }
}

// ------------------------------------------
// ЗАВЕРШЕНИЕ ПЕРЕТАСКИВАНИЯ
// ------------------------------------------

window.addEventListener("pointerup", event => {
    if (!currentDrag) return;
    if (event.pointerId !== currentDrag.pointerId) return;

    const drag = currentDrag;
    const item = drag.item;

    const treeRect = treeArea.getBoundingClientRect();

    const insideTree =
        event.clientX >= treeRect.left &&
        event.clientX <= treeRect.right &&
        event.clientY >= treeRect.top &&
        event.clientY <= treeRect.bottom;

    if (insideTree) {
        placeDecoration(
            item,
            event.clientX,
            event.clientY
        );
    } else {
        restoreDecoration(drag);
    }

    currentDrag = null;
});

window.addEventListener("pointercancel", event => {
    if (!currentDrag) return;
    if (event.pointerId !== currentDrag.pointerId) return;

    restoreDecoration(currentDrag);
    currentDrag = null;
});

// ------------------------------------------
// УСТАНОВКА ИГРУШКИ НА ЁЛКУ
// ------------------------------------------

function placeDecoration(item, clientX, clientY) {
    const treeRect = treeArea.getBoundingClientRect();

    // Координаты центра игрушки относительно ёлки.
    // Благодаря этому центр окажется точно под пальцем.
    let x = clientX - treeRect.left;
    let y = clientY - treeRect.top;

    // Не даём игрушкам вылезать за границы дерева
    const halfWidth = 17;
    const halfHeight = 17;

    x = Math.max(
        halfWidth,
        Math.min(treeRect.width - halfWidth, x)
    );

    y = Math.max(
        halfHeight,
        Math.min(treeRect.height - halfHeight, y)
    );

    const wasPlaced = item.dataset.placed === "true";

    item.classList.remove("dragging");
    item.classList.add("placed");

    item.style.width = "";
    item.style.height = "";

    // Позиция задаётся в пикселях относительно области ёлки
    item.style.left = `${x}px`;
    item.style.top = `${y}px`;

    treeArea.appendChild(item);

    item.dataset.placed = "true";

    // При перестановке уже повешенной игрушки счётчик не меняется
    if (!wasPlaced) {
        placedCount++;
    }

    updateProgress();
}

// ------------------------------------------
// ОБНОВЛЕНИЕ СЧЁТЧИКА
// ------------------------------------------

function updateProgress() {
    progressLabel.textContent =
        `Украшения: ${placedCount}/${TOTAL_DECORATIONS}`;

    if (placedCount === TOTAL_DECORATIONS) {
        gameInfo.textContent =
            "Все украшения на ёлке! Нажми «Готово!»";

        doneButton.classList.add("ready");
    } else {
        gameInfo.textContent =
            `Осталось разместить: ${TOTAL_DECORATIONS - placedCount}`;

        doneButton.classList.remove("ready");
    }
}

// ------------------------------------------
// КНОПКА ГОТОВО
// ------------------------------------------

doneButton.addEventListener("click", () => {
    if (placedCount !== TOTAL_DECORATIONS) {
        gameInfo.textContent =
            "Сначала повесь все 10 украшений!";
        return;
    }

    gameResult.classList.remove("hidden");

    doneButton.disabled = true;
    doneButton.style.opacity = "0.5";

    gameInfo.textContent = "Все 10 украшений на ёлке!";
});
// ------------------------------------------
// КНОПКИ «НАЗАД» НА ВСЕХ ЭКРАНАХ, КРОМЕ ПАРОЛЯ
// ------------------------------------------

function createBackButtons() {
    Object.keys(screens).forEach(name => {
        // На первых двух экранах кнопки нет
        if (name === "password" || name === "start") return;

        const screen = screens[name];

        const button = document.createElement("button");

        button.className = "back-button";
        button.textContent = "← Назад";
        button.type = "button";

        button.addEventListener("click", goBack);

        screen.appendChild(button);
    });
}

function goBack() {
    if (screenHistory.length === 0) return;

    const previousScreen = screenHistory.pop();

    showScreen(previousScreen, true);

    // Если вернулись к видео, можно продолжить просмотр
    if (previousScreen === "video") {
        skipButton.classList.remove("hidden");

        video.play().catch(() => {
            skipButton.classList.remove("hidden");
        });
    }
}

createBackButtons();