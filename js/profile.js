
// =============================
// CandyLand - Player Profile
// =============================

document.addEventListener("DOMContentLoaded", () => {

    const user = requireLogin();

    if (!user) {
        return;
    }

    displayPersonalInformation(user);
    displayProfileStatistics(user);
    displayPersonalRecords(user);
    displayRankProgress(user);
    displayAchievements(user);
    displayGameHistory(user);

    const filters = [
        "gameFilter",
        "difficultyFilter",
        "historySort"
    ];

    filters.forEach(id => {

        document.getElementById(id)
            .addEventListener("change", () => {
                displayGameHistory(user);
            });
    });
});

// Update an element's text

function setProfileText(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

// Personal information

function displayPersonalInformation(user) {

    setProfileText("profileUsername", user.username);

    setProfileText(
        "profileFullName",
        user.firstName + " " + user.lastName
    );

    setProfileText("profileFirstName", user.firstName);
    setProfileText("profileLastName", user.lastName);
    setProfileText("profileUsernameDetail", user.username);
    setProfileText("profileEmail", user.email);

    setProfileText(
        "profileBirthDate",
        user.birthDate
    );

    setProfileText(
        "memberSince",
        Storage.formatDate(user.registeredAt)
    );

    setProfileText(
        "lastLogin",
        Storage.formatDate(user.lastLogin)
    );

    setProfileText("totalLogins", user.loginCount);
}

// Player statistics

function displayProfileStatistics(user) {

    const stats = Storage.getStatistics(user);

    setProfileText("totalPoints", stats.totalPoints);
    setProfileText("gamesPlayed", stats.gamesPlayed);
    setProfileText("bestScore", stats.bestScore);

    setProfileText(
        "totalPlayTime",
        Storage.formatDuration(stats.totalPlayTime)
    );

    setProfileText(
        "playerRank",
        Storage.getRank(stats.totalPoints)
    );
}

// Personal records

function displayPersonalRecords(user) {

    setProfileText(
        "catchBestScore",
        Storage.getBestScore(user, "candy-catch")
    );

    setProfileText(
        "memoryBestScore",
        Storage.getBestScore(user, "candy-memory")
    );
}

// Rank progress

function displayRankProgress(user) {

    const points =
        Storage.getStatistics(user).totalPoints;

    const ranks = [
        { name: "Candy Explorer", points: 500 },
        { name: "Chocolate Expert", points: 1000 },
        { name: "Sweet Master", points: 2000 },
        { name: "Candy Legend", points: 5000 }
    ];

    const nextRank = ranks.find(rank =>
        points < rank.points
    );

    const progress =
        document.getElementById("rankProgress");

    if (!nextRank) {

        progress.max = 5000;
        progress.value = 5000;

        setProfileText(
            "nextRankName",
            "Maximum Rank!"
        );

        setProfileText(
            "rankProgressText",
            "You are a Candy Legend!"
        );

        return;
    }

    progress.max = nextRank.points;
    progress.value = points;

    setProfileText(
        "nextRankName",
        nextRank.name
    );

    setProfileText(
        "rankProgressText",
        points + " / " + nextRank.points + " points"
    );
}

// Achievements

function displayAchievements(user) {

    const stats = Storage.getStatistics(user);

    const completedGames = user.history.filter(game =>
        game.result === "completed"
    );

    const achievements = [

        {
            id: "achievementFirstGame",
            unlocked: completedGames.length >= 1
        },

        {
            id: "achievement500Points",
            unlocked: stats.totalPoints >= 500
        },

        {
            id: "achievementCatch",
            unlocked:
                Storage.getBestScore(
                    user, "candy-catch"
                ) >= 300
        },

        {
            id: "achievementMemory",
            unlocked: user.history.some(game =>
                game.game === "candy-memory" &&
                game.difficulty === "hard" &&
                game.result === "completed"
            )
        },

        {
            id: "achievement10Games",
            unlocked: completedGames.length >= 10
        },

        {
            id: "achievement2000Points",
            unlocked: stats.totalPoints >= 2000
        }
    ];

    achievements.forEach(achievement => {

        const card =
            document.getElementById(achievement.id);

        if (!card) {
            return;
        }

        const status =
            card.querySelector(".achievement-status");

        card.classList.toggle(
            "unlocked",
            achievement.unlocked
        );

        card.classList.toggle(
            "locked",
            !achievement.unlocked
        );

        status.textContent = achievement.unlocked
            ? "✓ Unlocked"
            : "🔒 Locked";
    });
}

// Filter and sort game history

function displayGameHistory(user) {

    const gameFilter =
        document.getElementById("gameFilter").value;

    const difficultyFilter =
        document.getElementById("difficultyFilter").value;

    const sortOption =
        document.getElementById("historySort").value;

    let history = [...user.history];

    if (gameFilter !== "all") {

        history = history.filter(game =>
            game.game === gameFilter
        );
    }

    if (difficultyFilter !== "all") {

        history = history.filter(game =>
            game.difficulty === difficultyFilter
        );
    }

    switch (sortOption) {

        case "oldest":

            history.sort((a, b) =>
                new Date(a.date) - new Date(b.date)
            );

            break;

        case "highest":

            history.sort((a, b) =>
                b.score - a.score
            );

            break;

        case "lowest":

            history.sort((a, b) =>
                a.score - b.score
            );

            break;

        default:

            history.sort((a, b) =>
                new Date(b.date) - new Date(a.date)
            );
    }

    renderHistoryTable(history);
}

// Build the history table dynamically

function renderHistoryTable(history) {

    const tbody =
        document.getElementById("historyBody");

    tbody.replaceChildren();

    if (history.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.className = "empty-state";

        cell.textContent = "🍬 No matching games found.";

        row.appendChild(cell);
        tbody.appendChild(row);
    }

    history.forEach(game => {

        const row = document.createElement("tr");

        const gameCell = document.createElement("td");

        gameCell.textContent =
            Storage.getGameName(game.game);

        const difficultyCell =
            document.createElement("td");

        const difficultyBadge =
            document.createElement("span");

        difficultyBadge.className =
            "difficulty-badge " + game.difficulty;

        difficultyBadge.textContent =
            capitalize(game.difficulty);

        difficultyCell.appendChild(difficultyBadge);

        const scoreCell = document.createElement("td");

        scoreCell.className = "history-score";
        scoreCell.textContent = game.score;

        const durationCell =
            document.createElement("td");

        durationCell.textContent =
            Storage.formatDuration(game.duration);

        const dateCell = document.createElement("td");

        dateCell.textContent =
            Storage.formatDate(game.date);

        const resultCell =
            document.createElement("td");

        const resultBadge =
            document.createElement("span");

        resultBadge.className =
            "result-badge " + game.result;

        resultBadge.textContent =
            game.result === "completed"
                ? "Completed"
                : "Game Over";

        resultCell.appendChild(resultBadge);

        row.append(
            gameCell,
            difficultyCell,
            scoreCell,
            durationCell,
            dateCell,
            resultCell
        );

        tbody.appendChild(row);
    });

    setProfileText(
        "historyCount",
        "Showing " + history.length + " games"
    );
}

function capitalize(text) {

    return text.charAt(0).toUpperCase() +
        text.slice(1);
}
