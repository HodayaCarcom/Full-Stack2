
// =============================
// CandyLand - Local Storage
// =============================

const Storage = {

    USERS_KEY: "candyland_users",
    SESSION_KEY: "candyland_session",

    // Read all registered users

    getUsers() {
        const data = localStorage.getItem(this.USERS_KEY);

        // Protect against corrupted data in Local Storage
        try {
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error("Corrupted users data", error);
            return [];
        }
    },

    // Save all registered users

    saveUsers(users) {
        localStorage.setItem(
            this.USERS_KEY,
            JSON.stringify(users)
        );
    },

    // Find a user by username

    getUser(username) {
        return this.getUsers().find(user =>
            user.username.toLowerCase() === username.toLowerCase()
        );
    },

    // Check whether an email already exists

    emailExists(email) {
        return this.getUsers().some(user =>
            user.email.toLowerCase() === email.toLowerCase()
        );
    },

    // Add a new user

    addUser(user) {

        const users = this.getUsers();

        if (this.getUser(user.username) ||
            this.emailExists(user.email)) {
            return false;
        }

        users.push(user);

        this.saveUsers(users);

        return true;
    },

    // Update an existing user

    updateUser(updatedUser) {

        const users = this.getUsers();

        const index = users.findIndex(user =>
            user.username.toLowerCase() ===
            updatedUser.username.toLowerCase()
        );

        if (index !== -1) {

            users[index] = updatedUser;

            this.saveUsers(users);

            return true;
        }

        return false;
    },

    // Create a login session

    createSession(username, rememberMe) {

        const duration = rememberMe
            ? 7 * 24 * 60 * 60
            : 60 * 60;

        const token = crypto.randomUUID();

        const session = {
            username: username,
            token: token,
            expiresAt: Date.now() + duration * 1000
        };

        localStorage.setItem(
            this.SESSION_KEY,
            JSON.stringify(session)
        );

        document.cookie =
            "candyland_token=" +
            encodeURIComponent(token) +
            "; max-age=" + duration +
            "; path=/; SameSite=Lax";
    },

    // Read a cookie by name

    getCookie(name) {

        const cookies = document.cookie.split(";");

        for (const cookie of cookies) {

            const parts = cookie.trim().split("=");

            if (parts[0] === name) {
                return decodeURIComponent(parts.slice(1).join("="));
            }
        }

        return null;
    },

    // Get the currently logged-in user

    getCurrentUser() {

        const data = localStorage.getItem(this.SESSION_KEY);

        if (!data) {
            return null;
        }

        const session = JSON.parse(data);

        const cookieToken = this.getCookie("candyland_token");

        if (
            Date.now() >= session.expiresAt ||
            cookieToken !== session.token
        ) {
            this.clearSession();
            return null;
        }

        const user = this.getUser(session.username);

        if (!user) {
            this.clearSession();
            return null;
        }

        return user;
    },

    // Delete the current session

    clearSession() {

        localStorage.removeItem(this.SESSION_KEY);

        document.cookie =
            "candyland_token=; max-age=0; path=/; SameSite=Lax";
    },

    // Save a completed game

    saveGameResult(game, difficulty, score, duration, result) {

        const user = this.getCurrentUser();

        if (!user) {
            return false;
        }

        const gameResult = {
            id: crypto.randomUUID(),
            game: game,
            difficulty: difficulty,
            score: score,
            duration: duration,
            result: result,
            date: new Date().toISOString()
        };

        user.history.push(gameResult);

        return this.updateUser(user);
    },

    // Calculate player statistics

    getStatistics(user) {

        const history = user.history || [];

        const totalPoints = history.reduce(
            (sum, game) => sum + game.score, 0
        );

        const totalPlayTime = history.reduce(
            (sum, game) => sum + game.duration, 0
        );

        const bestScore = history.reduce(
            (best, game) => Math.max(best, game.score), 0
        );

        return {
            totalPoints: totalPoints,
            gamesPlayed: history.length,
            bestScore: bestScore,
            totalPlayTime: totalPlayTime
        };
    },

    // Get the best score for a specific game

    getBestScore(user, gameName) {

        return user.history
            .filter(game => game.game === gameName)
            .reduce(
                (best, game) => Math.max(best, game.score),
                0
            );
    },

    // Generate the leaderboard

    getLeaderboard() {

        return this.getUsers()
            .map(user => {

                const stats = this.getStatistics(user);

                return {
                    username: user.username,
                    totalPoints: stats.totalPoints,
                    gamesPlayed: stats.gamesPlayed
                };
            })
            .filter(user => user.gamesPlayed > 0)
            .sort((a, b) => b.totalPoints - a.totalPoints);
    },

    // Format a date and time

    formatDate(date) {

        if (!date) {
            return "—";
        }

        return new Date(date).toLocaleString("en-GB");
    },

    // Format seconds as minutes and seconds

    formatDuration(seconds) {

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);

        return String(minutes).padStart(2, "0") +
            ":" +
            String(remainingSeconds).padStart(2, "0");
    },

    // Convert game identifiers into display names

    getGameName(game) {

        const names = {
            "candy-catch": "Candy Catch",
            "candy-memory": "Candy Memory"
        };

        return names[game] || game;
    },

    // Get the player's current rank

    getRank(points) {

        if (points >= 5000) {
            return "👑 Candy Legend";
        }

        if (points >= 2000) {
            return "🧁 Sweet Master";
        }

        if (points >= 1000) {
            return "🍫 Chocolate Expert";
        }

        if (points >= 500) {
            return "🍭 Candy Explorer";
        }

        return "🍬 Sweet Beginner";
    }
};
