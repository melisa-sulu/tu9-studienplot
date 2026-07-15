"use strict";

let currentDocumentFilter = "all";
let currentSearchTerm = "";
let selectedApplicationIndex = 0;

document.addEventListener("DOMContentLoaded", () => {
  bindDocumentPageEvents();
  renderDocumentPage();
});

function escapeDocumentHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function bindDocumentPageEvents() {
  document.querySelectorAll(".document-filter").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".document-filter").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      currentDocumentFilter = button.dataset.filter;
      renderDocumentPage();
    });
  });

  const documentSearchInput =
    document.getElementById("documentSearchInput");

  const documentGlobalSearch =
    document.getElementById("documentGlobalSearch");

  [documentSearchInput, documentGlobalSearch]
    .filter(Boolean)
    .forEach((input) => {
      input.addEventListener("input", (event) => {
        currentSearchTerm = event.target.value
          .trim()
          .toLocaleLowerCase("de-DE");

        [documentSearchInput, documentGlobalSearch]
          .filter(Boolean)
          .forEach((otherInput) => {
            if (otherInput !== event.target) {
              otherInput.value = event.target.value;
            }
          });

        renderDocumentPage();
      });
    });

  const applicationSelector = document.getElementById("applicationDocumentSelector");
  if (applicationSelector) {
    applicationSelector.addEventListener("change", (event) => {
      selectedApplicationIndex = Number(event.target.value) || 0;
      renderDocumentPage();
    });
  }

  document.getElementById("resetDocumentStatuses").addEventListener("click", () => {
    if (!confirm("Tüm belge durumlarını sıfırlamak istediğine emin misin?")) return;
    window.StudienPilotDocumentAdvisor.resetStatuses();
    renderDocumentPage();
  });

  document.getElementById("documentList").addEventListener("change", (event) => {
    const select = event.target.closest("[data-document-status]");
    if (!select) return;
    window.StudienPilotDocumentAdvisor.saveStatus(select.dataset.documentStatus, select.value);
    renderDocumentPage();
  });

  document.getElementById("documentList").addEventListener("click", (event) => {
    const button = event.target.closest("[data-document-info]");
    if (!button) return;
    openDocumentDialog(button.dataset.documentInfo);
  });
}

function documentProgressCopy(progress) {
  if (progress >= 90) return ["Fast vollständig", "Deine Unterlagen sind nahezu vollständig vorbereitet."];
  if (progress >= 65) return ["Gute Vorbereitung", "Mehrere Dokumente sind bereits vorhanden. Offene Punkte noch abschließen."];
  if (progress >= 35) return ["In Bearbeitung", "Ein Teil der Unterlagen ist vorbereitet, aber wichtige Dokumente fehlen noch."];
  return ["Vorbereitung starten", "Beginne mit zeitkritischen Dokumenten wie VPD, Sprachnachweis und Hochschulunterlagen."];
}

function renderDocumentPage() {
  const advisor = window.StudienPilotDocumentAdvisor;
  if (!advisor) return;

  const report = advisor.getReport();
  const [title, message] = documentProgressCopy(report.progress);

  document.getElementById("documentProgressValue").textContent = `${report.progress}%`;
  document.getElementById("documentProgressRing").style.setProperty("--progress", report.progress);
  document.getElementById("documentProgressTitle").textContent = title;
  document.getElementById("documentProgressMessage").textContent = message;
  document.getElementById("requiredDocumentCount").textContent = report.total;
  document.getElementById("missingDocumentCount").textContent = report.missing;
  document.getElementById("urgentDocumentCount").textContent = report.urgent;

  const sidebarProgress = document.getElementById("sidebarDocumentProgress");
  const sidebarProgressBar = document.getElementById("sidebarDocumentProgressBar");
  const sidebarSummary = document.getElementById("sidebarDocumentSummary");
  if (sidebarProgress) sidebarProgress.textContent = `${report.progress}%`;
  if (sidebarProgressBar) sidebarProgressBar.style.width = `${report.progress}%`;
  if (sidebarSummary) sidebarSummary.textContent = `${report.total - report.missing} von ${report.total} Dokumenten begonnen`;

  renderWarnings(report.warnings);
  renderDocuments(report.documents);
  renderApplicationDocuments(report.applications);
}

function renderWarnings(warnings) {
  const container = document.getElementById("documentWarnings");
  container.innerHTML = warnings.map((warning) => `
    <article class="document-warning ${escapeDocumentHtml(warning.level)}">
      <span class="document-warning-icon">!</span>
      <div>
        <strong>${escapeDocumentHtml(warning.title)}</strong>
        <p>${escapeDocumentHtml(warning.message)}</p>
      </div>
    </article>
  `).join("");
}

function filteredDocuments(documents) {
  return documents.filter((document) => {
    const filterMatches = currentDocumentFilter === "all" || document.group === currentDocumentFilter;
    const searchable = [
      document.label,
      document.description,
      ...document.requiredBy,
      ...document.reasons
    ].join(" ").toLocaleLowerCase("de-DE");
    return filterMatches && (!currentSearchTerm || searchable.includes(currentSearchTerm));
  });
}

