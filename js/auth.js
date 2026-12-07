
// =============================
// CandyLand - Authentication
// =============================

const MAX_ATTEMPTS = 3;
const BLOCK_DURATION = 5 * 60 * 1000;

// Hash a password using the browser's Web Crypto API

async function hashPassword(password, salt) {

    const encoder = new TextEncoder();

    const data = encoder.encode(salt + password);

    const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        data
    );

    const hashArray = Array.from(
        new Uint8Array(hashBuffer)
    );

    return hashArray
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

// Display a form message

function showMessage(elementId, message, type) {

    const element = document.getElementById(elementId);

    if (!element) {
        return;
    }

    element.textContent = message;
    element.className = "form-message " + type;
}

// Validate registration details

function validateRegistration(data) {

    const nameRegex = /^[\p{L} '-]{2,40}$/u;

    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d).{8,}$/;

    if (!nameRegex.test(data.firstName)) {
        return "Please enter a valid first name.";
    }

    if (!nameRegex.test(data.lastName)) {
        return "Please enter a valid last name.";
    }

    if (!usernameRegex.test(data.username)) {
        return "Username must contain 3-20 letters, numbers or underscores.";
    }

    if (!emailRegex.test(data.email)) {
        return "Please enter a valid email address.";
    }

    const birthDate = new Date(data.birthDate);

    if (
        !data.birthDate ||
        Number.isNaN(birthDate.getTime()) ||
        birthDate > new Date() ||
        birthDate.getFullYear() < 1900
    ) {
        return "Please enter a valid date of birth.";
    }

    if (!passwordRegex.test(data.password)) {
        return "Password must contain at least 8 characters, a letter and a number.";
    }

    if (data.password !== data.confirmPassword) {
        return "Passwords do not match.";
    }

    if (!data.acceptTerms) {
        return "You must accept the game rules.";
    }

    if (Storage.getUser(data.username)) {
        return "This username is already taken.";
    }

    if (Storage.emailExists(data.email)) {
        return "This email address is already registered.";
    }

    return null;
}

// Registration form handler

async function handleRegistration(event) {

    event.preventDefault();

    const form = event.currentTarget;
    const submitButton = form.querySelector(
        'button[type="submit"]'
    );

    const data = {

        firstName: document
            .getElementById("firstName").value.trim(),

        lastName: document
            .getElementById("lastName").value.trim(),

        username: document
            .getElementById("registerUsername").value.trim(),

        email: document
            .getElementById("email").value.trim().toLowerCase(),

        birthDate: document
            .getElementById("birthDate").value,

        password: document
            .getElementById("registerPassword").value,

        confirmPassword: document
            .getElementById("confirmPassword").value,

        acceptTerms: document
            .getElementById("acceptTerms").checked
    };

    const error = validateRegistration(data);

    if (error) {
        showMessage("registerMessage", error, "error");
        return;
    }

    submitButton.disabled = true;

    try {

        const salt = crypto.randomUUID();

        const passwordHash = await hashPassword(
            data.password,
            salt
        );

        const newUser = {

            firstName: data.firstName,
            lastName: data.lastName,
            username: data.username,
            email: data.email,
            birthDate: data.birthDate,

            salt: salt,
            passwordHash: passwordHash,

            registeredAt: new Date().toISOString(),

            lastLogin: null,
            loginCount: 0,
            loginHistory: [],

            failedAttempts: 0,
            blockedUntil: null,

            history: []
        };

        const success = Storage.addUser(newUser);

        if (!success) {

            showMessage(
                "registerMessage",
                "Username or email already exists.",
                "error"
            );

            submitButton.disabled = false;

            return;
        }

        showMessage(
            "registerMessage",
            "Account created successfully! Redirecting to login...",
            "success"
        );

        form.reset();

        setTimeout(() => {
            window.location.href = "index.html";
        }, 1500);

    } catch (error) {

        console.error(error);

        showMessage(
            "registerMessage",
            "Registration failed. Please try again.",
            "error"
        );

        submitButton.disabled = false;
    }
}

// Login form handler

