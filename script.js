document.addEventListener("DOMContentLoaded", () => {

    // ЭЛЕМЕНТЫ

    const get = id => document.getElementById(id);

    const screens = [
        "passwordScreen",
        "startScreen",
        "videoScreen",
        "wish1Screen",
        "wish2Screen",
        "finalScreen",
        "gameScreen"
    ];

    const music = get("backgroundMusic");
    const video = get("newYearVideo");

    function showScreen(id) {
        screens.forEach(name => get(name)?.classList.remove("active"));
        get(id)?.classList.add("active");
    }

    // ФОНОВЫЕ ФОТО

    document.querySelectorAll(".photo-screen").forEach(screen => {
        const photo = screen.dataset.photo;
        if (photo) {
            screen.style.backgroundImage = `url("media/${photo}")`;
        }
    });

    // ПАРОЛЬ

    let password = "";

    document.querySelectorAll("[data-key]").forEach(button => {
        button.addEventListener("click", () => {
            const key = button.dataset.key;
            const message = get("passwordMessage");

            if (key === "DEL") {
                password = password.slice(0, -1);
            } else if (key === "OK") {

                if (password === "2027") {
                    password = "";
                    if (message) message.textContent = "";

                    showScreen("startScreen");

                    if (music) {
                        music.play().catch(() => {});
                    }
                } else {
                    if (message) {
                        message.textContent = "Неверный пароль. Попробуйте ещё раз.";
                    }
                    password = "";
                }

            } else if (password.length < 4) {
                password += key;
            }

            get("passwordIndicator")
                ?.querySelectorAll("span")
                .forEach((dot, index) => {
                    dot.classList.toggle("filled", index < password.length);
                });
        });
    });

    // ПЕРЕХОДЫ

    get("continueButton").addEventListener("click", () => {
        showScreen("videoScreen");

        if (video) {
            video.currentTime = 0;
            video.play().catch(() => {
                get("skipButton")?.classList.remove("hidden");
            });
        }
    });

    function finishVideo() {
        if (video) video.pause();
        showScreen("wish1Screen");
    }

    if (video) {
        video.addEventListener("ended", finishVideo);
        video.addEventListener("playing", () => {
            get("skipButton")?.classList.remove("hidden");
        });
    }

    get("skipButton").addEventListener("click", finishVideo);

    get("wish1Button").addEventListener("click", () => {
        showScreen("wish2Screen");
    });

    get("wish2Button").addEventListener("click", () => {
        showScreen("finalScreen");
    });

    get("gameButton").addEventListener("click", () => {
        showScreen("gameScreen");
        initializeGame();
    });

    // КНОПКИ НАЗАД

    const backButtons = {
        videoScreen: "startScreen",
        wish1Screen: "startScreen",
        wish2Screen: "wish1Screen",
        finalScreen: "wish2Screen",
        gameScreen: "finalScreen"
    };

    Object.entries(backButtons).forEach(([screenId, previousId]) => {
        const button = document.createElement("button");

        button.className = "back-button";
        button.textContent = "← Назад";

        button.addEventListener("click", () => {
            if (screenId === "videoScreen" && video) {
                video.pause();
            }
            showScreen(previousId);
        });

        get(screenId).appendChild(button);
    });

    // ИГРА

    const tray = get("decorationTray");
    const treeArea = get("treeArea");
    const progressLabel = get("progressLabel");
    const gameInfo = get("gameInfo");
    const doneButton = get("doneButton");
    const gameResult = get("gameResult");
    const saveTreeButton = get("saveTreeButton");

    const decorations = [
        "🔴", "🟡", "🔵", "🟣", "🟢",
        "⭐", "🎀", "🧡", "💎", "❄️"
    ];

    let initialized = false;
    let placedCount = 0;
    let dragged = null;
    let finished = false;

    function updateProgress() {
        progressLabel.textContent = `Украшения: ${placedCount}/10`;
    }

    function initializeGame() {
        if (initialized) return;
        initialized = true;

        decorations.forEach((emoji, index) => {
            const item = document.createElement("div");

            item.className = "decoration";
            item.textContent = emoji;
            item.dataset.index = index;

            item.addEventListener("pointerdown", startDrag);

            tray.appendChild(item);
        });

        updateProgress();
    }

    // НАЧАЛО ПЕРЕТАСКИВАНИЯ

    function startDrag(event) {
        if (finished) return;

        event.preventDefault();

        dragged = event.currentTarget;

        dragged.setPointerCapture(event.pointerId);

        dragged.addEventListener("pointermove", moveDrag);
        dragged.addEventListener("pointerup", stopDrag);
        dragged.addEventListener("pointercancel", cancelDrag);

        dragged.classList.add("dragging");
    }

    // ПЕРЕМЕЩЕНИЕ

    function moveDrag(event) {
        if (!dragged) return;

        const rect = treeArea.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        if (dragged.parentElement !== treeArea) {
            treeArea.appendChild(dragged);
        }

        dragged.style.position = "absolute";
        dragged.style.left = `${x}px`;
        dragged.style.top = `${y}px`;
        dragged.style.transform = "translate(-50%, -50%)";
        dragged.style.zIndex = "20";
    }

    // ЗАВЕРШЕНИЕ ПЕРЕТАСКИВАНИЯ

    function stopDrag(event) {
        if (!dragged) return;

        const rect = treeArea.getBoundingClientRect();

        const inside =
            event.clientX >= rect.left &&
            event.clientX <= rect.right &&
            event.clientY >= rect.top &&
            event.clientY <= rect.bottom;

        dragged.removeEventListener("pointermove", moveDrag);
        dragged.removeEventListener("pointerup", stopDrag);
        dragged.removeEventListener("pointercancel", cancelDrag);

        dragged.classList.remove("dragging");

        if (inside) {

            if (dragged.dataset.placed !== "true") {
                dragged.dataset.placed = "true";
                placedCount++;
            }

        } else {

            if (dragged.dataset.placed === "true") {
                delete dragged.dataset.placed;
                placedCount--;
            }

            tray.appendChild(dragged);

            dragged.style.position = "";
            dragged.style.left = "";
            dragged.style.top = "";
            dragged.style.transform = "";
            dragged.style.zIndex = "";
        }

        dragged = null;
        updateProgress();

        gameInfo.textContent = placedCount === 10
            ? "Все украшения на ёлке! Нажми «Готово!»"
            : "Перетаскивай украшения на ёлку";
    }

    function cancelDrag() {
        if (!dragged) return;

        dragged.removeEventListener("pointermove", moveDrag);
        dragged.removeEventListener("pointerup", stopDrag);
        dragged.classList.remove("dragging");

        dragged = null;
    }

    // КНОПКА ГОТОВО

    doneButton.addEventListener("click", () => {

        if (finished) return;

        if (placedCount !== 10) {
            gameInfo.textContent = "Размести все 10 украшений!";
            return;
        }

        finished = true;

        doneButton.classList.add("hidden");
        gameInfo.textContent = "Твоя ёлка готова! 🎄";

        gameResult.classList.add("hidden");

        setTimeout(() => {
            gameResult.classList.remove("hidden");
        }, 3000);
    });

    // СОЗДАНИЕ КАРТИНКИ ЁЛКИ

    function createTreeImage() {
        const canvas = document.createElement("canvas");

        canvas.width = 900;
        canvas.height = 1200;

        const ctx = canvas.getContext("2d");

        // ФОН

        const gradient = ctx.createLinearGradient(0, 0, 0, 1200);
        gradient.addColorStop(0, "#071e36");
        gradient.addColorStop(1, "#164d78");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 900, 1200);

        // СНЕГ

        for (let i = 0; i < 160; i++) {
            const x = Math.random() * 900;
            const y = Math.random() * 1200;

            ctx.beginPath();
            ctx.arc(x, y, Math.random() * 3 + 1, 0, Math.PI * 2);
            ctx.fillStyle = "white";
            ctx.fill();
        }

        // ЗАГОЛОВОК

        ctx.textAlign = "center";
        ctx.fillStyle = "white";
        ctx.font = "bold 48px Arial";
        ctx.fillText("Моя новогодняя ёлка", 450, 90);

        // СТВОЛ

        ctx.fillStyle = "#754321";
        ctx.fillRect(405, 900, 90, 130);

        // ЁЛКА

        ctx.fillStyle = "#08783d";

        const treeRect = treeArea.getBoundingClientRect();

        ctx.beginPath();
        ctx.moveTo(450, 160);
        ctx.lineTo(120, 920);
        ctx.lineTo(780, 920);
        ctx.closePath();
        ctx.fill();

        // ЗВЕЗДА

        ctx.font = "90px Arial";
        ctx.fillStyle = "#ffd447";
        ctx.fillText("★", 450, 185);

        // УКРАШЕНИЯ В ТЕХ ЖЕ МЕСТАХ

        const scaleX = 900 / treeRect.width;
        const scaleY = 760 / treeRect.height;

        treeArea.querySelectorAll(".decoration[data-placed='true']")
            .forEach(item => {

                const itemRect = item.getBoundingClientRect();

                const centerX =
                    itemRect.left + itemRect.width / 2 - treeRect.left;

                const centerY =
                    itemRect.top + itemRect.height / 2 - treeRect.top;

                const x = centerX * scaleX;
                const y = 160 + centerY * scaleY;

                ctx.font = "48px Arial";
                ctx.textAlign = "center";

                ctx.fillText(item.textContent, x, y);
            });

        // ПОЗДРАВЛЕНИЕ

        ctx.font = "bold 50px Arial";
        ctx.fillStyle = "white";
        ctx.fillText("С Новым годом! ✨", 450, 1120);

        return canvas;
    }

    // СОХРАНЕНИЕ

    saveTreeButton.addEventListener("click", async () => {

        const canvas = createTreeImage();

        canvas.toBlob(async blob => {

            if (!blob) {
                alert("Не удалось создать картинку. Попробуй ещё раз.");
                return;
            }

            const file = new File(
                [blob],
                "Моя-новогодняя-ёлка.png",
                { type: "image/png" }
            );

            // МЕНЮ СОХРАНЕНИЯ НА ТЕЛЕФОНЕ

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

                    return;

                } catch (error) {
                    if (error.name === "AbortError") return;
                }
            }

            // СКАЧИВАНИЕ НА КОМПЬЮТЕР ИЛИ ТЕЛЕФОН

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "Моя-новогодняя-ёлка.png";

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 2000);

        }, "image/png");
    });

});
