const user = JSON.parse(sessionStorage.getItem("user") || "null");
const params = new URLSearchParams(window.location.search);

const LABELS = { valid: "Valid", revoked: "Revoked", tampered: "Altered", not_found: "Not found" };
const MESSAGES = {
  valid: "This certificate was issued by the college and its data is unchanged.",
  revoked: "The college has cancelled this certificate. Do not accept it.",
  tampered: "The stored data does not match its fingerprint. The record may have been edited. Contact the college.",
  not_found: "No certificate with this ID exists in the college records.",
};

// Makes text safe to show inside HTML
function esc(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

if (!user || user.role !== "employer") {
  // Came from a QR code without being logged in: remember the ID, log in first
  if (params.get("id")) sessionStorage.setItem("pendingVerify", params.get("id"));
  window.location.href = "/login.html";
} else {
  document.getElementById("who").textContent = user.name;

  // If we arrived from a QR code (or just logged in after one), verify straight away
  const id = params.get("id") || sessionStorage.getItem("pendingVerify");
  sessionStorage.removeItem("pendingVerify");
  if (id) {
    document.getElementById("certId").value = id;
    verify(id);
  }
}

document.getElementById("verifyForm").addEventListener("submit", (e) => {
  e.preventDefault();
  verify(document.getElementById("certId").value);
});

async function verify(certId) {
  const message = document.getElementById("message");
  const box = document.getElementById("result");
  message.textContent = "";
  box.hidden = true;

  try {
    const data = await apiFetch("/employer/verify/" + encodeURIComponent(certId.trim()));
    const c = data.certificate;

    box.className = "result " + data.result;
    box.innerHTML =
      `<h2>${LABELS[data.result]}</h2><p>${MESSAGES[data.result]}</p>` +
      (c
        ? `<dl>
                     <dt>Certificate</dt><dd>${esc(c.title)}</dd>
             <dt>Student</dt><dd>${esc(c.studentName)}</dd>
             <dt>Course</dt><dd>${esc(c.course)}</dd>
             <dt>Grade</dt><dd>${esc(c.grade)}</dd>
             <dt>Issued on</dt><dd>${esc(c.issueDate)}</dd>
           </dl>`
        : "");
    box.hidden = false;
  } catch (err) {
    message.textContent = err.message;
    message.className = "message error";
  }
}