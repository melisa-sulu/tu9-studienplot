"use strict";

let universityFilters = {
  search: "",
  city: "",
  subject: "",
  route: ""
};

document.addEventListener("DOMContentLoaded", () => {
  populateUniversityFilters();
  bindUniversityEvents();
  renderUniversities();
});

function escapeUniversityHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function allUniversities() {
  return Array.isArray(window.TU9_UNIVERSITIES) ? window.TU9_UNIVERSITIES : [];
}

function universityUsesVpd(university) {
  return university.programs.some((program) =>
    program.requirements?.vpdRequired ||
    Object.values(program.applicationRoutes || {}).some((route) => route?.vpdRequired)
  );
}

function universityUsesUniAssist(university) {
  return university.programs.some((program) =>
    program.requirements?.uniAssistRequired ||
    String(program.applicationType || "").toLocaleLowerCase("de-DE").includes("uni-assist") ||
    Object.values(program.applicationRoutes || {}).some((route) => route?.uniAssistRequired)
  );
}

function subjectAreas(university) {
  return [...new Set(university.programs.map((program) => program.subjectArea).filter(Boolean))];
}

function populateUniversityFilters() {
  const cities = [...new Set(allUniversities().map((u) => u.city))].sort();
  const subjects = [...new Set(allUniversities().flatMap(subjectAreas))].sort();

  document.getElementById("cityFilter").innerHTML += cities
    .map((city) => `<option value="${escapeUniversityHtml(city)}">${escapeUniversityHtml(city)}</option>`)
    .join("");

  document.getElementById("subjectFilter").innerHTML += subjects
    .map((subject) => `<option value="${escapeUniversityHtml(subject)}">${escapeUniversityHtml(subject)}</option>`)
    .join("");
}

function bindUniversityEvents() {
  const searchInputs = [
    document.getElementById("universitySearchInput"),
    document.getElementById("universityGlobalSearch")
  ].filter(Boolean);

  searchInputs.forEach((input) => {
    input.addEventListener("input", (event) => {
      universityFilters.search = event.target.value.trim().toLocaleLowerCase("de-DE");
      searchInputs.forEach((other) => {
        if (other !== event.target) other.value = event.target.value;
      });
      renderUniversities();
    });
  });

  document.getElementById("cityFilter").addEventListener("change", (event) => {
    universityFilters.city = event.target.value;
    renderUniversities();
  });

  document.getElementById("subjectFilter").addEventListener("change", (event) => {
    universityFilters.subject = event.target.value;
    renderUniversities();
  });

  document.getElementById("routeFilter").addEventListener("change", (event) => {
    universityFilters.route = event.target.value;
    renderUniversities();
  });
}

function filteredUniversities() {
  return allUniversities().filter((university) => {
    const searchable = [
      university.name,
      university.shortName,
      university.city,
      ...university.programs.flatMap((program) => [
        program.name,
        program.plainName,
        program.subjectArea,
        program.language
      ])
    ].join(" ").toLocaleLowerCase("de-DE");

    const matchesSearch = !universityFilters.search || searchable.includes(universityFilters.search);
    const matchesCity = !universityFilters.city || university.city === universityFilters.city;
    const matchesSubject = !universityFilters.subject || subjectAreas(university).includes(universityFilters.subject);

    let matchesRoute = true;
    if (universityFilters.route === "vpd") matchesRoute = universityUsesVpd(university);
    if (universityFilters.route === "uni-assist") matchesRoute = universityUsesUniAssist(university);
    if (universityFilters.route === "direct") {
      matchesRoute = !universityUsesVpd(university) && !universityUsesUniAssist(university);
    }

    return matchesSearch && matchesCity && matchesSubject && matchesRoute;
  });
}

function renderUniversities() {
  const universities = filteredUniversities();
  const grid = document.getElementById("universityGrid");
  document.getElementById("universityResultCount").textContent = universities.length;

  if (!universities.length) {
    grid.innerHTML = '<div class="university-empty-state">Keine Universität entspricht den ausgewählten Filtern.</div>';
    return;
  }

  grid.innerHTML = universities.map((university) => {
    const vpd = universityUsesVpd(university);
    const uniAssist = universityUsesUniAssist(university);
    const subjects = subjectAreas(university);

    return `
      <article class="university-card">
        <div class="university-card-image">
          <img src="${escapeUniversityHtml(university.image)}" alt="${escapeUniversityHtml(university.name)}">
          <span class="university-card-city">${escapeUniversityHtml(university.city)}</span>
        </div>

        <div class="university-card-body">
          <h3>${escapeUniversityHtml(university.name)}</h3>
          <p>${escapeUniversityHtml(university.shortName)}</p>

          <div class="university-card-meta">
            <div class="university-meta-item">
              <span>Bachelorprogramme</span>
              <strong>${university.programs.length}</strong>
            </div>
            <div class="university-meta-item">
              <span>Verifizierung</span>
              <strong>${escapeUniversityHtml(university.verification?.status || "pending")}</strong>
            </div>
          </div>

          <div class="university-card-tags">
            ${vpd ? '<span class="university-card-tag">VPD</span>' : ""}
            ${uniAssist ? '<span class="university-card-tag">uni-assist</span>' : ""}
            ${subjects.slice(0,3).map((subject) => `<span class="university-card-tag">${escapeUniversityHtml(subject)}</span>`).join("")}
          </div>

          <div class="university-card-actions">
            <a class="university-card-button primary" href="university.html?id=${encodeURIComponent(university.id)}">
              Details ansehen
            </a>
            <a class="university-card-button secondary" href="dashboard.html?newApplication=${encodeURIComponent(university.id)}">
              Bewerbung hinzufügen
            </a>
          </div>
        </div>
      </article>
    `;
  }).join("");
}
