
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

const screenOrder = [
    "start",
    "video",
    "wish1",
    "wish2",
    "final",
    "game"
];

const video = document.getElementById("newYearVideo");
const skipButton = document.getElementById("skipButton");
const backgroundMusic = document.getElementById("backgroundMusic");

let videoTimer = null;
let enteredPassword = "";

function startMusic() {
    backgroundMusic.volume = 0.35;

    const playPromise = backgroundMusic.play();

    if (playPromise !== undefined) {
        playPromise.catch(() => {});
    }
}

function showScreen(name) {
    Object.values(screens).forEach(screen => {
        screen.classList.remove("active");
    });

    screens[name].classList.add("active");

    if (name !== "video") {
        video.pause();

        if (videoTimer) {
            clearTimeout(videoTimer);
            videoTimer = null;
        }
    }

    if (name === "password" || name === "start") {
        backButton.classList.add("hidden");
    } else {
        backButton.classList.remove("hidden");
    }

    if (name === "game") {
        startGame();
    }
}

document.querySelectorAll(".photo-screen").forEach(screen => {
    const photo = screen.dataset.photo;

    if (photo) {
        screen.style.backgroundImage = `url("media/${photo}")`;
    }
});

function createSnow() {
    document.querySelectorAll(".snow").forEach(snowContainer => {
        for (let i = 0; i < 35; i++) {
            const snowflake = document.createElement("span");

            snowflake.className = "snowflake";

            const size = Math.random() * 4 + 2;
            const duration = Math.random() * 6 + 5;

            snowflake.style.width = `${size}px`;
            snowflake.style.height = `${size}px`;
            snowflake.style.left = `${Math.random() * 100}%`;
            snowflake.style.animationDuration = `${duration}s`;
            snowflake.style.animationDelay = `${Math.random() * 8}s`;

            snowContainer.appendChild(snowflake);
        }
    });
}

createSnow();

const passwordIndicator = document.getElementById("passwordIndicator");
const passwordMessage = document.getElementById("passwordMessage");

function updatePasswordIndicator() {
    const dots = passwordIndicator.querySelectorAll("span");

    dots.forEach((dot, index) => {
        dot.classList.toggle("filled", index < enteredPassword.length);
    });
}

function checkPassword() {
    if (enteredPassword === PASSWORD) {
        passwordMessage.textContent = "";
        enteredPassword = "";
        updatePasswordIndicator();

        showScreen("start");
        startMusic();
    } else {
        passwordMessage.textContent = "Неверный пароль";
        enteredPassword = "";
        updatePasswordIndicator();
    }
}

document.querySelectorAll(".keypad button").forEach(button => {
    button.addEventListener("click", () => {
        const key = button.dataset.key;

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

        updatePasswordIndicator();
    });
});

function openVideo() {
    showScreen("video");

    skipButton.classList.add("hidden");

    video.currentTime = 0;

    const playPromise = video.play();

    if (playPromise !== undefined) {
        playPromise.catch(() => {
            skipButton.classList.remove("hidden");
        });
    }

    videoTimer = setTimeout(() => {
        skipButton.classList.remove("hidden");
    }, 5000);
}

function finishVideo() {
    if (videoTimer) {
        clearTimeout(videoTimer);
        videoTimer = null;
    }

    video.pause();
    showScreen("wish1");
}

document.getElementById("continueButton").addEventListener("click", openVideo);

skipButton.addEventListener("click", finishVideo);

video.addEventListener("ended", finishVideo);

document.getElementById("wish1Button").addEventListener("click", () => {
    showScreen("wish2");
});

document.getElementById("wish2Button").addEventListener("click", () => {
    showScreen("final");
});

document.getElementById("gameButton").addEventListener("click", () => {
    showScreen("game");
});

backButton.addEventListener("click", () => {
    const currentScreen = Object.keys(screens).find(
        name => screens[name].classList.contains("active")
    );

    const currentIndex = screenOrder.indexOf(currentScreen);

    if (currentIndex <= 0) {
        return;
    }

    const previousScreen = screenOrder[currentIndex - 1];

    if (previousScreen === "video") {
        openVideo();
    } else {
        showScreen(previousScreen);
    }
});


// ======================================
// ИГРА С НОВОГОДНЕЙ ЁЛКОЙ
// ======================================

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

const treeArea = document.getElementById("treeArea");
const decorationTray = document.getElementById("decorationTray");
const progressLabel = document.getElementById("progressLabel");
const gameResult = document.getElementById("gameResult");
const doneButton = document.getElementById("doneButton");
const saveTreeButton = document.getElementById("saveTreeButton");

let placedDecorations = 0;


// Начало игры
function startGame() {
    placedDecorations = 0;

    decorationTray.innerHTML = "";

    screens.game.querySelectorAll(".decoration.placed").forEach(decoration => {
        decoration.remove();
    });

    decorationData.forEach((emoji, index) => {
        const decoration = document.createElement("div");

        decoration.className = "decoration";
        decoration.textContent = emoji;
        decoration.dataset.index = index;
        decoration.dataset.placed = "false";
        decoration.dataset.onTree = "false";

        decorationTray.appendChild(decoration);

        addDragEvents(decoration);
    });

    gameResult.classList.add("hidden");
    doneButton.classList.remove("ready");

    progressLabel.textContent = `Украшения: 0/${TOTAL_DECORATIONS}`;
}


