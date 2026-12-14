const AUTH_API = "http://127.0.0.1:8080/api/auth";

async function checkLogin() {
    try {
        const response = await fetch(`${AUTH_API}/me`, {
            method: "GET",
            credentials: "include"
        });

        if (!response.ok) {
            window.location.replace("login.html");
            return;
        }

    } catch (error) {
        alert("Cannot connect to the backend. Please start SmartResale servers.");
        window.location.replace("login.html");
    }
}

async function logoutUser() {
    try {
        await fetch(`${AUTH_API}/logout`, {
            method: "POST",
            credentials: "include"
        });
    } catch (error) {
        console.error("Logout request failed:", error);
    } finally {
        window.location.replace("login.html");
    }
}

checkLogin();