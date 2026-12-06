
// =============================
// CandyLand - Candy Memory
// =============================

document.addEventListener("DOMContentLoaded", () => {

    const user = requireLogin();

    if (!user) {
        return;
    }

    const board =
        document.getElementById("memoryBoard");

    const difficultySelect =
        document.getElementById("memoryDifficulty");

    const scoreElement =
        document.getElementById("memoryScore");

    const movesElement =
        document.getElementById("memoryMoves");

    const pairsElement =
        document.getElementById("memoryPairs");

    const timeElement =
        document.getElementById("memoryTime");

    const bestElement =
        document.getElementById("memoryBest");

    const progress =
        document.getElementById("memoryProgress");

    const progressText =
        document.getElementById("memoryProgressText");

    const message =
        document.getElementById("memoryMessage");

    const startScreen =
        document.getElementById("memoryStartScreen");

    const pauseScreen =
        document.getElementById("memoryPauseScreen");

    const endScreen =
        document.getElementById("memoryEndScreen");

    const pauseBtn =
        document.getElementById("memoryPauseBtn");

    // Candy symbols

    const candySymbols = [

        "🍬", "🍭", "🍫", "🧁",
        "🍩", "🍪", "🍰", "🍦",
        "🍨", "🍡", "🥨", "🍮"
    ];

    // Difficulty settings

    const levels = {

        easy: {
            pairs: 6,
            boardClass: "easy-board"
        },

        medium: {
            pairs: 8,
            boardClass: "medium-board"
        },

        hard: {
            pairs: 12,
            boardClass: "hard-board"
        }
    };

    // Game state

    let difficulty = "easy";

    let score = 0;
    let moves = 0;
    let matchedPairs = 0;
    let totalPairs = 6;

    let elapsedTime = 0;

    let firstCard = null;
    let secondCard = null;

    let boardLocked = false;

    let running = false;
    let paused = false;

    let timerInterval = null;
    let flipTimeout = null;

    bestElement.textContent =
        Storage.getBestScore(user, "candy-memory");

    // Show or hide a game screen

    function showScreen(screen, visible) {

        screen.classList.toggle("hidden", !visible);

        screen.style.display =
            visible ? "flex" : "none";
    }

    // Display a game message

    function showMemoryMessage(text, type = "") {

        message.textContent = text;

        message.className = "memory-message";

        if (type) {
            message.classList.add(type);
        }
    }

    // Shuffle array using Fisher-Yates

    function shuffle(array) {

        const shuffled = [...array];

        for (
            let i = shuffled.length - 1;
            i > 0;
            i--
        ) {

            const j = Math.floor(
                Math.random() * (i + 1)
            );

            [shuffled[i], shuffled[j]] =
                [shuffled[j], shuffled[i]];
        }

        return shuffled;
    }

    // Update statistics

    function updateHUD() {

        scoreElement.textContent = score;

        movesElement.textContent = moves;

        pairsElement.textContent =
            matchedPairs + " / " + totalPairs;

        timeElement.textContent =
            Storage.formatDuration(elapsedTime);

        const percentage = Math.round(
            matchedPairs / totalPairs * 100
        );

        progress.value = percentage;

        progressText.textContent =
            percentage + "%";
    }

    // Start timer

    function startTimer() {

        clearInterval(timerInterval);

        timerInterval = setInterval(() => {

            elapsedTime++;

            updateHUD();

        }, 1000);
    }

    // Clear timers

    function clearTimers() {

        clearInterval(timerInterval);

        clearTimeout(flipTimeout);

        timerInterval = null;
        flipTimeout = null;
    }

    // Create a single memory card

    function createCard(symbol, index) {

        const card = document.createElement("button");

        card.type = "button";

        card.className = "memory-card";

        card.dataset.symbol = symbol;

        card.dataset.index = index;

        card.setAttribute(
            "aria-label",
            "Hidden card " + (index + 1)
        );

        const inner = document.createElement("span");

        inner.className = "card-inner";

        const front = document.createElement("span");

        front.className = "card-front";

        front.textContent = "?";

        const back = document.createElement("span");

        back.className = "card-back";

        back.textContent = symbol;

        front.setAttribute("aria-hidden", "true");

        back.setAttribute("aria-hidden", "true");

        inner.append(front, back);

        card.appendChild(inner);

        return card;
    }

    // Create the game board

    function createBoard() {

        board.replaceChildren();

        board.className =
            "memory-board " +
            levels[difficulty].boardClass;

        const selectedSymbols =
            shuffle(candySymbols).slice(0, totalPairs);

        const duplicatedSymbols = [
            ...selectedSymbols,
            ...selectedSymbols
        ];

        const shuffledCards =
            shuffle(duplicatedSymbols);

        shuffledCards.forEach((symbol, index) => {

            const card = createCard(symbol, index);

            board.appendChild(card);
        });
    }

    // Start game

    function startGame() {

        clearTimers();

        difficulty = difficultySelect.value;

        totalPairs = levels[difficulty].pairs;

        score = 0;
        moves = 0;
        matchedPairs = 0;
        elapsedTime = 0;

        firstCard = null;
        secondCard = null;

        boardLocked = false;

        running = true;
        paused = false;

        createBoard();
        updateHUD();

        showScreen(startScreen, false);
        showScreen(pauseScreen, false);
        showScreen(endScreen, false);

        showMemoryMessage(
            "Find the matching candy pairs!"
        );

        pauseBtn.disabled = false;

        startTimer();

        const firstButton =
            board.querySelector(".memory-card");

        if (firstButton) {
            firstButton.focus();
        }
    }

    // Flip a card

    function flipCard(card) {

        card.classList.add("flipped");

        card.setAttribute(
            "aria-label",
            "Revealed card " + card.dataset.symbol
        );
    }

    // Hide a card

    function hideCard(card) {

        card.classList.remove("flipped");

        card.setAttribute(
            "aria-label",
            "Hidden card " +
            (Number(card.dataset.index) + 1)
        );
    }

    // Reset selected cards

    function resetSelectedCards() {

        firstCard = null;
        secondCard = null;

        boardLocked = false;
    }

    // Hide unmatched cards

    function hideUnmatchedCards() {

        if (firstCard && secondCard) {

            hideCard(firstCard);
            hideCard(secondCard);
        }

        resetSelectedCards();

        flipTimeout = null;
    }

    // Check if two cards match

    function checkMatch() {

        moves++;

        const isMatch =
            firstCard.dataset.symbol ===
            secondCard.dataset.symbol;

        if (isMatch) {

            firstCard.classList.add("matched");
            secondCard.classList.add("matched");

            firstCard.disabled = true;
            secondCard.disabled = true;

            firstCard.setAttribute(
                "aria-label",
                "Matched " + firstCard.dataset.symbol
            );

            secondCard.setAttribute(
                "aria-label",
                "Matched " + secondCard.dataset.symbol
            );

            matchedPairs++;

            score += 50;

            showMemoryMessage(
                "Great match! +50 points",
                "success"
            );

            resetSelectedCards();

            updateHUD();

            if (matchedPairs === totalPairs) {
                finishGame();
            }

        } else {

            score = Math.max(0, score - 5);

            boardLocked = true;

            showMemoryMessage(
                "Not a match! Try again. -5 points",
                "error"
            );

            updateHUD();

            flipTimeout = setTimeout(
                hideUnmatchedCards,
                1000
            );
        }
    }

    // Handle card clicks using event delegation

    board.addEventListener("click", event => {

        const card =
            event.target.closest(".memory-card");

        if (
            !card ||
            !running ||
            paused ||
            boardLocked ||
            card === firstCard ||
            card.classList.contains("matched")
        ) {
            return;
        }

        flipCard(card);

        if (!firstCard) {

            firstCard = card;

            showMemoryMessage(
                "Choose another card."
            );

            return;
        }

        secondCard = card;

        checkMatch();
    });

    // Pause game

    function pauseGame() {

        if (!running || paused) {
            return;
        }

        paused = true;

        clearInterval(timerInterval);

        if (flipTimeout !== null) {

            clearTimeout(flipTimeout);

            hideUnmatchedCards();
        }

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

        startTimer();
    }

    // Finish game

    function finishGame() {

        if (!running) {
            return;
        }

        running = false;
        paused = false;

        clearTimers();

        // Completion bonus

        score += 100;

        updateHUD();

        const currentUser =
            Storage.getCurrentUser();

        if (!currentUser) {

            logout();

            return;
        }

        const previousBest =
            Storage.getBestScore(
                currentUser,
                "candy-memory"
            );

        const saved = Storage.saveGameResult(
            "candy-memory",
            difficulty,
            score,
            elapsedTime,
            "completed"
        );

        const newBest = score > previousBest;

        bestElement.textContent =
            saved ? Math.max(previousBest, score) : previousBest;

        document.getElementById(
            "memoryFinalScore"
        ).textContent = score;

        document.getElementById(
            "memoryFinalMoves"
        ).textContent = moves;

        document.getElementById(
            "memoryFinalTime"
        ).textContent =
            Storage.formatDuration(elapsedTime);

        document.getElementById(
            "memoryResultMessage"
        ).textContent =
            !saved
                ? "Your result could not be saved."
                : newBest
                    ? "🎉 New personal record!"
                    : "Amazing memory! Keep playing.";

        showMemoryMessage(
            "Congratulations! All pairs matched!",
            "success"
        );

        pauseBtn.disabled = true;

        showScreen(pauseScreen, false);
        showScreen(endScreen, true);
    }

    // Reset game

    function resetGame() {

        clearTimers();

        running = false;
        paused = false;

        score = 0;
        moves = 0;
        matchedPairs = 0;
        elapsedTime = 0;

        difficulty = difficultySelect.value;

        totalPairs = levels[difficulty].pairs;

        resetSelectedCards();

        board.replaceChildren();

        updateHUD();

        pauseBtn.disabled = true;

        showScreen(startScreen, true);
        showScreen(pauseScreen, false);
        showScreen(endScreen, false);

        showMemoryMessage(
            "Choose a difficulty and start playing!"
        );
    }

    // Button events

    document.getElementById("memoryStartBtn")
        .addEventListener("click", startGame);

    document.getElementById("memoryPauseBtn")
        .addEventListener("click", pauseGame);

    document.getElementById("memoryResumeBtn")
        .addEventListener("click", resumeGame);

    document.getElementById("memoryResetBtn")
        .addEventListener("click", resetGame);

    document.getElementById("memoryRestartBtn")
        .addEventListener("click", resetGame);

    difficultySelect.addEventListener("change", () => {

        if (!running) {

            totalPairs =
                levels[difficultySelect.value].pairs;

            updateHUD();
        }
    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            pauseGame();
        }
    });

    window.addEventListener("blur", pauseGame);

    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {
            pauseGame();
        }
    });

    window.addEventListener("pagehide", clearTimers);

    // Initial state

    resetGame();
});
