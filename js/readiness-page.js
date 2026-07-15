"use strict";

document.addEventListener("DOMContentLoaded", renderReadinessPage);

function escapeReadinessHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function setScore(prefix, score) {
  const value = document.getElementById(`${prefix}Score`);
  const bar = document.getElementById(`${prefix}Bar`);
  if (value) value.textContent = `${score}%`;
  if (bar) bar.style.width = `${score}%`;
}

function statusLabel(score) {
  if (score >= 85) return ["Sehr gut vorbereitet", "Deine Bewerbung ist weitgehend bereit. Prüfe nur noch die letzten offenen Punkte."];
  if (score >= 65) return ["Gute Ausgangslage", "Die wichtigsten Grundlagen sind vorhanden, einige Punkte sollten noch abgeschlossen werden."];
  if (score >= 40) return ["Weitere Schritte nötig", "Mehrere Voraussetzungen oder Dokumente sind noch offen."];
  return ["Noch nicht bewerbungsbereit", "Ergänze zuerst dein Profil und kläre die wichtigsten Voraussetzungen."];
}

function renderReadinessPage() {
  if (!window.StudienPilotReadiness) {
    document.body.innerHTML = "<p style='padding:30px'>Readiness Engine konnte nicht geladen werden.</p>";
    return;
  }

  const report = window.StudienPilotReadiness.getReport();
  const [label, message] = statusLabel(report.overall);

  document.getElementById("overallScore").textContent = `${report.overall}%`;
  document.getElementById("overallLabel").textContent = label;
  document.getElementById("overallMessage").textContent = message;
  document.getElementById("overallScoreRing").style.setProperty("--score", report.overall);

  setScore("profile", report.profileScore);
  setScore("requirements", report.requirementsScore);
  setScore("documents", report.documentsScore);
  setScore("deadlines", report.deadlinesScore);

  renderActions(report.actions);
  renderRisks(report.risks);
  renderApplications(report.applications);
}

function renderActions(actions) {
  const list = document.getElementById("actionList");
  document.getElementById("actionCount").textContent = `${actions.length} Punkte`;

  if (!actions.length) {
    list.innerHTML = '<div class="empty-state">Keine dringenden Handlungspunkte erkannt.</div>';
    return;
  }

  list.innerHTML = actions.slice(0, 12).map((action, index) => `
    <article class="action-item">
      <span class="action-index">${index + 1}</span>
      <div class="action-copy">
        <strong>${escapeReadinessHtml(action.title)}</strong>
        <p>${escapeReadinessHtml(action.description)}${action.university ? ` · ${escapeReadinessHtml(action.university)}` : ""}</p>
      </div>
      <span class="priority ${escapeReadinessHtml(action.priority)}">${action.priority}</span>
    </article>
  `).join("");
}

function renderRisks(risks) {
  const list = document.getElementById("riskList");

  if (!risks.length) {
    list.innerHTML = '<div class="empty-state">Keine besonderen Risiken erkannt.</div>';
    return;
  }

  list.innerHTML = risks.slice(0, 10).map((risk) => `
    <article class="risk-item ${escapeReadinessHtml(risk.level)}">
      <strong>${escapeReadinessHtml(risk.title)}</strong>
      <p>${escapeReadinessHtml(risk.description)}</p>
    </article>
  `).join("");
}

function renderApplications(items) {
  const list = document.getElementById("applicationReadinessList");

  if (!items.length) {
    list.innerHTML = '<div class="empty-state">Noch keine Bewerbung gespeichert. Füge zuerst im Dashboard eine Bewerbung hinzu.</div>';
    return;
  }

  list.innerHTML = items.map(({ application, university, program, analysis }) => `
    <article class="application-item">
      <div class="application-top">
        <div>
          <strong>${escapeReadinessHtml(university.shortName)} · ${escapeReadinessHtml(program.name)}</strong>
          <p>${escapeReadinessHtml(application.targetSemester || "Gewähltes Semester")} · ${escapeReadinessHtml(analysis.route.portal || "Portal prüfen")}</p>
        </div>
        <span class="application-score">${analysis.readiness}%</span>
      </div>

      <div class="metric-track">
        <i style="width:${analysis.readiness}%"></i>
      </div>

      <div class="check-grid">
        ${analysis.requirementChecks.map((check) => `
          <div class="check-row">
            <span>${escapeReadinessHtml(check.label)}</span>
            <span class="check-status ${escapeReadinessHtml(check.status)}">${escapeReadinessHtml(check.status)}</span>
          </div>
        `).join("")}
      </div>
    </article>
  `).join("");
}
