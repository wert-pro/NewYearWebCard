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

// Фоновая музыка
function startMusic() {
    backgroundMusic.volume = 0.35;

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

// Фоновые фотографии
document.querySelectorAll(".photo-screen").forEach(screen => {
    const photo = screen.dataset.photo;

    if (photo) {
        screen.style.backgroundImage = `url("media/${photo}")`;
    }
});

// Снег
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

// Пароль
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

            if (enteredPassword.length === 4) {
                checkPassword();
                return;
            }
        }

        updatePasswordIndicator();
    });
});

// Видео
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

// Кнопки пожеланий
document.getElementById("wish1Button").addEventListener("click", () => {
    showScreen("wish2");
});

document.getElementById("wish2Button").addEventListener("click", () => {
    showScreen("final");
});

document.getElementById("gameButton").addEventListener("click", () => {
    showScreen("game");
});

// Кнопка «Назад»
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

// Игра с ёлкой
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

    treeArea.querySelectorAll(".decoration").forEach(decoration => {
        decoration.remove();
    });

    decorationData.forEach((emoji, index) => {
        const decoration = document.createElement("div");

        decoration.className = "decoration";
        decoration.textContent = emoji;
        decoration.dataset.index = index;
        decoration.dataset.placed = "false";

        decorationTray.appendChild(decoration);

        addDragEvents(decoration);
    });

    gameResult.classList.add("hidden");
    doneButton.classList.remove("ready");

    progressLabel.textContent = `Украшения: 0/${TOTAL_DECORATIONS}`;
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

        decoration.classList.remove("placed");
        decoration.classList.add("dragging");

        decoration.style.left = `${rect.left}px`;
        decoration.style.top = `${rect.top}px`;

        document.body.appendChild(decoration);

        const moveDecoration = moveEvent => {
            decoration.style.left =
                `${moveEvent.clientX - rect.width / 2}px`;

            decoration.style.top =
                `${moveEvent.clientY - rect.height / 2}px`;
        };

        moveDecoration(event);

        function stopDragging(upEvent) {
            document.removeEventListener("pointermove", moveDecoration);
            document.removeEventListener("pointerup", stopDragging);
            document.removeEventListener("pointercancel", cancelDragging);

            decoration.classList.remove("dragging");

            // Проверяем, находится ли игрушка в пределах области ёлки
            const treeRect = treeArea.getBoundingClientRect();

            const insideTree =
                upEvent.clientX >= treeRect.left &&
                upEvent.clientX <= treeRect.right &&
                upEvent.clientY >= treeRect.top &&
                upEvent.clientY <= treeRect.bottom;

            if (insideTree) {
                placeDecoration(
                    decoration,
                    upEvent.clientX,
                    upEvent.clientY
                );
            } else {
                returnDecoration(decoration, wasPlaced, oldX, oldY);
            }
        }

        function cancelDragging() {
            document.removeEventListener("pointermove", moveDecoration);
            document.removeEventListener("pointerup", stopDragging);
            document.removeEventListener("pointercancel", cancelDragging);

            decoration.classList.remove("dragging");

            returnDecoration(decoration, wasPlaced, oldX, oldY);
        }

        document.addEventListener("pointermove", moveDecoration);
        document.addEventListener("pointerup", stopDragging);
        document.addEventListener("pointercancel", cancelDragging);
    });
}

// Возвращение игрушки
function returnDecoration(decoration, wasPlaced, oldX, oldY) {
    if (wasPlaced) {
        treeArea.appendChild(decoration);

        decoration.classList.add("placed");
        decoration.dataset.placed = "true";

        decoration.style.left = oldX;
        decoration.style.top = oldY;

        decoration.dataset.x = oldX;
        decoration.dataset.y = oldY;
    } else {
        decorationTray.appendChild(decoration);

        decoration.classList.remove("placed");
        decoration.dataset.placed = "false";

        decoration.style.left = "";
        decoration.style.top = "";
    }
}

