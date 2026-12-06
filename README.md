
# 🍭 CandyLand – A Sweet World of Games

## Project Overview

CandyLand is an interactive, candy-themed gaming website developed as part of the Full-Stack Web Development course.

The website allows users to register, log in, play games, collect points, unlock achievements, track their progress, and compete with other registered players through a leaderboard.

The project is implemented entirely on the client side using HTML, CSS, and JavaScript, without external libraries, a backend server, or a database.

---

## Main Features

### 👤 User Management

- New user registration.
- Existing user login.
- Form validation using Regular Expressions (Regex).
- Username and email uniqueness validation.
- Password confirmation and strength validation.
- Password hashing using the Web Crypto API.
- Temporary account blocking after three failed login attempts.
- Cookie-based session expiration.
- Remember Me functionality.
- Login history and login count tracking.
- Logout functionality.
- Protected internal pages.

### 🎮 Games Dashboard

- Personalized welcome message.
- Total accumulated points.
- Number of games played.
- Personal best score.
- Total playing time.
- Leaderboard of registered players.
- Recent game activity.
- Two fully implemented games.
- Additional games marked as under development.

### 🏆 Player Profile

- Personal account information.
- Registration and last login dates.
- Personal game statistics.
- Personal records.
- Player ranks and progress tracking.
- Unlockable achievements.
- Game history.
- Filtering by game and difficulty.
- Sorting game results.

---

## Available Games

### 🧺 Candy Catch

Candy Catch is an interactive movement-based game.

The player controls a basket and attempts to catch falling candies while avoiding bombs.

#### Game Rules

- Each game lasts 60 seconds.
- The player starts with three lives.
- Catching candies increases the score.
- Catching a bomb removes one life.
- The game ends when the timer reaches zero or all lives are lost.
- Game results are saved automatically.
- The player can pause, resume, and restart the game.

#### Controls

- Left Arrow – Move left.
- Right Arrow – Move right.
- Escape – Pause the game.
- On-screen buttons – Mouse and touch controls.

#### Scoring System

| Item | Points |
|------|--------|
| 🍬 Candy | 10 |
| 🍭 Lollipop | 20 |
| 🍫 Chocolate | 30 |
| 🧁 Cupcake | 50 |
| 💣 Bomb | Lose one life |

#### Difficulty Levels

| Level | Falling Speed | Spawn Interval | Bomb Chance |
|-------|---------------|----------------|-------------|
| Easy | 2 | 1000 ms | 10% |
| Medium | 3.5 | 750 ms | 18% |
| Hard | 5 | 500 ms | 25% |

Higher difficulty levels increase the falling speed, item frequency, and probability of bombs.

---

### 🧠 Candy Memory

Candy Memory is a logic-based matching game that challenges the player's memory and concentration.

The player must reveal cards and find matching pairs of candy symbols.

#### Game Rules

- Cards are randomly shuffled at the beginning of each game.
- The player reveals two cards at a time.
- Matching cards remain visible.
- Unmatched cards are hidden after a short delay.
- The game tracks points, moves, matched pairs, and playing time.
- The game ends when all pairs are matched.
- Completed game results are saved automatically.
- The player can pause, resume, and restart the game.

#### Difficulty Levels

| Level | Cards | Pairs |
|-------|-------|-------|
| Easy | 12 | 6 |
| Medium | 16 | 8 |
| Hard | 24 | 12 |

#### Scoring System

| Action | Points |
|--------|--------|
| Matching a pair | +50 |
| Incorrect match | -5 |
| Completing the game | +100 |

The score cannot decrease below zero.

---

## 🏅 Achievements

Players can unlock achievements by completing games and reaching different milestones.

| Achievement | Requirement |
|-------------|-------------|
| First Adventure | Complete the first game |
| Sweet Collector | Earn 500 total points |
| Candy Master | Score at least 300 points in Candy Catch |
| Memory Genius | Complete Candy Memory on Hard difficulty |
| Sweet Addict | Complete 10 games |
| Candy Champion | Earn 2000 total points |

---

## 👑 Player Ranks

Player ranks are calculated according to accumulated points.

| Rank | Required Points |
|------|-----------------|
| 🍬 Sweet Beginner | 0 |
| 🍭 Candy Explorer | 500 |
| 🍫 Chocolate Expert | 1000 |
| 🧁 Sweet Master | 2000 |
| 👑 Candy Legend | 5000 |

---

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- DOM Manipulation
- CSS Flexbox
- CSS Grid
- CSS Animations and Transitions
- Local Storage
- Cookies
- JSON
- Regular Expressions
- Web Crypto API
- Git and GitHub
- Visual Studio Code
- Live Server

No external JavaScript libraries or frameworks are required.

---

## Project Structure

```text
CandyLand/
│
├── index.html
├── register.html
├── games.html
├── profile.html
├── candy-catch.html
├── candy-memory.html
│
├── css/
│   ├── style.css
│   ├── auth.css
│   ├── games.css
│   ├── profile.css
│   ├── candy-catch.css
│   └── candy-memory.css
│
├── js/
│   ├── storage.js
│   ├── auth.js
│   ├── games.js
│   ├── profile.js
│   ├── candy-catch.js
│   └── candy-memory.js
│
└── README.md
```

