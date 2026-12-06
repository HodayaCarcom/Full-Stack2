
// =============================
// CandyLand - Candy Catch
// =============================

document.addEventListener("DOMContentLoaded", () => {

    const user = requireLogin();

    if (!user) {
        return;
    }

    const area = document.getElementById("catchArea");
    const basket = document.getElementById("basket");
    const itemsContainer =
        document.getElementById("fallingItems");

    const scoreElement =
        document.getElementById("catchScore");

    const livesElement =
        document.getElementById("catchLives");

    const timeElement =
        document.getElementById("catchTime");

    const bestElement =
        document.getElementById("catchBest");

    const difficultySelect =
        document.getElementById("catchDifficulty");

    const startScreen =
        document.getElementById("catchStartScreen");

    const pauseScreen =
        document.getElementById("catchPauseScreen");

    const endScreen =
        document.getElementById("catchEndScreen");

    const pauseBtn =
        document.getElementById("catchPauseBtn");

    // Difficulty settings

    const levels = {

        easy: {
            speed: 2,
            spawnRate: 1000,
            bombChance: 0.10
        },

        medium: {
            speed: 3.5,
            spawnRate: 750,
            bombChance: 0.18
        },

        hard: {
            speed: 5,
            spawnRate: 500,
            bombChance: 0.25
        }
    };

    // Available candies

    const candies = [
        { icon: "🍬", points: 10 },
        { icon: "🍭", points: 20 },
        { icon: "🍫", points: 30 },
        { icon: "🧁", points: 50 }
    ];

    // Game state

    let score = 0;
    let lives = 3;
    let timeLeft = 60;

    let difficulty = "easy";

    let running = false;
    let paused = false;

    let basketX = 0;

    let fallingItems = [];

    let gameInterval = null;
    let spawnInterval = null;
    let timerInterval = null;

    const keys = {
        left: false,
        right: false
    };

    const basketSpeed = 7;

    bestElement.textContent =
        Storage.getBestScore(user, "candy-catch");

    // Update game statistics

    function updateHUD() {

        scoreElement.textContent = score;

        livesElement.textContent =
            "❤️".repeat(lives) +
            "🖤".repeat(3 - lives);

        timeElement.textContent = timeLeft;
    }

    // Show or hide an overlay

    function showScreen(screen, visible) {

        screen.classList.toggle("hidden", !visible);

        screen.style.display =
            visible ? "flex" : "none";
    }

    // Reset basket position

    function centerBasket() {

        basketX =
            (area.clientWidth - basket.offsetWidth) / 2;

        basket.style.transform = "none";

        basket.style.left = basketX + "px";
    }

    // Move basket

    function moveBasket(direction) {

        basketX += direction * basketSpeed;

        const maxPosition =
            area.clientWidth - basket.offsetWidth;

        basketX = Math.max(
            0,
            Math.min(basketX, maxPosition)
        );

        basket.style.left = basketX + "px";
    }

    // Start game

    function startGame() {

        clearTimers();
        clearItems();

        score = 0;
        lives = 3;
        timeLeft = 60;

        difficulty = difficultySelect.value;

        running = true;
        paused = false;

        keys.left = false;
        keys.right = false;

        centerBasket();
        updateHUD();

        showScreen(startScreen, false);
        showScreen(pauseScreen, false);
        showScreen(endScreen, false);

        pauseBtn.disabled = false;

        startTimers();

        area.focus();
    }

    // Start game intervals

    function startTimers() {

        clearTimers();

        gameInterval = setInterval(updateGame, 16);

        spawnInterval = setInterval(
            createFallingItem,
            levels[difficulty].spawnRate
        );

        timerInterval = setInterval(() => {

            timeLeft--;

            updateHUD();

            if (timeLeft <= 0) {
                finishGame("completed");
            }

        }, 1000);
    }

    // Stop all intervals

    function clearTimers() {

        clearInterval(gameInterval);
        clearInterval(spawnInterval);
        clearInterval(timerInterval);

        gameInterval = null;
        spawnInterval = null;
        timerInterval = null;
    }

    // Remove all falling items

    function clearItems() {

        fallingItems = [];

        itemsContainer.replaceChildren();

        area.querySelectorAll(".score-popup")
            .forEach(popup => popup.remove());
    }

    // Create a random falling candy or bomb

    function createFallingItem() {

        if (!running || paused) {
            return;
        }

        const isBomb =
            Math.random() < levels[difficulty].bombChance;

        const randomIndex =
            Math.floor(Math.random() * candies.length);

        const candy = candies[randomIndex];

        const element = document.createElement("div");

        element.className = "falling-item";

        element.textContent =
            isBomb ? "💣" : candy.icon;

        const x = Math.random() *
            Math.max(0, area.clientWidth - 42);

        const item = {

            element: element,

            x: x,
            y: -42,

            points: isBomb ? 0 : candy.points,

            isBomb: isBomb,

            speed: levels[difficulty].speed +
                Math.random()
        };

        element.style.left = item.x + "px";
        element.style.top = item.y + "px";

        itemsContainer.appendChild(element);

        fallingItems.push(item);
    }

    // Check collision between candy and basket

    function isColliding(item) {

        const itemRect =
            item.element.getBoundingClientRect();

        const basketRect =
            basket.getBoundingClientRect();

        return (

            itemRect.left < basketRect.right &&

            itemRect.right > basketRect.left &&

            itemRect.top < basketRect.bottom &&

            itemRect.bottom > basketRect.top
        );
    }

    // Display floating score animation

    function showScorePopup(text, isDanger) {

        const popup = document.createElement("div");

        popup.className = "score-popup";

        popup.textContent = text;

        popup.style.left = basketX + 15 + "px";
        popup.style.bottom = "95px";

        if (isDanger) {
            popup.style.color = "#dc2626";
        }

        area.appendChild(popup);

        setTimeout(() => {
            popup.remove();
        }, 700);
    }

    // Main game loop

    function updateGame() {

        if (!running || paused) {
            return;
        }

        if (keys.left) {
            moveBasket(-1);
        }

        if (keys.right) {
            moveBasket(1);
        }

        for (
            let i = fallingItems.length - 1;
            i >= 0;
            i--
        ) {

            const item = fallingItems[i];

            item.y += item.speed;

            item.element.style.top =
                item.y + "px";

            // Basket caught an item

            if (isColliding(item)) {

                if (item.isBomb) {

                    lives--;

                    showScorePopup("-1 Life", true);

                } else {

                    score += item.points;

                    showScorePopup(
                        "+" + item.points,
                        false
                    );
                }

                item.element.remove();

                fallingItems.splice(i, 1);

                updateHUD();

                if (lives <= 0) {

                    finishGame("game-over");

                    return;
                }

                continue;
            }

            // Item reached the bottom

            if (item.y > area.clientHeight) {

                item.element.remove();

                fallingItems.splice(i, 1);
            }
        }
    }

    // Pause game

    function pauseGame() {

        if (!running || paused) {
            return;
        }

        paused = true;

        keys.left = false;
        keys.right = false;

        clearTimers();

        showScreen(pauseScreen, true);

        pauseBtn.disabled = true;
    }

    // Resume game

    function resumeGame() {

        if (!running || !paused) {
            return;
        }

        paused = false;

        showScreen(pauseScreen, false);

        pauseBtn.disabled = false;

        startTimers();

        area.focus();
    }

    // Finish game and save result

    function finishGame(result) {

        if (!running) {
            return;
        }

        running = false;
        paused = false;

        clearTimers();

        const duration = 60 - timeLeft;

        const currentUser = Storage.getCurrentUser();

        if (!currentUser) {
            logout();
            return;
        }

        const previousBest = Storage.getBestScore(
            currentUser,
            "candy-catch"
        );

        const saved = Storage.saveGameResult(
            "candy-catch",
            difficulty,
            score,
            duration,
            result
        );

        const newBest = score > previousBest;

        bestElement.textContent =
            saved ? Math.max(score, previousBest) : previousBest;

        document.getElementById(
            "catchFinalScore"
        ).textContent = score;

        document.getElementById(
            "catchResultTitle"
        ).textContent =
            result === "completed"
                ? "Sweet Victory!"
                : "Game Over!";

        document.getElementById(
            "catchResultMessage"
        ).textContent =
            !saved
                ? "Your result could not be saved."
                : newBest
                    ? "🎉 New personal record!"
                    : "Great job! Try again to beat your score.";

        clearItems();

        pauseBtn.disabled = true;

        showScreen(pauseScreen, false);
        showScreen(endScreen, true);
    }

    // Return to start screen

    function resetGame() {

        running = false;
        paused = false;

        clearTimers();
        clearItems();

        score = 0;
        lives = 3;
        timeLeft = 60;

        keys.left = false;
        keys.right = false;

        centerBasket();
        updateHUD();

        pauseBtn.disabled = true;

        showScreen(startScreen, true);
        showScreen(pauseScreen, false);
        showScreen(endScreen, false);
    }

    // Keyboard controls

    document.addEventListener("keydown", event => {

        if (!running || paused) {
            return;
        }

        if (event.key === "ArrowLeft") {

            event.preventDefault();
            keys.left = true;
        }

        if (event.key === "ArrowRight") {

            event.preventDefault();
            keys.right = true;
        }

        if (event.key === "Escape") {
            pauseGame();
        }
    });

    document.addEventListener("keyup", event => {

        if (event.key === "ArrowLeft") {
            keys.left = false;
        }

        if (event.key === "ArrowRight") {
            keys.right = false;
        }
    });

    // Mouse and touch controls

    function bindDirectionButton(id, direction) {

        const button = document.getElementById(id);

        button.addEventListener("pointerdown", event => {

            if (!running || paused) {
                return;
            }

            event.preventDefault();

            button.setPointerCapture(event.pointerId);

            keys[direction] = true;
        });

        button.addEventListener("pointerup", () => {
            keys[direction] = false;
        });

        button.addEventListener("pointercancel", () => {
            keys[direction] = false;
        });

        button.addEventListener("lostpointercapture", () => {
            keys[direction] = false;
        });

        // Keyboard accessibility for direction buttons

        button.addEventListener("click", event => {

            if (event.detail === 0 && running && !paused) {

                moveBasket(
                    direction === "left" ? -1 : 1
                );
            }
        });
    }

    bindDirectionButton("moveLeftBtn", "left");
    bindDirectionButton("moveRightBtn", "right");

    // Button events

    document.getElementById("catchStartBtn")
        .addEventListener("click", startGame);

    document.getElementById("catchPauseBtn")
        .addEventListener("click", pauseGame);

    document.getElementById("catchResumeBtn")
        .addEventListener("click", resumeGame);

    document.getElementById("catchResetBtn")
        .addEventListener("click", resetGame);

    document.getElementById("catchRestartBtn")
        .addEventListener("click", resetGame);

    // Pause when leaving the browser window

    window.addEventListener("blur", pauseGame);

    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {
            pauseGame();
        }
    });

    // Keep basket inside the game area

    window.addEventListener("resize", () => {

        basketX = Math.max(
            0,
            Math.min(
                basketX,
                area.clientWidth - basket.offsetWidth
            )
        );

        basket.style.left = basketX + "px";
    });

    window.addEventListener("pagehide", clearTimers);

    // Initial state

    resetGame();
});
