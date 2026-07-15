"use strict";

const UNIVERSITY_PROFILE_TEXTS = {
  rwth: "Die RWTH Aachen bietet ein breites technisches und naturwissenschaftliches Bachelorangebot. In diesem Profil werden die im StudienPilot-Datensatz hinterlegten Programme und Bewerbungsanforderungen zusammengefasst.",
  "tu-berlin": "Die TU Berlin verbindet technische, digitale, naturwissenschaftliche und planerische Studienbereiche. Für internationale Bewerbungen können je nach Programm besondere Bewerbungswege gelten.",
  "tu-braunschweig": "Die TU Braunschweig bietet Bachelorprogramme in Informatik, Ingenieurwissenschaften, Mobilität, Architektur und Naturwissenschaften.",
  "tu-darmstadt": "Die TU Darmstadt verfügt über ein großes Angebot in Informatik, Elektrotechnik, Maschinenbau, Bauwesen und Naturwissenschaften.",
  "tu-dresden": "Die TU Dresden bietet zahlreiche technische, naturwissenschaftliche und interdisziplinäre Bachelorstudiengänge.",
  hannover: "Die Leibniz Universität Hannover verbindet technische, naturwissenschaftliche, wirtschaftliche und planerische Studienbereiche.",
  kit: "Das KIT bietet ein großes Bachelorangebot in Informatik, Ingenieurwissenschaften, Naturwissenschaften und wirtschaftsnahen Bereichen.",
  tum: "Die TUM bietet zahlreiche Bachelorprogramme in Informatik, Technik, Naturwissenschaften und Management. Je nach Studiengang können zusätzliche Auswahlverfahren gelten.",
  stuttgart: "Die Universität Stuttgart besitzt ein stark technisch ausgerichtetes Bachelorangebot, insbesondere in Informatik, Maschinenbau, Mobilität, Architektur und Naturwissenschaften."
};

let activeCategory = "all";
let programSearch = "";
let university = null;

document.addEventListener("DOMContentLoaded", initUniversityProfile);

function escapeDetail(value) {
  return String(value ?? "")
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

function initUniversityProfile() {
  const id = new URLSearchParams(location.search).get("id");
  university = typeof getUniversityById === "function"
    ? getUniversityById(id)
    : (window.TU9_UNIVERSITIES || []).find((item) => item.id === id);

  if (!university) {
    document.querySelector(".university-profile-detail-content").innerHTML =
      '<div class="university-empty-state">Universität nicht gefunden.</div>';
    return;
  }

  document.title = `${university.shortName} | StudienPilot`;
  renderHero();
  renderOverview();
  renderCategoryNavigation();
  bindProgramSearch();
  renderPrograms();
}

function programVpd(program) {
  return program.requirements?.vpdRequired ||
    Object.values(program.applicationRoutes || {}).some((route) => route?.vpdRequired);
}

function programUniAssist(program) {
  return program.requirements?.uniAssistRequired ||
    String(program.applicationType || "").toLocaleLowerCase("de-DE").includes("uni-assist");
}

function renderHero() {
  document.getElementById("universityProfileHero").innerHTML = `
    <img src="${escapeDetail(university.image)}" alt="${escapeDetail(university.name)}">
    <div class="university-profile-hero-copy">
      <span class="university-profile-hero-city">${escapeDetail(university.city)}</span>
      <h1>${escapeDetail(university.name)}</h1>
      <p>${escapeDetail(university.programs.length)} Bachelorstudiengänge im aktuellen StudienPilot-Katalog.</p>
    </div>
  `;
}

function renderOverview() {
  document.getElementById("universityDescription").textContent =
    UNIVERSITY_PROFILE_TEXTS[university.id] || "Technische Universität im TU9-Verbund.";

  const categories = [...new Set(university.programs.map((program) => program.subjectArea).filter(Boolean))];
  document.getElementById("universitySubjectAreas").innerHTML =
    categories.slice(0,8).map((category) => {
      const count = university.programs.filter((program) => program.subjectArea === category).length;
      return `
        <div class="university-subject-area-card">
          <span>Studienbereich</span>
          <strong>${escapeDetail(category)} · ${count}</strong>
        </div>
      `;
    }).join("");

  const languages = [...new Set(university.programs.map((program) => program.language).filter(Boolean))];
  const portals = [...new Set(university.programs.map((program) => program.applicationType).filter(Boolean))];
  const hasVpd = university.programs.some(programVpd);
  const hasUniAssist = university.programs.some(programUniAssist);
  const hasAptitude = university.programs.some((program) =>
    program.requirements?.aptitudeTest || program.admission?.type === "eignungsverfahren"
  );

  const overview = [
    ["Bewerbungsportal", portals.slice(0,3).join(", ") || "Offiziell prüfen"],
    ["Sprachnachweis", languages.join(", ") || "Programmspezifisch"],
    ["VPD", hasVpd ? "Je nach Programm/Bewerbergruppe erforderlich" : "Nicht allgemein hinterlegt"],
    ["uni-assist", hasUniAssist ? "Wird bei bestimmten Programmen genutzt" : "Nicht allgemein hinterlegt"],
    ["Eignungsverfahren", hasAptitude ? "Bei einzelnen Programmen möglich" : "Nicht allgemein hinterlegt"],
    ["Vorstudium", "Transcript und Prüfungsanspruch können geprüft werden"],
    ["Verifizierungsstatus", university.verification?.status || "pending"]
  ];

  document.getElementById("universityRequirementOverview").innerHTML =
    overview.map(([label,value]) => `
      <div class="university-requirement-item">
        <span>${escapeDetail(label)}</span>
        <strong>${escapeDetail(value)}</strong>
      </div>
    `).join("");
}

function renderCategoryNavigation() {
  const categories = [...new Set(university.programs.map((program) => program.subjectArea).filter(Boolean))];
  const nav = document.getElementById("programCategoryNavigation");

  nav.innerHTML = `
    <button class="program-category-button active" data-category="all">Alle</button>
    ${categories.map((category) =>
      `<button class="program-category-button" data-category="${escapeDetail(category)}">${escapeDetail(category)}</button>`
    ).join("")}
  `;

  nav.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    activeCategory = button.dataset.category;
    nav.querySelectorAll(".program-category-button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    renderPrograms();
  });
}

