const API_URL = "http://127.0.0.1:8080/api/auth";

const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const loginMessage = document.getElementById("loginMessage");
const loginBtn = document.getElementById("loginBtn");

function showError(message) {
    loginError.textContent = message;
    loginError.style.display = "block";
    loginMessage.textContent = "";
}

function showMessage(message) {
    loginMessage.textContent = message;
    loginMessage.style.display = "block";
    loginError.textContent = "";
}

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    loginError.style.display = "none";
    loginMessage.style.display = "none";

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        showError("Please enter your email and password.");
        return;
    }

    loginBtn.disabled = true;
    loginBtn.textContent = "Logging in...";

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed.");
        }

        showMessage("Login successful! Redirecting...");

        setTimeout(() => {
            window.location.href = "index.html";
        }, 700);

    } catch (error) {
        showError(error.message || "Unable to connect to backend.");
    } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = "Login";
    }
});

const togglePassword = document.getElementById("togglePassword");

if (togglePassword) {
    togglePassword.addEventListener("click", function () {
        const passwordInput = document.getElementById("password");

        passwordInput.type =
            passwordInput.type === "password" ? "text" : "password";
    });
}