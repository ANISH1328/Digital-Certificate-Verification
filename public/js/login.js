const form = document.getElementById("loginForm");
const message = document.getElementById("message");

form.addEventListener("submit", async (e) => {
  e.preventDefault(); // stops the page from reloading
  message.textContent = "";
  message.className = "message";

  try {
    const data = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        loginId: document.getElementById("loginId").value,
        password: document.getElementById("password").value,
      }),
    });

    // Keep the token in the browser so later pages can use it
    sessionStorage.setItem("token", data.token);
    sessionStorage.setItem("user", JSON.stringify(data.user));

    message.textContent = "Login successful. Redirecting...";
      let target = "/" + data.user.role + ".html";
    if (data.user.role === "employer" && sessionStorage.getItem("pendingVerify")) {
      target = "/employer.html"; // employer.js will pick up the saved ID
    }
    setTimeout(() => (window.location.href = target), 800);
  } catch (err) {
    message.textContent = err.message;
    message.className = "message error";
  }
});