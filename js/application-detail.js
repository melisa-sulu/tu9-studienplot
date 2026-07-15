"use strict";

let currentApplication = null;
let currentUniversity = null;
let currentProgram = null;
let currentAnalysis = null;
let currentDocumentReport = null;

document.addEventListener("DOMContentLoaded", initApplicationDetail);

function initApplicationDetail() {
  const applicationId = new URLSearchParams(location.search).get("id");
  const applications = getApplications();

  currentApplication = applications.find((item) => item.id === applicationId);

  if (!currentApplication) {
    renderApplicationNotFound();
    return;
  }

  currentUniversity = getUniversityById(currentApplication.universityId);
  currentProgram = getProgramById(
    currentApplication.universityId,
    currentApplication.programId
  );

  if (!currentUniversity || !currentProgram) {
    renderApplicationNotFound();
    return;
  }

  currentAnalysis = calculateDetailAnalysis();
  currentDocumentReport = calculateApplicationDocuments();

  renderApplicationHero();
  renderApplicationSummary();
  renderRequirements();
  renderApplicationDocuments();
  renderTasks();
  renderApplicationControls();
  renderStatusTimeline();
  renderNotes();
  bindApplicationDetailEvents();

  document.title = `${currentUniversity.shortName} · ${currentProgram.plainName || currentProgram.name} | StudienPilot`;
}

