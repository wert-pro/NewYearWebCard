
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
const saveTreeButton = document.getElementById("saveTreeButton");

const skipButton = document.getElementById("skipButton");

function showScreen(name) {
    Object.values(screens).forEach(screen => {
        screen.classList.remove("active");
    });

    screens[name].classList.add("active");

    if (name !== "video") {
        video.pause();
    }

    if (name === "game") {
        startGame();
    }
}

document.querySelectorAll(".photo-screen").forEach(screen => {
    const photo = screen.dataset.photo;
    screen.style.backgroundImage = `url("media/${photo}")`;
});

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
            flake.style.animationDuration = `${6 + Math.random() * 9}s`;
            flake.style.animationDelay = `${-Math.random() * 12}s`;

            container.appendChild(flake);
        }
    });
}

createSnow();

function updateIndicator() {
    [...indicator.children].forEach((dot, index) => {
        dot.classList.toggle("filled", index < enteredPassword.length);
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

document.getElementById("continueButton").addEventListener("click", openVideo);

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

document.getElementById("wish1Button").addEventListener("click", () => {
    showScreen("wish2");
});

document.getElementById("wish2Button").addEventListener("click", () => {
    showScreen("final");
});

document.getElementById("gameButton").addEventListener("click", () => {
    showScreen("game");
});

const decorationData = [
    "🔴", "🟡", "🔵", "🟣", "🟢",
    "❄️", "💎", "🧦", "🎀", "⭐"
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

function makeDraggable(item) {
    item.addEventListener("pointerdown", event => {
        if (doneButton.disabled || currentDrag) return;

        event.preventDefault();

        const rect = item.getBoundingClientRect();

        currentDrag = {
            item: item,
            pointerId: event.pointerId,
            grabX: event.clientX - rect.left,
            grabY: event.clientY - rect.top,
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

window.addEventListener("pointermove", event => {
    if (!currentDrag || event.pointerId !== currentDrag.pointerId) return;

    event.preventDefault();

    const item = currentDrag.item;

    item.style.left = `${event.clientX - currentDrag.grabX}px`;
    item.style.top = `${event.clientY - currentDrag.grabY}px`;
});

function restoreDecoration(drag) {
    const item = drag.item;

    item.classList.remove("dragging");
    item.style.width = "";
    item.style.height = "";

    if (drag.originalNextSibling &&
        drag.originalNextSibling.parentElement === drag.originalParent) {
        drag.originalParent.insertBefore(item, drag.originalNextSibling);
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

window.addEventListener("pointerup", event => {
    if (!currentDrag || event.pointerId !== currentDrag.pointerId) return;

    const drag = currentDrag;
    const item = drag.item;

    const treeRect = treeArea.getBoundingClientRect();

    const insideTree =
        event.clientX >= treeRect.left &&
        event.clientX <= treeRect.right &&
        event.clientY >= treeRect.top &&
        event.clientY <= treeRect.bottom;

    if (insideTree) {
        placeDecoration(item, event.clientX, event.clientY);
    } else {
        restoreDecoration(drag);
    }

    currentDrag = null;
});

window.addEventListener("pointercancel", event => {
    if (!currentDrag || event.pointerId !== currentDrag.pointerId) return;

    restoreDecoration(currentDrag);
    currentDrag = null;
});

function placeDecoration(item, clientX, clientY) {
    const treeRect = treeArea.getBoundingClientRect();

    let x = clientX - treeRect.left;
    let y = clientY - treeRect.top;

    const halfWidth = 17;
    const halfHeight = 17;

    x = Math.max(halfWidth, Math.min(treeRect.width - halfWidth, x));
    y = Math.max(halfHeight, Math.min(treeRect.height - halfHeight, y));

    const wasPlaced = item.dataset.placed === "true";

    item.classList.remove("dragging");
    item.classList.add("placed");

    item.style.width = "";
    item.style.height = "";
    item.style.left = `${x}px`;
    item.style.top = `${y}px`;

    treeArea.appendChild(item);
    item.dataset.placed = "true";

    if (!wasPlaced) placedCount++;

    updateProgress();
}

function updateProgress() {
    progressLabel.textContent = `Украшения: ${placedCount}/${TOTAL_DECORATIONS}`;

    if (placedCount === TOTAL_DECORATIONS) {
        gameInfo.textContent = "Все украшения на ёлке! Нажми «Готово!»";
        doneButton.classList.add("ready");
    } else {
        gameInfo.textContent = `Осталось разместить: ${TOTAL_DECORATIONS - placedCount}`;
        doneButton.classList.remove("ready");
    }
}

// Поздравление появляется сразу после нажатия «Готово!»
doneButton.addEventListener("click", () => {
    if (placedCount !== TOTAL_DECORATIONS) {
        gameInfo.textContent = "Сначала повесь все 10 украшений!";
        return;
    }

    doneButton.disabled = true;
    doneButton.style.opacity = "0.5";

    gameInfo.textContent = "Все 10 украшений на ёлке!";

    gameResult.classList.remove("hidden");
});

// Создание изображения ёлки с её настоящими украшениями
function createTreeImage() {
    const rect = treeArea.getBoundingClientRect();
    const scale = 2;

    const canvas = document.createElement("canvas");
    canvas.width = rect.width * scale;
    canvas.height = rect.height * scale;

    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    const center = rect.width / 2;
    const height = rect.height;

    ctx.fillStyle = "#06243a";
    ctx.fillRect(0, 0, rect.width, height);

    function triangle(top, width, triangleHeight) {
        ctx.beginPath();
        ctx.moveTo(center, top);
        ctx.lineTo(center - width / 2, top + triangleHeight);
        ctx.lineTo(center + width / 2, top + triangleHeight);
        ctx.closePath();
        ctx.fillStyle = "#08713b";
        ctx.fill();
    }

    triangle(height * 0.07, 130, 125);
    triangle(height * 0.21, 184, 155);
    triangle(height * 0.39, 240, 170);
    triangle(height * 0.57, 290, 170);

    ctx.fillStyle = "#704323";
    ctx.fillRect(center - 20, height - 56, 40, 48);

    ctx.fillStyle = "#d7edfa";
    ctx.beginPath();
    ctx.ellipse(center, height - 9, rect.width * 0.43, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffcf39";
    ctx.font = "38px Arial";
    ctx.textAlign = "center";
    ctx.fillText("★", center, 39);

    decorations.forEach(item => {
        if (item.dataset.placed !== "true") return;

        const x = parseFloat(item.style.left);
        const y = parseFloat(item.style.top);

        ctx.font = "29px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.textContent, x, y);
    });

    return new Promise(resolve => {
        canvas.toBlob(resolve, "image/png");
    });
}

async function saveTreeImage() {
    saveTreeButton.disabled = true;
    saveTreeButton.textContent = "Подготовка изображения...";

    try {
        const blob = await createTreeImage();

        if (!blob) {
            throw new Error("Не удалось создать изображение");
        }

        const file = new File([blob], "Моя-новогодняя-ёлка.png", {
            type: "image/png"
        });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
                files: [file],
                title: "Моя новогодняя ёлка"
            });
        } else {
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "Моя-новогодняя-ёлка.png";

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(url), 10000);
        }
    } catch (error) {
        if (error.name !== "AbortError") {
            alert("Не удалось сохранить изображение. Попробуй ещё раз.");
        }
    } finally {
        saveTreeButton.disabled = false;
        saveTreeButton.textContent = "Сохранить ёлку в галерею";
    }
}

saveTreeButton.addEventListener("click", saveTreeImage);
