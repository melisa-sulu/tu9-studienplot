"use strict";

document.addEventListener("DOMContentLoaded", () => {
  renderLandingUniversities();
  renderLandingSubjectGroups();
});

function getLandingUniversities() {
  return typeof TU9_UNIVERSITIES !== "undefined" ? TU9_UNIVERSITIES : [];
}

function renderLandingUniversities() {
  const grid = document.getElementById("landingUniversityGrid");
  if (!grid) return;

  grid.innerHTML = getLandingUniversities().map((university) => `
    <a
      class="landing-university-card"
      href="university.html?id=${encodeURIComponent(university.id)}"
    >
      <img src="${escapeLandingHtml(university.image)}" alt="${escapeLandingHtml(university.name)}">

      <div class="landing-university-card-content">
        <span class="landing-university-city">${escapeLandingHtml(university.city)}</span>
        <h3>${escapeLandingHtml(university.name)}</h3>
        <p>${escapeLandingHtml(getSubjectPreview(university))}</p>

        <div class="landing-university-card-meta">
          <span><strong>${university.programs.length}</strong> Bachelorprogramme</span>
          <span>Universität ansehen →</span>
        </div>
      </div>
    </a>
  `).join("");
}

function renderLandingSubjectGroups() {
  const grid = document.getElementById("subjectDiscoveryGrid");
  if (!grid) return;

  const groups = [
    ["Informatik & Digital","Informatik"],
    ["Maschinenbau & Mobilität","Maschinenbau"],
    ["Elektrotechnik","Elektrotechnik"],
    ["Bau & Architektur","Architektur"],
    ["Naturwissenschaften","Mathematik"],
    ["Umwelt & Nachhaltigkeit","Umwelt"],
    ["Wirtschaft & Management","Wirtschaft"],
    ["Material & Verfahren","Material"]
  ];

  grid.innerHTML = groups.map(([label,keyword]) => {
    const matchingUniversities = getLandingUniversities().filter((university) =>
      university.programs.some((program) =>
        `${program.name} ${program.subjectArea}`.toLocaleLowerCase("de-DE")
          .includes(keyword.toLocaleLowerCase("de-DE"))
      )
    );

    return `
      <a class="subject-discovery-card" href="universities.html">
        <span>→</span>
        <div>
          <h3>${escapeLandingHtml(label)}</h3>
          <p>Programme an TU9-Universitäten</p>
          <strong>${matchingUniversities.length} Universitäten ansehen →</strong>
        </div>
      </a>
    `;
  }).join("");
}

function getSubjectPreview(university) {
  return [...new Set(university.programs.map((program) => program.subjectArea).filter(Boolean))]
    .slice(0,3)
    .join(" · ");
}

function escapeLandingHtml(value) {
  const element = document.createElement("div");
  element.textContent = String(value ?? "");
  return element.innerHTML;
}