---

## HTML Pages

| File | Description |
|------|-------------|
| index.html | Login page |
| register.html | New user registration page |
| games.html | Main games dashboard and leaderboard |
| profile.html | Personal information, achievements, and game history |
| candy-catch.html | Candy Catch game interface |
| candy-memory.html | Candy Memory game interface |

---

## CSS Files

| File | Description |
|------|-------------|
| style.css | Global styles, colors, buttons, and shared components |
| auth.css | Login and registration page design |
| games.css | Dashboard, navigation, game cards, and leaderboard design |
| profile.css | Profile, statistics, achievements, and history design |
| candy-catch.css | Candy Catch game layout and animations |
| candy-memory.css | Memory cards, board layout, and animations |

The website uses a consistent candy-themed design with pastel colors, rounded components, animations, and responsive layouts.

---

## JavaScript Files

### storage.js

Responsible for managing persistent data and user sessions.

Main functions:

| Function | Description |
|----------|-------------|
| getUsers() | Retrieves registered users |
| saveUsers() | Saves users to Local Storage |
| getUser() | Finds a user by username |
| emailExists() | Checks whether an email is registered |
| addUser() | Adds a new user |
| updateUser() | Updates existing user information |
| createSession() | Creates a login session and cookie |
| getCookie() | Retrieves a cookie by name |
| getCurrentUser() | Validates the current session |
| clearSession() | Removes the current session |
| saveGameResult() | Saves a game result |
| getStatistics() | Calculates player statistics |
| getBestScore() | Retrieves a personal game record |
| getLeaderboard() | Generates the player leaderboard |
| formatDate() | Formats dates |
| formatDuration() | Formats playing time |
| getGameName() | Returns a game's display name |
| getRank() | Calculates the player's rank |

### auth.js

Responsible for registration, authentication, validation, and access control.

Main functions:

| Function | Description |
|----------|-------------|
| hashPassword() | Hashes a password using Web Crypto |
| validateRegistration() | Validates registration information |
| handleRegistration() | Processes new user registration |
| handleLogin() | Processes login attempts |
| showMessage() | Displays success or error messages |
| requireLogin() | Prevents unauthorized access |
| updateHeaderUser() | Displays the current username |
| logout() | Ends the current session |

### games.js

Responsible for dynamically displaying the games dashboard.

Main functions:

| Function | Description |
|----------|-------------|
| setDashboardText() | Updates dashboard elements |
| displayDashboard() | Displays player statistics |
| displayLeaderboard() | Generates the leaderboard |
| displayRecentActivity() | Displays recent player activities |

### profile.js

Responsible for displaying personal information and player progress.

Main functions:

| Function | Description |
|----------|-------------|
| setProfileText() | Updates profile elements |
| displayPersonalInformation() | Displays account information |
| displayProfileStatistics() | Displays personal statistics |
| displayPersonalRecords() | Displays personal game records |
| displayRankProgress() | Calculates rank progression |
| displayAchievements() | Checks and displays achievements |
| displayGameHistory() | Filters and sorts game history |
| renderHistoryTable() | Dynamically creates history rows |
| capitalize() | Capitalizes display text |

### candy-catch.js

Responsible for the Candy Catch game logic.

Main functions:

| Function | Description |
|----------|-------------|
| startGame() | Initializes a new game |
| resetGame() | Resets the game state |
| updateGame() | Updates movement and collisions |
| createFallingItem() | Creates random candies and bombs |
| moveBasket() | Controls basket movement |
| centerBasket() | Resets basket position |
| isColliding() | Detects collisions |
| updateHUD() | Updates score, lives, and timer |
| showScorePopup() | Displays animated score feedback |
| showScreen() | Controls game overlays |
| startTimers() | Starts game intervals |
| clearTimers() | Stops game intervals |
| clearItems() | Removes falling items |
| bindDirectionButton() | Connects movement controls |
| pauseGame() | Pauses the game |
| resumeGame() | Resumes the game |
| finishGame() | Ends the game and saves results |

### candy-memory.js

Responsible for the Candy Memory game logic.

Main functions:

| Function | Description |
|----------|-------------|
| shuffle() | Randomizes cards using Fisher-Yates |
| createCard() | Creates a memory card dynamically |
| createBoard() | Generates the game board |
| startGame() | Initializes a new game |
| resetGame() | Resets the game state |
| flipCard() | Reveals a selected card |
| hideCard() | Hides a card |
| checkMatch() | Checks whether two cards match |
| resetSelectedCards() | Clears selected card references |
| hideUnmatchedCards() | Hides incorrect pairs |
| updateHUD() | Updates game statistics |
| showMemoryMessage() | Displays game feedback |
| showScreen() | Controls game overlays |
| startTimer() | Starts the game timer |
| clearTimers() | Stops timers and pending timeouts |
| pauseGame() | Pauses the game |
| resumeGame() | Resumes the game |
| finishGame() | Saves the completed game result |