// Проверка, касается ли игрушка силуэта ёлки
function isTouchingTree(x, y, radius, treeRect) {
    const centerX = treeRect.width / 2;

    // Верх и низ силуэта ёлки
    const treeTop = treeRect.height * 0.07;
    const treeBottom = treeRect.height * 0.57 + 170;

    if (
        y + radius < treeTop ||
        y - radius > treeBottom
    ) {
        return false;
    }

    // Получаем ширину ёлки на высоте игрушки
    const layers = [
        {
            top: treeRect.height * 0.07,
            bottom: treeRect.height * 0.07 + 125,
            halfWidth: 65
        },
        {
            top: treeRect.height * 0.21,
            bottom: treeRect.height * 0.21 + 155,
            halfWidth: 92
        },
        {
            top: treeRect.height * 0.39,
            bottom: treeRect.height * 0.39 + 170,
            halfWidth: 120
        },
        {
            top: treeRect.height * 0.57,
            bottom: treeRect.height * 0.57 + 170,
            halfWidth: 145
        }
    ];

    // Проверяем несколько точек вокруг игрушки,
    // чтобы учесть касание даже самым краем
    const points = [
        [x, y],
        [x - radius, y],
        [x + radius, y],
        [x, y - radius],
        [x, y + radius],
        [x - radius * 0.7, y - radius * 0.7],
        [x + radius * 0.7, y - radius * 0.7],
        [x - radius * 0.7, y + radius * 0.7],
        [x + radius * 0.7, y + radius * 0.7]
    ];

    for (const [pointX, pointY] of points) {
        for (const layer of layers) {
            if (
                pointY >= layer.top &&
                pointY <= layer.bottom
            ) {
                const progress =
                    (pointY - layer.top) /
                    (layer.bottom - layer.top);

                const currentHalfWidth =
                    layer.halfWidth * progress;

                const leftEdge = centerX - currentHalfWidth;
                const rightEdge = centerX + currentHalfWidth;

                if (
                    pointX >= leftEdge &&
                    pointX <= rightEdge
                ) {
                    return true;
                }
            }
        }
    }

    return false;
}

// Размещение украшения на ёлке
function placeDecoration(decoration, clientX, clientY) {
    const treeRect = treeArea.getBoundingClientRect();

    const x = clientX - treeRect.left;
    const y = clientY - treeRect.top;

    const decorationRadius = 17;

    // Если игрушка не касается ёлки, не засчитываем её
    if (!isTouchingTree(x, y, decorationRadius, treeRect)) {
        const wasPlaced = decoration.dataset.placed === "true";

        if (wasPlaced) {
            // Если игрушка уже была на ёлке,
            // возвращаем её на прежнее место
            treeArea.appendChild(decoration);

            decoration.classList.add("placed");

            decoration.style.left = decoration.dataset.x;
            decoration.style.top = decoration.dataset.y;
        } else {
            // Если игрушка ещё не была размещена,
            // возвращаем её на поднос
            decorationTray.appendChild(decoration);

            decoration.classList.remove("placed");
            decoration.dataset.placed = "false";

            decoration.style.left = "";
            decoration.style.top = "";
        }

        return;
    }

    const wasPlaced = decoration.dataset.placed === "true";

    decoration.classList.remove("dragging");
    decoration.classList.add("placed");

    treeArea.appendChild(decoration);

    decoration.style.left = `${x}px`;
    decoration.style.top = `${y}px`;

    decoration.dataset.x = `${x}px`;
    decoration.dataset.y = `${y}px`;
    decoration.dataset.placed = "true";

    if (!wasPlaced) {
        placedDecorations++;
    }

    updateProgress();
}

// Обновление счётчика
function updateProgress() {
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

// Создание изображения ёлки
function createTreeImage() {
    const canvas = document.createElement("canvas");

    canvas.width = 700;
    canvas.height = 900;

    const ctx = canvas.getContext("2d");

    // Фон
    ctx.fillStyle = "#06243a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Снег внизу
    ctx.fillStyle = "#d7edfa";
    ctx.beginPath();
    ctx.ellipse(350, 820, 300, 35, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ствол
    ctx.fillStyle = "#704323";
    ctx.fillRect(320, 700, 60, 120);

    // Слои ёлки
    ctx.fillStyle = "#08713b";

    ctx.beginPath();
    ctx.moveTo(350, 80);
    ctx.lineTo(190, 340);
    ctx.lineTo(510, 340);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(350, 200);
    ctx.lineTo(130, 500);
    ctx.lineTo(570, 500);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(350, 330);
    ctx.lineTo(75, 660);
    ctx.lineTo(625, 660);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(350, 440);
    ctx.lineTo(30, 770);
    ctx.lineTo(670, 770);
    ctx.closePath();
    ctx.fill();

    // Звезда
    ctx.fillStyle = "#ffcf39";
    ctx.font = "70px Arial";
    ctx.textAlign = "center";
    ctx.fillText("★", 350, 105);

    // Украшения
    const treeRect = treeArea.getBoundingClientRect();

    treeArea.querySelectorAll(".decoration.placed").forEach(decoration => {
        const rect = decoration.getBoundingClientRect();

        const x =
            (rect.left + rect.width / 2 - treeRect.left) /
            treeRect.width;

        const y =
            (rect.top + rect.height / 2 - treeRect.top) /
            treeRect.height;

        ctx.font = "38px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            decoration.textContent,
            x * canvas.width,
            y * canvas.height
        );
    });

    return canvas;
}

// Сохранение ёлки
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
