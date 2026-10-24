const user = JSON.parse(sessionStorage.getItem("user") || "null");
const message = document.getElementById("message");
let currentBlobUrl = null;
let currentCertId = null;

// Only a logged-in admin may stay on this page
if (!user || user.role !== "admin") {
  window.location.href = "/login.html";
} else {
   document.getElementById("issueDate").value = today();
  loadPending();
  loadCertificates();
  // Refresh the lists every 5 seconds so changes show up without reloading
  setInterval(() => {
    loadPending();
    loadCertificates();
  }, 5000);
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

// Makes text safe to show inside HTML
function esc(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function show(text, isError) {
  message.textContent = text;
  message.className = "message" + (isError ? " error" : "");
}

// ---- Companies waiting for approval ----
async function loadPending() {
  try {
    const list = await apiFetch("/admin/employers/pending");
    document.getElementById("pendingSection").hidden = list.length === 0;
    document.getElementById("pendingBody").innerHTML = list
      .map(
        (e) => `
        <tr>
          <td>${esc(e.companyName)}</td>
          <td>${esc(e.loginId)}</td>
          <td>${esc(e.website || "-")}</td>
          <td><button class="link" onclick="approve('${esc(e._id)}')">Approve</button></td>
        </tr>`
      )
      .join("");
  } catch (err) {
    show(err.message, true);
  }
}

async function approve(id) {
  try {
    const data = await apiFetch(`/admin/employers/${id}/approve`, { method: "PATCH" });
    show(data.message);
    loadPending();
  } catch (err) {
    show(err.message, true);
  }
}

// ---- All certificates ----
async function loadCertificates() {
  try {
    const certs = await apiFetch("/admin/certificates");
    document.getElementById("certTable").hidden = certs.length === 0;
    document.getElementById("empty").hidden = certs.length > 0;
    document.getElementById("certBody").innerHTML = certs
      .map(
        (c) => `
        <tr>
          <td>${esc(c.certId)}</td>
          <td>${esc(c.studentName)}<br><small>${esc(c.enrollmentNo)}</small></td>
          <td>${esc(c.title)}<br><small>${esc(c.course)}</small></td>
          <td>${esc(c.issueDate)}</td>
          <td><span class="tag ${esc(c.status)}">${esc(c.status)}</span></td>
          <td>
            <button class="link" onclick="showPreview('${esc(c.certId)}')">View PDF</button>
            <button class="link" onclick="toggle('${esc(c.certId)}')">${c.status === "revoked" ? "Restore" : "Revoke"}</button>
          </td>
        </tr>`
      )
      .join("");
  } catch (err) {
    show(err.message, true);
  }
}

async function toggle(certId) {
  try {
    const data = await apiFetch(`/admin/certificates/${certId}/toggle`, { method: "PATCH" });
    show(data.message);
    loadCertificates();
  } catch (err) {
    show(err.message, true);
  }
}

// ---- Show the generated certificate on the page ----
async function showPreview(certId) {
  try {
    const res = await fetch(`/api/admin/certificates/${certId}/pdf`, {
      headers: { Authorization: "Bearer " + sessionStorage.getItem("token") },
    });
    if (!res.ok) throw new Error("Could not generate the certificate.");

    const blob = await res.blob();
    if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
    currentBlobUrl = URL.createObjectURL(blob);
    currentCertId = certId;

    document.getElementById("preview").src = currentBlobUrl;
    document.getElementById("previewTitle").textContent = "Generated certificate: " + certId;
    document.getElementById("previewSection").hidden = false;
    document.getElementById("previewSection").scrollIntoView({ behavior: "smooth" });
  } catch (err) {
    show(err.message, true);
  }
}

function downloadPreview() {
  const link = document.createElement("a");
  link.href = currentBlobUrl;
  link.download = currentCertId + ".pdf";
  link.click();
}

// ---- Issue a certificate ----
document.getElementById("issueForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const data = await apiFetch("/admin/certificates", {
      method: "POST",
      body: JSON.stringify({
        title: document.getElementById("title").value,
        enrollmentNo: document.getElementById("enrollmentNo").value,
        name: document.getElementById("name").value,
        department: document.getElementById("department").value,
        course: document.getElementById("course").value,
        grade: document.getElementById("grade").value,
        issueDate: document.getElementById("issueDate").value,
      }),
    });
    show(data.message);
    e.target.reset();
    document.getElementById("issueDate").value = today();
    loadCertificates();
    showPreview(data.certificate.certId); // generate and display the certificate right away
  } catch (err) {
    show(err.message, true);
  }
});