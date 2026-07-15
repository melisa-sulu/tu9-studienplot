"use strict";

let detailUniversity = null;
let detailProgramSearch = "";

document.addEventListener("DOMContentLoaded", () => {
  loadUniversityDetail();
});

function escapeDetailHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getUniversityIdFromUrl() {
  return new URLSearchParams(window.location.search).get("id");
}

function loadUniversityDetail() {
  const id = getUniversityIdFromUrl();
  detailUniversity = typeof getUniversityById === "function"
    ? getUniversityById(id)
    : (window.TU9_UNIVERSITIES || []).find((item) => item.id === id);

  if (!detailUniversity) {
    document.querySelector(".university-detail-content").innerHTML = `
      <div class="university-empty-state">
        Universität nicht gefunden.
        <br><br>
        <a href="universities.html">Zur Übersicht</a>
      </div>
    `;
    return;
  }

  document.title = `${detailUniversity.shortName} | StudienPilot`;
  renderDetailHero();
  renderFacts();
  bindDetailEvents();
  renderPrograms();
}

function renderDetailHero() {
  const hero = document.getElementById("universityHero");
  hero.innerHTML = `
    <img src="${escapeDetailHtml(detailUniversity.image)}" alt="${escapeDetailHtml(detailUniversity.name)}">
    <div class="university-detail-copy">
      <span class="university-detail-city">${escapeDetailHtml(detailUniversity.city)}</span>
      <h1>${escapeDetailHtml(detailUniversity.name)}</h1>
      <p>
        ${detailUniversity.programs.length} Bachelorstudiengänge im StudienPilot-Katalog.
        Bewerbungswege und Voraussetzungen müssen bei „pending“ offiziell geprüft werden.
      </p>
    </div>
  `;
}

function usesVpd() {
  return detailUniversity.programs.some((program) =>
    program.requirements?.vpdRequired ||
    Object.values(program.applicationRoutes || {}).some((route) => route?.vpdRequired)
  );
}

function usesUniAssist() {
  return detailUniversity.programs.some((program) =>
    program.requirements?.uniAssistRequired ||
    String(program.applicationType || "").toLocaleLowerCase("de-DE").includes("uni-assist")
  );
}

function renderFacts() {
  const languages = [...new Set(detailUniversity.programs.map((program) => program.language).filter(Boolean))];
  const starts = [...new Set(detailUniversity.programs.flatMap((program) => program.startSemesters || []))];
  const portals = [...new Set(detailUniversity.programs.map((program) => program.applicationType).filter(Boolean))];

  document.getElementById("universityFacts").innerHTML = [
    ["Stadt", detailUniversity.city],
    ["Bachelorprogramme", detailUniversity.programs.length],
    ["Sprachen", languages.join(", ") || "Prüfen"],
    ["Studienbeginn", starts.join(", ") || "Prüfen"],
    ["VPD", usesVpd() ? "Für bestimmte Programme/Bewerber erforderlich" : "Nicht allgemein hinterlegt"],
    ["uni-assist", usesUniAssist() ? "Wird teilweise verwendet" : "Nicht allgemein hinterlegt"],
    ["Portale", portals.slice(0,4).join(", ") || "Offizielles Portal prüfen"],
    ["Datenstatus", detailUniversity.verification?.status || "pending"]
  ].map(([label, value]) => `
    <div class="university-fact-item">
      <span>${escapeDetailHtml(label)}</span>
      <strong>${escapeDetailHtml(value)}</strong>
    </div>
  `).join("");
}

function bindDetailEvents() {
  const inputs = [
    document.getElementById("programSearchInput"),
    document.getElementById("universityDetailSearch")
  ].filter(Boolean);

  inputs.forEach((input) => {
    input.addEventListener("input", (event) => {
      detailProgramSearch = event.target.value.trim().toLocaleLowerCase("de-DE");
      inputs.forEach((other) => {
        if (other !== event.target) other.value = event.target.value;
      });
      renderPrograms();
    });
  });
}

function filteredPrograms() {
  if (!detailProgramSearch) return detailUniversity.programs;

  return detailUniversity.programs.filter((program) => {
    const searchable = [
      program.name,
      program.plainName,
      program.subjectArea,
      program.language,
      program.applicationType
    ].join(" ").toLocaleLowerCase("de-DE");

    return searchable.includes(detailProgramSearch);
  });
}

function renderPrograms() {
  const programs = filteredPrograms();
  const list = document.getElementById("programList");
  document.getElementById("programResultCount").textContent = programs.length;

  if (!programs.length) {
    list.innerHTML = '<div class="university-empty-state">Kein Studiengang gefunden.</div>';
    return;
  }

  list.innerHTML = programs.map((program) => {
    const vpd = program.requirements?.vpdRequired;
    const aptitude = program.requirements?.aptitudeTest || program.admission?.type === "eignungsverfahren";

    return `
      <article class="university-program-item">
        <div>
          <h3>${escapeDetailHtml(program.name)}</h3>
          <p>
            ${escapeDetailHtml(program.subjectArea)} ·
            ${escapeDetailHtml(program.degree || "Bachelor")} ·
            ${escapeDetailHtml(program.applicationType || "Portal prüfen")}
          </p>

          <div class="program-chip-list">
            <span class="program-chip">${escapeDetailHtml(program.language)}</span>
            <span class="program-chip">${escapeDetailHtml((program.startSemesters || []).join(", "))}</span>
            <span class="program-chip">${escapeDetailHtml(program.admission?.label || program.ncStatus || "Status prüfen")}</span>
            ${vpd ? '<span class="program-chip">VPD</span>' : ""}
            ${aptitude ? '<span class="program-chip">Eignungsverfahren</span>' : ""}
          </div>
        </div>

        <a
          class="program-action"
          href="dashboard.html?newApplication=${encodeURIComponent(detailUniversity.id)}&program=${encodeURIComponent(program.id)}"
        >
          Bewerbung hinzufügen
        </a>
      </article>
    `;
  }).join("");
}
