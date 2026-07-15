"use strict";

const PUBLIC_UNIVERSITY_DESCRIPTIONS = {
  rwth: "Breites Angebot in Ingenieurwissenschaften, Informatik und Naturwissenschaften.",
  "tu-berlin": "Technik, Digitalisierung, Planung und interdisziplinäre Studienbereiche in Berlin.",
  "tu-braunschweig": "Schwerpunkte in Mobilität, Technik, Informatik und Naturwissenschaften.",
  "tu-darmstadt": "Technisch-wissenschaftliches Profil mit starkem Informatik- und Ingenieurangebot.",
  "tu-dresden": "Große technische Universität mit vielfältigen Bachelorstudiengängen.",
  hannover: "Technische, naturwissenschaftliche, wirtschaftliche und planerische Studienbereiche.",
  kit: "Universität und Forschungszentrum mit großem Technik- und Informatikangebot.",
  tum: "Breites Studienangebot in Technik, Informatik, Naturwissenschaften und Management.",
  stuttgart: "Technisch ausgerichtete Universität mit Informatik, Mobilität, Architektur und Maschinenbau."
};

document.addEventListener("DOMContentLoaded", renderPublicUniversities);

function getPublicUniversities() {
  return typeof TU9_UNIVERSITIES !== "undefined" ? TU9_UNIVERSITIES : [];
}

function uniqueSubjects(university) {
  return [...new Set(university.programs.map((program) => program.subjectArea).filter(Boolean))];
}

function renderPublicUniversities() {
  const grid = document.getElementById("publicUniversityGrid");
  const universities = getPublicUniversities();

  if (!universities.length) {
    grid.innerHTML = '<div class="public-empty-state">Universitätsdaten konnten nicht geladen werden.</div>';
    return;
  }

  grid.innerHTML = universities.map((university) => `
    <a
      class="public-university-card"
      href="university.html?id=${encodeURIComponent(university.id)}"
      aria-label="${escapePublicHtml(university.name)} ansehen"
    >
      <img
        src="${escapePublicHtml(university.image)}"
        alt="${escapePublicHtml(university.name)}"
      >

      <div class="public-university-card-content">
        <span class="public-card-city">${escapePublicHtml(university.city)}</span>
        <h2>${escapePublicHtml(university.name)}</h2>

        <p>
          ${escapePublicHtml(
            PUBLIC_UNIVERSITY_DESCRIPTIONS[university.id] ||
            uniqueSubjects(university).slice(0,3).join(" · ")
          )}
        </p>

        <div class="public-card-meta">
          <span><strong>${university.programs.length}</strong> Bachelorprogramme</span>
          <span>Universität ansehen →</span>
        </div>
      </div>
    </a>
  `).join("");
}

function escapePublicHtml(value) {
  const element = document.createElement("div");
  element.textContent = String(value ?? "");
  return element.innerHTML;
}
