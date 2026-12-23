const signupform = document.querySelector(".container-form");
const message = document.getElementById("message");

const API_BASE = "https://portfolio-backend-1-y168.onrender.com/api";

signupform.addEventListener("submit", async function(event){
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if(!name || !email || !password){
        message.textContent = "please fill in all fields";
        return;
    }
    if(!email.includes("@") || !email.includes(".")){
        message.textContent = "Please enter a valid email";
        return;
    }
    if (password.length < 6){
        message.textContent = "password is too short";
        return;
    }

    message.textContent = "Creating account...";

    try {
        const res = await fetch(`${API_BASE}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email: email.toLowerCase(), password })
        });

        const data = await res.json();

        if(!res.ok){
            message.textContent = data.message || "Registration failed";
            return;
        }

        message.textContent = "registration successfully";
        signupform.reset();
    } catch (err) {
        message.textContent = "Could not connect to backend. Is backend running on port 3000?";
    }
});
