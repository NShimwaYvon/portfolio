const loginForm = document.querySelector(".container-form");
const message = document.getElementById("message");

const API_BASE = "https://portfolio-backend-zmka.onrender.com/api";

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;

        if (!email || !password) {
            message.textContent = "Please fill in all fields";
            return;
        }

        message.textContent = "Logging in...";

        try {
            const res = await fetch(`${API_BASE}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const response = await res.json();

            if (!res.ok) {
                message.textContent = response.message || "Login failed";
                return;
            }

            // Works whether backend returns { token, user } OR { data: { token, user } }
            const token = response.token || (response.data && response.data.token);
            const user = response.user || (response.data && response.data.user);

            if (!token || !user) {
                message.textContent = "Login worked but no token returned from backend";
                return;
            }

            localStorage.setItem("token", token);
            localStorage.setItem("loggedInUser", JSON.stringify(user));
            sessionStorage.setItem("loggedInUser", JSON.stringify(user));

            message.textContent = "Login successful";
            window.location.href = "dashboard.html";

        } catch (err) {
            message.textContent = "Could not connect to backend. Is backend running on port 3000?";
        }
    });
}
