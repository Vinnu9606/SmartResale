const API_URL = "http://127.0.0.1:8080/api/auth";

const registerForm = document.getElementById("registerForm");
const registerError = document.getElementById("registerError");
const registerMessage = document.getElementById("registerMessage");
const registerBtn = document.getElementById("registerBtn");

function showError(message) {
    registerError.textContent = message;
    registerError.style.display = "block";
    registerMessage.textContent = "";
}

function showMessage(message) {
    registerMessage.textContent = message;
    registerMessage.style.display = "block";
    registerError.textContent = "";
}

registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    registerError.style.display = "none";
    registerMessage.style.display = "none";

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword =
        document.getElementById("confirmPassword").value;

    const terms = document.getElementById("terms").checked;

    if (!fullName || !email || !phone || !password) {
        showError("Please fill in all required fields.");
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        showError("Enter a valid 10-digit phone number.");
        return;
    }

    if (password.length < 8 || password.length > 72) {
        showError("Password must contain 8 to 72 characters.");
        return;
    }

    if (password !== confirmPassword) {
        showError("Passwords do not match.");
        return;
    }

    if (!terms) {
        showError("Please accept the terms and conditions.");
        return;
    }

    registerBtn.disabled = true;
    registerBtn.textContent = "Creating Account...";

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fullName,
                email,
                phone,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Registration failed.");
        }

        showMessage("Account created successfully! Redirecting...");

        setTimeout(() => {
            window.location.href = "index.html";
        }, 900);

    } catch (error) {
        showError(error.message || "Unable to connect to backend.");
    } finally {
        registerBtn.disabled = false;
        registerBtn.textContent = "Create Account";
    }
});