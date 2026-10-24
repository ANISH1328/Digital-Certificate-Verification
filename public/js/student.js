const user = JSON.parse(sessionStorage.getItem("user") || "null");

// Only logged-in students may stay on this page
if (!user || user.role !== "student") {
  window.location.href = "/login.html";
} else {
  document.getElementById("who").textContent = user.name;
  loadCertificates();
  setInterval(loadCertificates, 5000); // refresh every 5 seconds
}

// Makes text safe to show inside HTML
function esc(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

async function loadCertificates() {
  const message = document.getElementById("message");
  try {
    const certs = await apiFetch("/student/certificates");

        document.getElementById("empty").hidden = certs.length > 0;
    document.getElementById("certTable").hidden = certs.length === 0;
    if (certs.length === 0) return;
    document.getElementById("certBody").innerHTML = certs
      .map(
        (c) => `
        <tr>
          <td>${esc(c.certId)}</td>
            <td>${esc(c.title)}</td>
          <td>${esc(c.course)}</td>
          <td>${esc(c.grade)}</td>
          <td>${esc(c.issueDate)}</td>
          <td><span class="tag ${esc(c.status)}">${esc(c.status)}</span></td>
          <td><button class="link" onclick="downloadPdf('${esc(c.certId)}')">Download PDF</button></td>
        </tr>`
      )
      .join("");
  } catch (err) {
    message.textContent = err.message;
    message.className = "message error";
  }
}

// The PDF route needs the token, so we fetch it ourselves and save the file
async function downloadPdf(certId) {
  const res = await fetch(`/api/student/certificates/${certId}/pdf`, {
    headers: { Authorization: "Bearer " + sessionStorage.getItem("token") },
  });
  if (!res.ok) {
    alert("Could not download the PDF.");
    return;
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = certId + ".pdf";
  link.click();
  URL.revokeObjectURL(url);
}