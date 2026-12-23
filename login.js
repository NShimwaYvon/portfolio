const loginForm = document.getElementById("loginform");
const message = document.getElementById("message");
const emailError = document.getElementById("emailerror");
const passwordError = document.getElementById("passworderror");

const API_BASE = "https://portfolio-backend-1-y168.onrender.com/api";

function showMessage(text) {
    if (message) {
        message.textContent = text;
    }
    if (emailError) {
        emailError.textContent = text;
    }
}

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;

        if (emailError) emailError.textContent = "";
        if (passwordError) passwordError.textContent = "";

        if (!email || !password) {
            showMessage("Please fill in all fields");
            return;
        }

        showMessage("Logging in...");

        try {
            const res = await fetch(`${API_BASE}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const response = await res.json();

            if (!res.ok) {
                showMessage(response.message || "Login failed");
                return;
            }

            const token = response.token || (response.data && response.data.token);
            const user = response.user || (response.data && response.data.user);

            if (!token || !user) {
                showMessage("Login worked but no token returned from backend");
                return;
            }

            localStorage.setItem("token", token);
            localStorage.setItem("loggedInUser", JSON.stringify(user));
            sessionStorage.setItem("loggedInUser", JSON.stringify(user));

            showMessage("Login successful");
            window.location.href = "dashboard.html";

        } catch (err) {
            showMessage("Could not connect to backend. Is backend running on port 3000?");
        }
    });
}