---

## Data Storage

The project uses the browser's Local Storage to store information persistently.

JavaScript objects and arrays are converted into JSON strings using JSON.stringify() and restored using JSON.parse().

### Local Storage Keys

| Key | Description |
|-----|-------------|
| candyland_users | Stores registered users and their histories |
| candyland_session | Stores the current login session |

### User Data Structure

```javascript
{
    firstName: "Noa",
    lastName: "Levi",
    username: "Noa123",
    email: "noa@example.com",
    birthDate: "2002-05-10",

    salt: "...",
    passwordHash: "...",

    registeredAt: "...",
    lastLogin: null,
    loginCount: 0,
    loginHistory: [],

    failedAttempts: 0,
    blockedUntil: null,

    history: []
}
```

Each user contains personal information, authentication information, login history, and game history.

### Game Result Data Structure

```javascript
{
    id: "...",
    game: "candy-catch",
    difficulty: "easy",
    score: 350,
    duration: 60,
    result: "completed",
    date: "..."
}
```

Game statistics, achievements, personal records, and rankings are calculated dynamically from the user's game history.

### Session Data Structure

```javascript
{
    username: "Noa123",
    token: "...",
    expiresAt: 0
}
```

The session expiration value is stored as a timestamp.

The session token is also stored in a browser cookie named candyland_token.

---

## Authentication Rules

| Rule | Value |
|------|-------|
| Username length | 3–20 characters |
| Minimum password length | 8 characters |
| Password requirements | At least one English letter and one digit |
| Maximum failed login attempts | 3 |
| Temporary account block | 5 minutes |
| Regular session duration | 1 hour |
| Remember Me duration | 7 days |

---

## Application Flow

```text
Registration
     |
     v
Login
     |
     v
Games Dashboard
     |
     +----> Candy Catch
     |
     +----> Candy Memory
     |
     +----> Player Profile
     |
     +----> Leaderboard
     |
     v
Logout
```

---

## JavaScript Concepts Demonstrated

The project demonstrates the following JavaScript concepts:

- Variables and constants.
- Primitive data types.
- Conditional statements.
- Loops.
- Functions and arrow functions.
- Arrays and objects.
- Higher-order functions.
- Array methods: map, filter, reduce, find, some, sort, and forEach.
- DOM selection and manipulation.
- Dynamic HTML element creation.
- Event listeners.
- Event delegation.
- Keyboard and pointer events.
- Timers using setTimeout and setInterval.
- Random number generation.
- Date and time management.
- JSON serialization and parsing.
- Local Storage.
- Cookies and session expiration.
- Regular Expressions.
- Asynchronous functions.
- Error handling.

---

## Installation and Running the Project

### Requirements

- Visual Studio Code.
- Live Server extension.
- A modern web browser.

### Running Instructions

1. Clone or download the project repository.
2. Open the project folder in Visual Studio Code.
3. Install the Live Server extension if necessary.
4. Right-click index.html.
5. Select "Open with Live Server".
6. Register a new user.
7. Log in and start playing.

Example local address:

```text
http://127.0.0.1:5500/index.html
```

### Important Notes

The website should be opened using Live Server rather than directly through the file system.

Local Storage is specific to the browser and website origin. Changing the browser, hostname, or port may result in a separate user database.

Users and scores are shared only within the same browser storage environment.

The authentication system is designed for educational purposes and is not intended for production use. Do not enter real passwords or sensitive personal information.

---

## Testing Checklist

- [ ] Register a new user.
- [ ] Reject duplicate usernames and emails.
- [ ] Validate registration fields.
- [ ] Log in with correct credentials.
- [ ] Reject incorrect passwords.
- [ ] Block an account after three failed attempts.
- [ ] Verify session expiration.
- [ ] Verify Remember Me functionality.
- [ ] Play Candy Catch on all difficulty levels.
- [ ] Play Candy Memory on all difficulty levels.
- [ ] Verify pause, resume, and restart functionality.
- [ ] Verify game result storage.
- [ ] Verify personal statistics.
- [ ] Verify achievements and player ranks.
- [ ] Verify leaderboard with multiple users.
- [ ] Verify history filtering and sorting.
- [ ] Verify data persistence after refreshing.
- [ ] Verify logout and protected pages.
- [ ] Verify responsive layouts.

---

## Future Improvements

Additional games planned for future development:

- 🧁 Cupcake Puzzle
- 🍫 Chocolate Maze
- 🍩 Donut Rush
- 🍬 Candy Match

Other possible improvements:

- Sound effects and background music.
- Additional achievements.
- More difficulty levels.
- Custom player avatars.
- Daily challenges.
- Server-side authentication and shared database.

---

## Authors

- Hodaya Carcom
- [Partner Name]

## Academic Information

- Course: Full-Stack Web Development
- Project: Part B – JavaScript and DOM
- Institution: Jerusalem College of Technology (JCT)

---

🍭 CandyLand – Play. Collect Points. Become a Champion!
# Full-Stack2
Interactive candy-themed gaming website using HTML, CSS and JavaScript.