function escapeApplicationHtml(value) {
  return String(value ?? "")
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

function renderApplicationNotFound() {
  const content = document.querySelector(".application-detail-content");
  if (!content) return;

  content.innerHTML = `
    <div class="application-empty-state">
      Bewerbung nicht gefunden.
      <br><br>
      <a href="dashboard.html#applicationsSection">Zurück zu meinen Bewerbungen</a>
    </div>
  `;
}

function getProfile() {
  return typeof getUserProfile === "function" ? (getUserProfile() || {}) : {};
}

function calculateDetailAnalysis() {
  const profile = getProfile();

  if (window.StudienPilotReadiness?.analyzeApplication) {
    return window.StudienPilotReadiness.analyzeApplication(
      profile,
      currentApplication,
      currentUniversity,
      currentProgram
    );
  }

  if (typeof analyzeApplication === "function") {
    const base = analyzeApplication(
      profile,
      currentUniversity,
      currentProgram,
      currentApplication
    );

    const checks = base.requirementChecks || base.checks || [];
    const fulfilled = checks.filter((check) =>
      ["fulfilled","not-required"].includes(check.status)
    ).length;

    return {
      readiness: checks.length ? Math.round(fulfilled / checks.length * 100) : 0,
      requirementChecks: checks,
      deadline: base.deadline || {},
      route: base.route || {},
      actions: [],
      risks: []
    };
  }

  return {
    readiness: 0,
    requirementChecks: [],
    deadline: {},
    route: {},
    actions: [],
    risks: []
  };
}

function calculateApplicationDocuments() {
  const advisor = window.StudienPilotDocumentAdvisor;
  if (!advisor?.getReport) {
    return { documents: [], progress: 0 };
  }

  const report = advisor.getReport();
  const match = report.applications.find((item) =>
    item.application.id === currentApplication.id
  );

  return match || { documents: [], progress: 0 };
}

function renderApplicationHero() {
  document.getElementById("applicationHero").innerHTML = `
    <img
      src="${escapeApplicationHtml(currentUniversity.image)}"
      alt="${escapeApplicationHtml(currentUniversity.name)}"
    >

    <div class="application-hero-copy">
      <div class="application-hero-topline">
        <span class="application-hero-city">${escapeApplicationHtml(currentUniversity.city)}</span>
        <span class="application-hero-status">${escapeApplicationHtml(currentApplication.status || "In Vorbereitung")}</span>
      </div>

      <h1>${escapeApplicationHtml(currentUniversity.name)}</h1>
      <h2>${escapeApplicationHtml(currentProgram.name)}</h2>
      <p>
        ${escapeApplicationHtml(currentApplication.targetSemester || "Zielsemester prüfen")}
        · ${escapeApplicationHtml(currentProgram.applicationType || "Bewerbungsportal prüfen")}
      </p>
    </div>
  `;
}

function healthCopy(score) {
  if (score >= 85) return ["Sehr gut vorbereitet","Die Bewerbung ist nahezu vollständig vorbereitet."];
  if (score >= 65) return ["Gute Ausgangslage","Einige Voraussetzungen oder Dokumente sind noch offen."];
  if (score >= 40) return ["Weitere Schritte nötig","Mehrere wichtige Punkte sollten noch bearbeitet werden."];
  return ["Noch nicht bereit","Beginne mit den wichtigsten Voraussetzungen und Unterlagen."];
}

function renderApplicationSummary() {
  const score = Number(currentAnalysis.readiness || 0);
  const [label,message] = healthCopy(score);

  document.getElementById("applicationHealthValue").textContent = `${score}%`;
  document.getElementById("applicationHealthCircle").style.setProperty("--progress",score);
  document.getElementById("applicationHealthLabel").textContent = label;
  document.getElementById("applicationHealthMessage").textContent = message;

  const documentProgress = Number(currentDocumentReport.progress || 0);
  document.getElementById("applicationDocumentProgress").textContent = `${documentProgress}%`;
  document.getElementById("applicationDocumentText").textContent =
    `${currentDocumentReport.documents?.length || 0} relevante Dokumente`;

  const deadline = currentAnalysis.deadline?.end || currentProgram.deadline || null;
  const days = calculateDays(deadline);

  document.getElementById("applicationDeadlineDays").textContent =
    Number.isFinite(days) ? (days >= 0 ? days : "!") : "–";

  document.getElementById("applicationDeadlineText").textContent =
    !deadline ? "Noch offiziell prüfen"
      : days < 0 ? "Frist abgelaufen"
      : `${formatDetailDate(deadline)} · Tage verbleibend`;

  const openItems =
    (currentAnalysis.actions?.length || 0) +
    (currentAnalysis.requirementChecks || []).filter((check) =>
      !["fulfilled","not-required"].includes(check.status)
    ).length;

  document.getElementById("applicationOpenItems").textContent = openItems;
}

function renderRequirements() {
  const checks = currentAnalysis.requirementChecks || currentAnalysis.checks || [];
  document.getElementById("requirementCount").textContent = checks.length;

  const list = document.getElementById("applicationRequirementList");

  if (!checks.length) {
    list.innerHTML = '<div class="application-empty-state">Noch keine Voraussetzungen hinterlegt.</div>';
    return;
  }

  list.innerHTML = checks.map((check) => `
    <article class="application-requirement-item">
      <span class="application-requirement-icon ${escapeApplicationHtml(check.status)}">
        ${["fulfilled","not-required"].includes(check.status) ? "✓" : "!"}
      </span>

      <div class="application-requirement-copy">
        <strong>${escapeApplicationHtml(check.label)}</strong>
        <p>${escapeApplicationHtml(check.message || "Offiziell prüfen.")}</p>
      </div>

      <span class="application-requirement-state">
        ${escapeApplicationHtml(check.status)}
      </span>
    </article>
  `).join("");
}

function renderApplicationDocuments() {
  const list = document.getElementById("applicationDocumentList");
  const documents = currentDocumentReport.documents || [];

  if (!documents.length) {
    list.innerHTML = '<div class="application-empty-state">Noch keine Dokumente erkannt.</div>';
    return;
  }

  list.innerHTML = documents.map((document) => `
    <article class="application-document-detail-item">
      <strong>${escapeApplicationHtml(document.label)}</strong>
      <span>${escapeApplicationHtml(document.status || "missing")}</span>
    </article>
  `).join("");
}

function buildFallbackTasks() {
  const tasks = [];

  (currentAnalysis.requirementChecks || []).forEach((check) => {
    if (["fulfilled","not-required"].includes(check.status)) return;
    tasks.push({
      title: check.label,
      description: check.message || "Anforderung offiziell prüfen."
    });
  });

  (currentDocumentReport.documents || []).forEach((document) => {
    if (["verified","uploaded"].includes(document.status)) return;
    tasks.push({
      title: `${document.label} bearbeiten`,
      description: `Aktueller Status: ${document.status || "missing"}`
    });
  });

  return tasks.slice(0,8);
}

function renderTasks() {
  const tasks = currentAnalysis.actions?.length
    ? currentAnalysis.actions
    : buildFallbackTasks();

  const list = document.getElementById("applicationTaskList");

  if (!tasks.length) {
    list.innerHTML = '<div class="application-empty-state">Keine offenen Handlungspunkte erkannt.</div>';
    return;
  }

  list.innerHTML = tasks.slice(0,8).map((task,index) => `
    <article class="application-task-item">
      <span class="application-task-number">${index + 1}</span>
      <div>
        <strong>${escapeApplicationHtml(task.title)}</strong>
        <p>${escapeApplicationHtml(task.description || "")}</p>
      </div>
    </article>
  `).join("");
}

function renderApplicationControls() {
  document.getElementById("applicationStatusSelect").value =
    currentApplication.status || "In Vorbereitung";

  const semesterSelect = document.getElementById("applicationSemesterSelect");
  const semester = currentApplication.targetSemester || "Wintersemester 2026/27";

  if (![...semesterSelect.options].some((option) => option.value === semester)) {
    const option = new Option(semester,semester);
    semesterSelect.add(option);
  }

  semesterSelect.value = semester;
}


function renderStatusTimeline() {
  const stages = [
    ["In Vorbereitung", "Profil & Auswahl"],
    ["Bereit zur Einreichung", "Unterlagen vollständig"],
    ["Eingereicht", "Portal abgesendet"],
    ["Nachreichung", "Offene Nachweise"],
    ["Zulassung erhalten", "Zulassung"],
    ["Immatrikulation", "Einschreibung"]
  ];
  const status = currentApplication.status || "In Vorbereitung";
  let currentIndex = stages.findIndex(([value]) => value === status);
  if (status === "Abgelehnt") currentIndex = 2;
  if (currentIndex < 0) currentIndex = 0;
  const container = document.getElementById("applicationStatusTimeline");
  if (!container) return;
  container.innerHTML = stages.map(([value,label], index) => `
    <article class="application-timeline-step ${index < currentIndex ? "completed" : ""} ${index === currentIndex ? "active" : ""}">
      <i>${index < currentIndex ? "✓" : index + 1}</i>
      <strong>${escapeApplicationHtml(value)}</strong>
      <small>${escapeApplicationHtml(label)}</small>
    </article>`).join("");
}

function renderNotes() {
  const notes = Array.isArray(currentApplication.notes)
    ? currentApplication.notes.join("\n")
    : String(currentApplication.notes || "");

  document.getElementById("applicationNotes").value = notes;
}

function bindApplicationDetailEvents() {
  document.getElementById("saveApplicationChanges").addEventListener("click", saveApplicationChanges);
  document.getElementById("saveApplicationNotes").addEventListener("click", saveApplicationNotes);
  document.getElementById("deleteApplication").addEventListener("click", deleteCurrentApplication);

  const search = document.getElementById("applicationDetailSearch");
  if (search) {
    search.addEventListener("input", (event) => {
      const query = event.target.value.trim().toLocaleLowerCase("de-DE");
      document.querySelectorAll(
        ".application-requirement-item, .application-document-detail-item, .application-task-item"
      ).forEach((item) => {
        item.hidden = query && !item.textContent.toLocaleLowerCase("de-DE").includes(query);
      });
    });
  }
}

function updateStoredApplication(changes) {
  const applications = getApplications();
  const index = applications.findIndex((item) => item.id === currentApplication.id);
  if (index === -1) return false;

  applications[index] = { ...applications[index], ...changes, updatedAt: new Date().toISOString() };
  saveApplications(applications);
  currentApplication = applications[index];
  return true;
}

function saveApplicationChanges() {
  const status = document.getElementById("applicationStatusSelect").value;
  const targetSemester = document.getElementById("applicationSemesterSelect").value;

  updateStoredApplication({
    status,
    targetSemester,
    submitted: status === "Eingereicht"
  });

  renderApplicationHero();
  renderStatusTimeline();
  window.alert("Änderungen gespeichert.");
}

function saveApplicationNotes() {
  const text = document.getElementById("applicationNotes").value.trim();
  const notes = text ? text.split("\n").filter(Boolean) : [];

  updateStoredApplication({ notes });

  const status = document.getElementById("notesSaveStatus");
  status.textContent = "Gespeichert";
  setTimeout(() => {
    status.textContent = "Lokal im Browser gespeichert";
  }, 1600);
}

function deleteCurrentApplication() {
  const confirmed = window.confirm(
    "Möchtest du diese Bewerbung wirklich löschen?"
  );

  if (!confirmed) return;

  const applications = getApplications().filter(
    (item) => item.id !== currentApplication.id
  );

  saveApplications(applications);
  location.href = "dashboard.html#applicationsSection";
}

function calculateDays(dateString) {
  if (!dateString) return Number.POSITIVE_INFINITY;
  const deadline = new Date(`${dateString}T23:59:59`);
  if (Number.isNaN(deadline.getTime())) return Number.POSITIVE_INFINITY;
  return Math.ceil((deadline.getTime() - Date.now()) / 86400000);
}

function formatDetailDate(dateString) {
  if (!dateString) return "Noch zu prüfen";
  const date = new Date(`${dateString}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "Noch zu prüfen";

  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(date);
}