// Проверка, попала ли игрушка на ёлку
function isOnTree(clientX, clientY) {
    const layers = treeArea.querySelectorAll(".tree-layer");

    for (const layer of layers) {
        const rect = layer.getBoundingClientRect();

        if (rect.width === 0 || rect.height === 0) {
            continue;
        }

        const x = clientX - rect.left;
        const y = clientY - rect.top;

        if (
            x < 0 ||
            x > rect.width ||
            y < 0 ||
            y > rect.height
        ) {
            continue;
        }

        const progress = y / rect.height;
        const allowedHalfWidth = (rect.width / 2) * progress;
        const centerX = rect.width / 2;

        if (Math.abs(x - centerX) <= allowedHalfWidth) {
            return true;
        }
    }

    return false;
}


// Перетаскивание украшений
function addDragEvents(decoration) {
    decoration.addEventListener("pointerdown", event => {
        event.preventDefault();

        if (!screens.game.classList.contains("active")) {
            return;
        }

        const rect = decoration.getBoundingClientRect();

        const wasPlaced = decoration.dataset.placed === "true";

        const oldX = decoration.dataset.x;
        const oldY = decoration.dataset.y;
        const oldOnTree = decoration.dataset.onTree;

        const decorationWidth = rect.width;
        const decorationHeight = rect.height;

        decoration.classList.remove("placed");
        decoration.classList.add("dragging");

        decoration.style.position = "fixed";
        decoration.style.left = `${rect.left}px`;
        decoration.style.top = `${rect.top}px`;
        decoration.style.transform = "none";

        document.body.appendChild(decoration);

        function moveDecoration(moveEvent) {
            moveEvent.preventDefault();

            decoration.style.left =
                `${moveEvent.clientX - decorationWidth / 2}px`;

            decoration.style.top =
                `${moveEvent.clientY - decorationHeight / 2}px`;
        }

        function stopDragging(upEvent) {
            document.removeEventListener("pointermove", moveDecoration);
            document.removeEventListener("pointerup", stopDragging);
            document.removeEventListener("pointercancel", cancelDragging);

            decoration.classList.remove("dragging");

            placeDecoration(
                decoration,
                upEvent.clientX,
                upEvent.clientY,
                wasPlaced,
                oldX,
                oldY,
                decorationWidth,
                decorationHeight
            );
        }

        function cancelDragging() {
            document.removeEventListener("pointermove", moveDecoration);
            document.removeEventListener("pointerup", stopDragging);
            document.removeEventListener("pointercancel", cancelDragging);

            decoration.classList.remove("dragging");

            returnDecoration(
                decoration,
                wasPlaced,
                oldX,
                oldY,
                oldOnTree
            );
        }

        document.addEventListener("pointermove", moveDecoration, {
            passive: false
        });

        document.addEventListener("pointerup", stopDragging);
        document.addEventListener("pointercancel", cancelDragging);
    });
}


// Возвращение игрушки на прежнее место
function returnDecoration(
    decoration,
    wasPlaced,
    oldX,
    oldY,
    oldOnTree
) {
    if (wasPlaced) {
        screens.game.appendChild(decoration);

        decoration.classList.add("placed");
        decoration.dataset.placed = "true";
        decoration.dataset.onTree = oldOnTree;

        decoration.style.position = "absolute";
        decoration.style.left = oldX;
        decoration.style.top = oldY;
        decoration.style.transform = "translate(-50%, -50%)";

        decoration.dataset.x = oldX;
        decoration.dataset.y = oldY;
    } else {
        decorationTray.appendChild(decoration);

        decoration.classList.remove("placed");

        decoration.dataset.placed = "false";
        decoration.dataset.onTree = "false";

        decoration.style.position = "";
        decoration.style.left = "";
        decoration.style.top = "";
        decoration.style.transform = "";
    }
}


// Размещение игрушки
function placeDecoration(
    decoration,
    clientX,
    clientY,
    wasPlaced,
    oldX,
    oldY,
    decorationWidth,
    decorationHeight
) {
    const gameRect = screens.game.getBoundingClientRect();

    let x = clientX - gameRect.left;
    let y = clientY - gameRect.top;

    const halfWidth = decorationWidth / 2;
    const halfHeight = decorationHeight / 2;

    x = Math.max(
        halfWidth,
        Math.min(x, gameRect.width - halfWidth)
    );

    y = Math.max(
        halfHeight,
        Math.min(y, gameRect.height - halfHeight)
    );

    const onTree = isOnTree(clientX, clientY);

    screens.game.appendChild(decoration);

    decoration.classList.remove("dragging");
    decoration.classList.add("placed");

    decoration.style.position = "absolute";
    decoration.style.left = `${x}px`;
    decoration.style.top = `${y}px`;
    decoration.style.transform = "translate(-50%, -50%)";

    decoration.dataset.x = `${x}px`;
    decoration.dataset.y = `${y}px`;
    decoration.dataset.placed = "true";
    decoration.dataset.onTree = onTree ? "true" : "false";

    updateProgress();
}


