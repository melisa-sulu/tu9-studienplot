"use strict";

const UNIVERSITY_DESCRIPTIONS = {
  rwth: "Große technische Universität mit einem breiten Angebot in Ingenieurwissenschaften, Informatik und Naturwissenschaften.",
  "tu-berlin": "Technische Universität in Berlin mit einem vielfältigen Studienangebot und starkem Fokus auf Technik, Digitalisierung und Stadtentwicklung.",
  "tu-braunschweig": "Technische Universität mit Schwerpunkten in Mobilität, Ingenieurwissenschaften, Informatik und Naturwissenschaften.",
  "tu-darmstadt": "Technisch und wissenschaftlich ausgerichtete Universität mit einem breiten Angebot in Informatik und Ingenieurwissenschaften.",
  "tu-dresden": "Große technische Universität mit zahlreichen Bachelorprogrammen in Technik, Naturwissenschaften und interdisziplinären Bereichen.",
  hannover: "Breit aufgestellte Universität mit technischen, naturwissenschaftlichen und wirtschaftswissenschaftlichen Bachelorangeboten.",
  kit: "Technische Universität und Forschungszentrum mit einem großen Angebot in Informatik, Ingenieur- und Naturwissenschaften.",
  tum: "Technische Universität mit einem besonders breiten Studienangebot in Technik, Informatik, Naturwissenschaften und Management.",
  stuttgart: "Technische Universität mit starken Schwerpunkten in Informatik, Maschinenbau, Fahrzeugtechnik und Architektur."
};

document.addEventListener("DOMContentLoaded", () => {
  renderUniversityProfiles();
  bindUniversityProfileSearch();
});

function escapeProfileHtml(value) {
  return String(value ?? "")
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

function getUniversities() {
  return typeof TU9_UNIVERSITIES !== "undefined"
    ? TU9_UNIVERSITIES
    : [];
}

function programUsesVpd(program) {
  return program.requirements?.vpdRequired ||
    Object.values(program.applicationRoutes || {}).some((route) => route?.vpdRequired);
}

function programUsesUniAssist(program) {
  return program.requirements?.uniAssistRequired ||
    String(program.applicationType || "").toLocaleLowerCase("de-DE").includes("uni-assist") ||
    Object.values(program.applicationRoutes || {}).some((route) => route?.uniAssistRequired);
}

function universityFacts(university) {
  const subjectAreas = [...new Set(university.programs.map((program) => program.subjectArea).filter(Boolean))];
  const languages = [...new Set(university.programs.map((program) => program.language).filter(Boolean))];
  const vpd = university.programs.some(programUsesVpd);
  const uniAssist = university.programs.some(programUsesUniAssist);

  return { subjectAreas, languages, vpd, uniAssist };
}

function renderUniversityProfiles(searchTerm = "") {
  const normalized = searchTerm.trim().toLocaleLowerCase("de-DE");
  const universities = getUniversities().filter((university) => {
    const searchable = `${university.name} ${university.shortName} ${university.city}`
      .toLocaleLowerCase("de-DE");
    return !normalized || searchable.includes(normalized);
  });

  const grid = document.getElementById("universityProfileGrid");

  grid.innerHTML = universities.map((university) => {
    const facts = universityFacts(university);

    return `
      <article class="university-profile-card">
        <div class="university-profile-card-image">
          <img src="${escapeProfileHtml(university.image)}" alt="${escapeProfileHtml(university.name)}">
          <span class="university-profile-card-location">${escapeProfileHtml(university.city)}</span>
        </div>

        <div class="university-profile-card-body">
          <h2>${escapeProfileHtml(university.name)}</h2>
          <p>${escapeProfileHtml(UNIVERSITY_DESCRIPTIONS[university.id] || "Technische Universität im TU9-Verbund.")}</p>

          <div class="university-profile-summary">
            <div>
              <span>Bachelorprogramme</span>
              <strong>${university.programs.length}</strong>
            </div>
            <div>
              <span>Unterrichtssprachen</span>
              <strong>${escapeProfileHtml(facts.languages.slice(0,2).join(", "))}</strong>
            </div>
          </div>

          <div class="university-profile-tags">
            ${facts.vpd ? '<span class="university-profile-tag">VPD möglich</span>' : ""}
            ${facts.uniAssist ? '<span class="university-profile-tag">uni-assist</span>' : ""}
            ${facts.subjectAreas.slice(0,4).map((subject) =>
              `<span class="university-profile-tag">${escapeProfileHtml(subject)}</span>`
            ).join("")}
          </div>

          <a class="university-profile-open" href="university.html?id=${encodeURIComponent(university.id)}">
            Universitätsprofil öffnen →
          </a>
        </div>
      </article>
    `;
  }).join("");
}

function bindUniversityProfileSearch() {
  const search = document.getElementById("universityTopSearch");
  if (!search) return;
  search.addEventListener("input", (event) => renderUniversityProfiles(event.target.value));
}