function bindProgramSearch() {
  const input = document.getElementById("programProfileSearch");
  if (!input) return;
  input.addEventListener("input", (event) => {
    programSearch = event.target.value.trim().toLocaleLowerCase("de-DE");
    renderPrograms();
  });
}

function visiblePrograms() {
  return university.programs.filter((program) => {
    const categoryMatch = activeCategory === "all" || program.subjectArea === activeCategory;
    const searchable = [
      program.name,
      program.plainName,
      program.subjectArea,
      program.language,
      program.applicationType
    ].join(" ").toLocaleLowerCase("de-DE");
    return categoryMatch && (!programSearch || searchable.includes(programSearch));
  });
}

function yesNo(value, yesText, noText) {
  return value ? yesText : noText;
}

function renderPrograms() {
  const programs = visiblePrograms();
  document.getElementById("programProfileCount").textContent = programs.length;

  document.getElementById("universityProgramProfiles").innerHTML =
    programs.map((program) => {
      const vpd = programVpd(program);
      const uniAssist = programUniAssist(program);
      const aptitude = program.requirements?.aptitudeTest ||
        program.admission?.type === "eignungsverfahren";

      return `
        <article class="university-program-profile-card">
          <div class="university-program-profile-header">
            <div>
              <h3>${escapeDetail(program.name)}</h3>
              <p>${escapeDetail(program.subjectArea)} · ${escapeDetail(program.degree || "Bachelor")}</p>
            </div>
            <span class="university-program-profile-route">${escapeDetail(program.applicationType || "Portal prüfen")}</span>
          </div>

          <div class="program-requirement-grid">
            <div class="program-requirement">
              <span>Unterrichtssprache</span>
              <strong>${escapeDetail(program.language || "Prüfen")}</strong>
            </div>
            <div class="program-requirement">
              <span>Studienbeginn</span>
              <strong>${escapeDetail((program.startSemesters || []).join(", ") || "Prüfen")}</strong>
            </div>
            <div class="program-requirement">
              <span>Zulassung</span>
              <strong>${escapeDetail(program.admission?.label || program.ncStatus || "Prüfen")}</strong>
            </div>
            <div class="program-requirement">
              <span>VPD</span>
              <strong>${yesNo(vpd,"Erforderlich möglich","Nicht hinterlegt")}</strong>
            </div>
            <div class="program-requirement">
              <span>uni-assist</span>
              <strong>${yesNo(uniAssist,"Wird genutzt","Nicht hinterlegt")}</strong>
            </div>
            <div class="program-requirement">
              <span>Eignungsverfahren</span>
              <strong>${yesNo(aptitude,"Zusätzliche Prüfung möglich","Nicht hinterlegt")}</strong>
            </div>
            <div class="program-requirement">
              <span>Vorstudium</span>
              <strong>${program.requirements?.previousStudyDocuments ? "Nachweise erforderlich möglich" : "Programmspezifisch"}</strong>
            </div>
            <div class="program-requirement">
              <span>Datenstatus</span>
              <strong>${escapeDetail(program.verification?.status || "pending")}</strong>
            </div>
          </div>

          <div class="program-profile-actions">
            <a
              class="program-profile-action"
              href="dashboard.html?newApplication=${encodeURIComponent(university.id)}&program=${encodeURIComponent(program.id)}"
            >
              Bewerbung hinzufügen
            </a>
          </div>
        </article>
      `;
    }).join("");
}