function renderDocuments(documents) {
  const container = document.getElementById("documentList");
  const visible = filteredDocuments(documents);
  document.getElementById("documentListCount").textContent = `${visible.length} Dokumente`;

  if (!visible.length) {
    container.innerHTML = '<div class="empty-documents-state">Bu filtreye uygun belge bulunamadı.</div>';
    return;
  }

  const statusOptions = window.StudienPilotDocumentAdvisor.statuses;

  container.innerHTML = visible.map((document) => `
    <article class="document-item">
      <span class="document-item-icon">${escapeDocumentHtml(document.icon)}</span>

      <div class="document-item-copy">
        <strong>${escapeDocumentHtml(document.label)}</strong>
        <p>${escapeDocumentHtml(document.reasons[0] || document.description)}</p>
        <div class="document-tags">
          <span class="document-tag">${document.priority === "high" ? "Hohe Priorität" : "Standard"}</span>
          ${document.requiredBy.slice(0,3).map((item) => `<span class="document-tag">${escapeDocumentHtml(item)}</span>`).join("")}
        </div>
      </div>

      <button class="document-info-button" data-document-info="${escapeDocumentHtml(document.id)}" title="Informationen">i</button>

      <select class="document-status-select" data-document-status="${escapeDocumentHtml(document.id)}">
        ${Object.entries(statusOptions).map(([value, label]) => `
          <option value="${value}" ${document.status === value ? "selected" : ""}>${escapeDocumentHtml(label)}</option>
        `).join("")}
      </select>
    </article>
  `).join("");
}

function renderApplicationDocuments(applications) {
  const container = document.getElementById("applicationDocumentList");
  const selector = document.getElementById("applicationDocumentSelector");
  const summary = document.getElementById("selectedApplicationSummary");

  if (!applications.length) {
    if (selector) selector.innerHTML = '<option>Noch keine Bewerbung</option>';
    if (summary) summary.innerHTML = "";
    container.classList.remove("single");
    container.innerHTML = '<div class="empty-documents-state">Noch keine Bewerbung gespeichert. Füge zuerst eine Bewerbung im Dashboard hinzu.</div>';
    return;
  }

  if (selectedApplicationIndex >= applications.length) selectedApplicationIndex = 0;

  if (selector) {
    selector.innerHTML = applications.map((item, index) => `
      <option value="${index}" ${index === selectedApplicationIndex ? "selected" : ""}>
        ${escapeDocumentHtml(item.university.shortName)} · ${escapeDocumentHtml(item.program.plainName || item.program.name)}
      </option>
    `).join("");
  }

  const item = applications[selectedApplicationIndex];
  const missing = item.documents.filter((document) => document.status === "missing");
  const inProgress = item.documents.filter((document) => ["requested", "received"].includes(document.status));
  const done = item.documents.filter((document) => ["uploaded", "verified"].includes(document.status));

  if (summary) {
    summary.innerHTML = `
      <article class="selected-application-card">
        <div>
          <span class="panel-eyebrow">AUSGEWÄHLTE BEWERBUNG</span>
          <h3>${escapeDocumentHtml(item.university.shortName)} · ${escapeDocumentHtml(item.program.plainName || item.program.name)}</h3>
          <p>${escapeDocumentHtml(item.application.targetSemester || "Gewähltes Semester")} · Anforderungen aus Profil, Studiengang und Bewerbungsweg</p>
        </div>
        <div class="selected-application-metrics">
          <span><strong>${missing.length}</strong>Fehlend</span>
          <span><strong>${inProgress.length}</strong>In Arbeit</span>
          <span><strong>${item.progress}%</strong>Fortschritt</span>
        </div>
      </article>`;
  }

  container.classList.add("single");
  container.innerHTML = `
    <article class="application-document-card">
      <div class="application-document-header">
        <div>
          <strong>${missing.length ? "Diese Unterlagen fehlen noch" : "Alle erforderlichen Unterlagen wurden begonnen"}</strong>
          <p>${missing.length ? "Starte zuerst mit Dokumenten hoher Priorität und langer Bearbeitungszeit." : "Prüfe hochgeladene Unterlagen vor dem Absenden noch einmal."}</p>
        </div>
        <span class="application-document-score">${item.progress}%</span>
      </div>
      <div class="mini-document-track"><i style="width:${item.progress}%"></i></div>
      <div class="missing-document-list">
        ${(missing.length ? missing : item.documents).map((document) => `
          <div class="missing-document-row">
            <span class="doc-symbol">${escapeDocumentHtml(document.icon)}</span>
            <div>
              <strong>${escapeDocumentHtml(document.label)}</strong>
              <p>${escapeDocumentHtml(document.reasons[0] || document.description)} ${escapeDocumentHtml(document.processing ? `Typische Bearbeitungszeit: ${document.processing}` : "")}</p>
            </div>
            ${document.priority === "high" ? '<span class="priority">Hohe Priorität</span>' : `<span class="document-tag">${escapeDocumentHtml(window.StudienPilotDocumentAdvisor.statuses[document.status])}</span>`}
          </div>
        `).join("")}
      </div>
    </article>`;
}

function openDocumentDialog(documentId) {
  const document = window.StudienPilotDocumentAdvisor.library[documentId];
  if (!document) return;

  document.getElementById("dialogDocumentTitle").textContent = document.label;
  document.getElementById("dialogDocumentContent").innerHTML = `
    <div class="dialog-info-block">
      <strong>Was ist das?</strong>
      <p>${escapeDocumentHtml(document.description)}</p>
    </div>
    <div class="dialog-info-block">
      <strong>Warum kann es erforderlich sein?</strong>
      <p>${escapeDocumentHtml(document.why)}</p>
    </div>
    <div class="dialog-info-block">
      <strong>Wer stellt es aus?</strong>
      <p>${escapeDocumentHtml(document.issuer)}</p>
    </div>
    <div class="dialog-info-block">
      <strong>Typische Bearbeitungszeit</strong>
      <p>${escapeDocumentHtml(document.processing)}</p>
    </div>
    <div class="dialog-info-block">
      <strong>Kann es nachgereicht werden?</strong>
      <p>${escapeDocumentHtml(document.later)}</p>
    </div>
  `;

  document.getElementById("documentInfoDialog").showModal();
}
