// Пароль
function updatePasswordIndicator() {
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
    if (enteredPassword === CORRECT_PASSWORD) {
        showScreen("start");

        if (backgroundMusic) {
            backgroundMusic.volume = 0.35;
            backgroundMusic.play().catch(() => {});
        }
    } else {
        resetPassword();

        passwordIndicator.classList.add("wrong");

        setTimeout(() => {
            passwordIndicator.classList.remove("wrong");
        }, 500);
    }
}

const keypad = document.getElementById("keypad");

if (keypad) {
    keypad.addEventListener("click", event => {
        const button = event.target.closest("button");

        if (!button || !keypad.contains(button)) return;

        if (button.dataset.action === "clear") {
            resetPassword();
            return;
        }

        if (button.dataset.action === "delete") {
            enteredPassword = enteredPassword.slice(0, -1);
            updatePasswordIndicator();
            return;
        }

        const number = button.dataset.number;

        if (number === undefined) return;
        if (enteredPassword.length >= 4) return;

        enteredPassword += number;
        updatePasswordIndicator();

        if (enteredPassword.length === 4) {
            setTimeout(checkPassword, 200);
        }
    });
}
