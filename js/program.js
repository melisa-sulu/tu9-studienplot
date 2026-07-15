"use strict";

document.addEventListener("DOMContentLoaded", initProgramPage);

function initProgramPage() {
  const params = new URLSearchParams(location.search);
  const universityId = params.get("university");
  const programId = params.get("program");
  const university = typeof getUniversityById === "function" ? getUniversityById(universityId) : null;
  const program = university && typeof getProgramById === "function" ? getProgramById(universityId, programId) : null;

  if (!university || !program) {
    document.getElementById("programPage").innerHTML = '<div class="public-empty-state">Studiengang nicht gefunden.<br><br><a href="universities.html">Zur Übersicht</a></div>';
    return;
  }

  document.title = `${program.plainName || program.name} · ${university.shortName} | StudienPilot`;
  document.getElementById("programBackLink").href = `university.html?id=${encodeURIComponent(university.id)}`;
  document.getElementById("programBackLink").textContent = `← Zurück zu ${university.shortName}`;

  const admission = program.admission?.label || program.ncStatus || "Offiziell prüfen";
  const starts = (program.startSemesters || []).join(", ") || "Offiziell prüfen";

  document.getElementById("programHero").innerHTML = `
    <img src="${escapeProgramHtml(university.image)}" alt="${escapeProgramHtml(university.name)}">
    <div class="program-hero-copy">
      <span>${escapeProgramHtml(university.city)} · ${escapeProgramHtml(university.shortName)}</span>
      <h1>${escapeProgramHtml(program.name)}</h1>
      <p>${escapeProgramHtml(program.subjectArea || "Bachelorstudiengang")} · ${escapeProgramHtml(program.applicationType || "Bewerbungsweg offiziell prüfen")}</p>
    </div>`;

  setProgramText("programDegree", program.degree || "Bachelor");
  setProgramText("programLanguage", program.language || "Prüfen");
  setProgramText("programStart", starts);
  setProgramText("programAdmission", admission);
  setProgramText("programVerificationBadge", program.verification?.status || "pending");

  setProgramText("programDescription", `${program.name} gehört bei ${university.shortName} zum Bereich ${program.subjectArea || "Technik und Wissenschaft"}. StudienPilot stellt hier die aktuell im Projektdatensatz hinterlegten Bewerbungsmerkmale zusammen. Für Module, Regelstudienzeit und verbindliche Zulassungsvoraussetzungen ist die offizielle Studiengangseite maßgeblich.`);

  const coreFacts = [
    ["Universität", university.name],
    ["Standort", university.city],
    ["Fachbereich", program.subjectArea || "Prüfen"],
    ["Abschluss", program.degree || "Bachelor"],
    ["Regelstudienzeit", program.standardPeriod || program.regelstudienzeit || "Noch nicht hinterlegt"],
    ["ECTS", program.ects || "Noch nicht hinterlegt"],
    ["Studienbeginn", starts],
    ["Unterrichtssprache", program.language || "Prüfen"]
  ];
  document.getElementById("programCoreFacts").innerHTML = coreFacts.map(([label,value]) => `<article class="program-fact"><span>${escapeProgramHtml(label)}</span><strong>${escapeProgramHtml(value)}</strong></article>`).join("");

  const req = program.requirements || {};
  const routes = program.applicationRoutes || {};
  const hasVpd = Boolean(req.vpdRequired || Object.values(routes).some(route => route?.vpdRequired));
  const hasUniAssist = Boolean(req.uniAssistRequired || String(program.applicationType || "").toLowerCase().includes("uni-assist") || Object.values(routes).some(route => route?.uniAssistRequired));
  const aptitude = Boolean(req.aptitudeTest || program.admission?.type === "eignungsverfahren");

  const appFacts = [
    ["Bewerbungsportal", program.applicationType || "Offiziell prüfen"],
    ["Zulassung / NC", admission],
    ["VPD", hasVpd ? "Möglich oder erforderlich" : "Nicht hinterlegt"],
    ["uni-assist", hasUniAssist ? "Wird genutzt" : "Nicht hinterlegt"],
    ["Eignungsverfahren", aptitude ? "Möglich" : "Nicht hinterlegt"],
    ["Sprachnachweis", req.languageRequired === false ? "Nicht allgemein hinterlegt" : "Programmspezifisch prüfen"],
    ["Bewerbungsfrist", program.deadline || "Offiziell prüfen"],
    ["Studienplätze / Kontingent", "Noch nicht verifiziert"]
  ];
  document.getElementById("programApplicationFacts").innerHTML = appFacts.map(([label,value]) => `<article class="public-fact-item"><span>${escapeProgramHtml(label)}</span><strong>${escapeProgramHtml(value)}</strong></article>`).join("");

  const onboardingUrl = `onboarding.html?university=${encodeURIComponent(university.id)}&program=${encodeURIComponent(program.id)}`;
  const dashboardUrl = `dashboard.html?newApplication=${encodeURIComponent(university.id)}&program=${encodeURIComponent(program.id)}`;
  document.getElementById("programOnboardingLink").href = onboardingUrl;
  document.getElementById("programDashboardLink").href = dashboardUrl;
}

function setProgramText(id, value) { const el = document.getElementById(id); if (el) el.textContent = value; }
function escapeProgramHtml(value) { const el = document.createElement("div"); el.textContent = String(value ?? ""); return el.innerHTML; }
