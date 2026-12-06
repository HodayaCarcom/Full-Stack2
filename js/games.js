
// =============================
// CandyLand - Games Dashboard
// =============================

document.addEventListener("DOMContentLoaded", () => {

    const user = requireLogin();

    if (!user) {
        return;
    }

    displayDashboard(user);
    displayLeaderboard(user);
    displayRecentActivity(user);
});

// Update text inside an element

function setDashboardText(ids, value) {

    ids.forEach(id => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }
    });
}

// Display current player information

function displayDashboard(user) {

    const stats = Storage.getStatistics(user);

    setDashboardText(
        ["welcomeUsername", "welcomeName", "welcomeUser"],
        user.firstName
    );

    setDashboardText(
        ["headerUsername"],
        user.username
    );

    setDashboardText(
        ["totalPoints", "totalScore"],
        stats.totalPoints
    );

    setDashboardText(
        ["gamesPlayed", "totalGames"],
        stats.gamesPlayed
    );

    setDashboardText(
        ["bestScore", "highScore"],
        stats.bestScore
    );

    setDashboardText(
        ["playerRank", "currentRank"],
        Storage.getRank(stats.totalPoints)
    );

    setDashboardText(
        ["catchBestScore", "catchBest"],
        Storage.getBestScore(user, "candy-catch")
    );

    setDashboardText(
        ["memoryBestScore", "memoryBest"],
        Storage.getBestScore(user, "candy-memory")
    );

    setDashboardText(
        ["totalPlayTime"],
        Storage.formatDuration(stats.totalPlayTime)
    );
}

// Display leaderboard

function displayLeaderboard(currentUser) {

    const tbody =
        document.getElementById("leaderboardBody") ||
        document.querySelector("#leaderboard tbody");

    if (!tbody) {
        return;
    }

    tbody.replaceChildren();

    const players = Storage.getLeaderboard();

    if (players.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.className = "empty-state";
        cell.textContent = "No scores yet. Be the first to play!";

        row.appendChild(cell);
        tbody.appendChild(row);

        return;
    }

    players.forEach((player, index) => {

        const row = document.createElement("tr");

        const medals = ["🥇", "🥈", "🥉"];

        const rank = medals[index] || index + 1;

        const isCurrentUser =
            player.username === currentUser.username;

        if (isCurrentUser) {
            row.classList.add("current-player");
        }

        const values = [
            rank,
            player.username + (isCurrentUser ? " (You)" : ""),
            player.gamesPlayed,
            player.totalPoints
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });
}

// Display recent game activity from all users

function displayRecentActivity(currentUser) {

    const container =
        document.getElementById("recentActivity") ||
        document.getElementById("activityList") ||
        document.getElementById("recentActivityList") ||
        document.getElementById("recentActivityBody");

    if (!container) {
        return;
    }

    container.replaceChildren();

    const activities = [];

    Storage.getUsers().forEach(user => {

        user.history.forEach(game => {

            activities.push({
                username: user.username,
                ...game
            });
        });
    });

    activities.sort((a, b) =>
        new Date(b.date) - new Date(a.date)
    );

    const recent = activities.slice(0, 8);

    if (recent.length === 0) {

        const message = document.createElement(
            container.tagName === "TBODY" ? "tr" : "p"
        );

        if (container.tagName === "TBODY") {

            const cell = document.createElement("td");

            cell.colSpan = 4;
            cell.textContent = "No recent activity yet.";

            message.appendChild(cell);

        } else {

            message.className = "empty-state";
            message.textContent = "No recent activity yet.";
        }

        container.appendChild(message);

        return;
    }

    recent.forEach(activity => {

        const playerName =
            activity.username === currentUser.username
                ? activity.username + " (You)"
                : activity.username;

        if (container.tagName === "TBODY") {

            const row = document.createElement("tr");

            const values = [
                playerName,
                Storage.getGameName(activity.game),
                activity.score + " points",
                Storage.formatDate(activity.date)
            ];

            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value;
                row.appendChild(cell);
            });

            container.appendChild(row);

            return;
        }

        const item = document.createElement("article");

        item.className = "activity-item";

        const icon = document.createElement("span");

        icon.className = "activity-icon";

        icon.textContent =
            activity.game === "candy-catch" ? "🧺" : "🍭";

        const details = document.createElement("div");

        details.className = "activity-info";

        const title = document.createElement("h4");

        title.textContent =
            playerName + " played " +
            Storage.getGameName(activity.game);

        const description = document.createElement("p");

        description.textContent =
            activity.score + " points · " +
            activity.difficulty + " · " +
            Storage.formatDate(activity.date);

        details.append(title, description);
        item.append(icon, details);

        container.appendChild(item);
    });
}