async function handleLogin(event) {

    event.preventDefault();

    const form = event.currentTarget;

    const submitButton = form.querySelector(
        'button[type="submit"]'
    );

    const username = document
        .getElementById("loginUsername").value.trim();

    const password = document
        .getElementById("loginPassword").value;

    const rememberMe = document
        .getElementById("rememberMe").checked;

    const user = Storage.getUser(username);

    // Check whether the user exists

    if (!user) {

        showMessage(
            "loginMessage",
            "Account not found. Please check your username or sign up.",
            "error"
        );

        return;
    }

    // Check whether the user is temporarily blocked

    if (
        user.blockedUntil &&
        Date.now() < user.blockedUntil
    ) {

        const remainingMinutes = Math.ceil(
            (user.blockedUntil - Date.now()) / 60000
        );

        showMessage(
            "loginMessage",
            "Account temporarily blocked. Try again in " +
            remainingMinutes + " minute(s).",
            "error"
        );

        return;
    }

    // Reset expired blocks

    if (user.blockedUntil) {

        user.blockedUntil = null;
        user.failedAttempts = 0;

        Storage.updateUser(user);
    }

    submitButton.disabled = true;

    try {

        const passwordHash = await hashPassword(
            password,
            user.salt
        );

        // Incorrect password

        if (passwordHash !== user.passwordHash) {

            user.failedAttempts++;

            if (user.failedAttempts >= MAX_ATTEMPTS) {

                user.blockedUntil =
                    Date.now() + BLOCK_DURATION;

                showMessage(
                    "loginMessage",
                    "Too many failed attempts. Account blocked for 5 minutes.",
                    "error"
                );

            } else {

                const remaining =
                    MAX_ATTEMPTS - user.failedAttempts;

                showMessage(
                    "loginMessage",
                    "Incorrect password. " +
                    remaining + " attempt(s) remaining.",
                    "error"
                );
            }

            Storage.updateUser(user);

            submitButton.disabled = false;

            return;
        }

        // Successful login

        user.failedAttempts = 0;
        user.blockedUntil = null;

        user.lastLogin = new Date().toISOString();

        user.loginCount++;

        user.loginHistory.push(user.lastLogin);

        Storage.updateUser(user);

        Storage.createSession(
            user.username,
            rememberMe
        );

        showMessage(
            "loginMessage",
            "Welcome back, " + user.firstName + "!",
            "success"
        );

        setTimeout(() => {
            window.location.href = "games.html";
        }, 800);

    } catch (error) {

        console.error(error);

        showMessage(
            "loginMessage",
            "Login failed. Please try again.",
            "error"
        );

        submitButton.disabled = false;
    }
}

// Logout

function logout() {

    Storage.clearSession();

    window.location.replace("index.html");
}

// Protect internal pages

function requireLogin() {

    const user = Storage.getCurrentUser();

    if (!user) {

        window.location.replace("index.html");

        return null;
    }

    return user;
}

// Update the username in the navigation bar

function updateHeaderUser(user) {

    const headerUsername = document
        .getElementById("headerUsername");

    if (headerUsername) {

        headerUsername.textContent = user.username;
    }
}

// Initialize authentication

document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");

    const registerForm = document.getElementById("registerForm");

    const logoutBtn = document.getElementById("logoutBtn");

    // Login and registration pages

    if (loginForm || registerForm) {

        const currentUser = Storage.getCurrentUser();

        if (currentUser) {

            window.location.replace("games.html");

            return;
        }

        if (loginForm) {

            loginForm.addEventListener(
                "submit",
                handleLogin
            );
        }

        if (registerForm) {

            registerForm.addEventListener(
                "submit",
                handleRegistration
            );

            document.getElementById("birthDate").max =
                new Date().toLocaleDateString("en-CA");

            document.getElementById("birthDate").min = "1900-01-01";
        }

        return;
    }

    // Protected pages

    const user = requireLogin();

    if (!user) {
        return;
    }

    updateHeaderUser(user);

    if (logoutBtn) {

        logoutBtn.addEventListener("click", logout);
    }

    // Check session expiration

    setInterval(() => {

        if (!Storage.getCurrentUser()) {

            window.location.replace("index.html");
        }

    }, 1000);

    // Recheck session when returning to the page

    window.addEventListener("pageshow", () => {

        if (!Storage.getCurrentUser()) {

            window.location.replace("index.html");
        }
    });

    // Detect logout in another browser tab

    window.addEventListener("storage", event => {

        if (
            event.key === Storage.SESSION_KEY ||
            event.key === null
        ) {

            if (!Storage.getCurrentUser()) {

                window.location.replace("index.html");
            }
        }
    });
});