// Обновление счётчика
function updateProgress() {
    placedDecorations = screens.game.querySelectorAll(
        '.decoration.placed[data-on-tree="true"]'
    ).length;

    progressLabel.textContent =
        `Украшения: ${placedDecorations}/${TOTAL_DECORATIONS}`;

    if (placedDecorations === TOTAL_DECORATIONS) {
        doneButton.classList.add("ready");
    } else {
        doneButton.classList.remove("ready");
    }
}


// Кнопка завершения игры
doneButton.addEventListener("click", () => {
    if (placedDecorations === TOTAL_DECORATIONS) {
        gameResult.classList.remove("hidden");
    }
});


// ======================================
// СОЗДАНИЕ ИЗОБРАЖЕНИЯ ЁЛКИ
// ======================================

function createTreeImage() {
    const gameRect = screens.game.getBoundingClientRect();

    const canvas = document.createElement("canvas");
    const scale = 2;

    canvas.width = Math.round(gameRect.width * scale);
    canvas.height = Math.round(gameRect.height * scale);

    const ctx = canvas.getContext("2d");

    // Фон такой же, как на игровом экране
    ctx.fillStyle = "#06243a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Переводим координаты элементов экрана
    // в координаты изображения
    function getRect(element) {
        const rect = element.getBoundingClientRect();

        return {
            x: (rect.left - gameRect.left) * scale,
            y: (rect.top - gameRect.top) * scale,
            width: rect.width * scale,
            height: rect.height * scale
        };
    }

    // Ствол ёлки
    const trunk = treeArea.querySelector(".tree-trunk");

    if (trunk) {
        const rect = getRect(trunk);

        ctx.fillStyle = getComputedStyle(trunk).backgroundColor;

        // Используем реальный градиент ствола
        const gradient = ctx.createLinearGradient(
            rect.x,
            rect.y,
            rect.x + rect.width,
            rect.y
        );

        gradient.addColorStop(0, "#563016");
        gradient.addColorStop(0.5, "#89552e");
        gradient.addColorStop(1, "#563016");

        ctx.fillStyle = gradient;

        ctx.fillRect(
            rect.x,
            rect.y,
            rect.width,
            rect.height
        );
    }

    // Рисуем все ярусы ёлки по их реальным размерам
    const layers = treeArea.querySelectorAll(".tree-layer");

    layers.forEach(layer => {
        const rect = getRect(layer);

        ctx.fillStyle = getComputedStyle(layer).backgroundColor;

        ctx.beginPath();

        ctx.moveTo(
            rect.x + rect.width / 2,
            rect.y
        );

        ctx.lineTo(
            rect.x,
            rect.y + rect.height
        );

        ctx.lineTo(
            rect.x + rect.width,
            rect.y + rect.height
        );

        ctx.closePath();
        ctx.fill();
    });

    // Снег под ёлкой
    const snow = treeArea.querySelector(".tree-snow");

    if (snow) {
        const rect = getRect(snow);

        ctx.fillStyle = "#d7edfa";

        ctx.beginPath();

        ctx.ellipse(
            rect.x + rect.width / 2,
            rect.y + rect.height / 2,
            rect.width / 2,
            rect.height / 2,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }

    // Звезда на верхушке
    const star = treeArea.querySelector(".tree-star");

    if (star) {
        const rect = getRect(star);

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `${rect.height * 0.9}px Arial`;
        ctx.fillStyle = "#ffcf39";

        ctx.fillText(
            "★",
            rect.x + rect.width / 2,
            rect.y + rect.height / 2
        );
    }

    // Украшения — берём их фактические координаты
    // с игрового экрана, а не рассчитываем заново
    const decorations = screens.game.querySelectorAll(
        ".decoration.placed"
    );

    decorations.forEach(decoration => {
        const rect = getRect(decoration);

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `${rect.height * 0.85}px Arial`;

        ctx.fillText(
            decoration.textContent,
            rect.x + rect.width / 2,
            rect.y + rect.height / 2
        );
    });

    return canvas;
}


// ======================================
// СОХРАНЕНИЕ ЁЛКИ
// ======================================

function saveTreeImage() {
    const canvas = createTreeImage();

    canvas.toBlob(async blob => {
        if (!blob) {
            return;
        }

        const file = new File(
            [blob],
            "my-new-year-tree.png",
            { type: "image/png" }
        );

        if (
            navigator.share &&
            navigator.canShare &&
            navigator.canShare({ files: [file] })
        ) {
            try {
                await navigator.share({
                    files: [file],
                    title: "Моя новогодняя ёлка"
                });
            } catch (error) {
                console.log("Сохранение отменено");
            }
        } else {
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "my-new-year-tree.png";

            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(url);
        }
    }, "image/png");
}

saveTreeButton.addEventListener("click", saveTreeImage);
