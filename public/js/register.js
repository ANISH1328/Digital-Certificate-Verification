const form = document.getElementById("registerForm");
const message = document.getElementById("message");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  message.textContent = "";
  message.className = "message";

  try {
    const data = await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        companyName: document.getElementById("companyName").value,
        email: document.getElementById("email").value,
        website: document.getElementById("website").value,
        password: document.getElementById("password").value,
      }),
    });
    message.textContent = data.message;
    form.reset();
  } catch (err) {
    message.textContent = err.message;
    message.className = "message error";
  }
});