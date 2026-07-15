"use strict";

const UNIVERSITY_PUBLIC_PROFILE_TEXT = {
  rwth: "Die RWTH Aachen ist im StudienPilot-Katalog mit einem breiten Angebot in Informatik, Ingenieurwissenschaften, Naturwissenschaften und interdisziplinären technischen Bereichen vertreten.",
  "tu-berlin": "Die Technische Universität Berlin verbindet technische, digitale, naturwissenschaftliche und planerische Studienbereiche. Internationale Bewerbungswege können je nach Programm und Bildungsweg variieren.",
  "tu-braunschweig": "Die Technische Universität Braunschweig bietet Programme in Informatik, Mobilität, Ingenieurwissenschaften, Architektur und Naturwissenschaften.",
  "tu-darmstadt": "Die Technische Universität Darmstadt besitzt ein technisch-wissenschaftliches Profil mit starken Bereichen in Informatik, Elektrotechnik, Maschinenbau und Bauwesen.",
  "tu-dresden": "Die Technische Universität Dresden bietet ein umfangreiches technisches, naturwissenschaftliches und interdisziplinäres Bachelorangebot.",
  hannover: "Die Leibniz Universität Hannover verbindet technische, naturwissenschaftliche, wirtschaftliche und planerische Studienrichtungen.",
  kit: "Das Karlsruher Institut für Technologie verbindet universitäre Lehre mit Forschung und bietet zahlreiche Programme in Informatik, Technik und Naturwissenschaften.",
  tum: "Die Technische Universität München ist im StudienPilot-Katalog mit einem breiten Angebot in Informatik, Ingenieurwissenschaften, Naturwissenschaften und Management vertreten.",
  stuttgart: "Die Universität Stuttgart bietet ein technisch geprägtes Studienangebot mit Schwerpunkten in Informatik, Maschinenbau, Mobilität, Architektur und Naturwissenschaften."
};

let university = null;
let selectedCategory = "all";

document.addEventListener("DOMContentLoaded", initPublicUniversityProfile);

function initPublicUniversityProfile() {
  const universityId = new URLSearchParams(location.search).get("id");

  university =
    typeof getUniversityById === "function"
      ? getUniversityById(universityId)
      : (typeof TU9_UNIVERSITIES !== "undefined"
          ? TU9_UNIVERSITIES.find((item) => item.id === universityId)
          : null);

  if (!university) {
    document.getElementById("publicUniversityProfile").innerHTML = `
      <div class="public-empty-state">
        Universität nicht gefunden.<br><br>
        <a href="universities.html">Zur Universitätsübersicht</a>
      </div>
    `;
    return;
  }

  document.title = `${university.name} | StudienPilot`;

  renderHero();
  renderStats();
  renderUniversityIdentity();
  renderProfileInformation();
  renderApplicationInformation();
  renderOfficialSources();
  renderCategories();
  renderPrograms();

  document.getElementById("publicAddApplicationLink").href =
    `onboarding.html?university=${encodeURIComponent(university.id)}`;
}

function uniqueValues(values) {
  return [...new Set(values.filter(Boolean))];
}

function programUsesVpd(program) {
  return Boolean(
    program.requirements?.vpdRequired ||
    Object.values(program.applicationRoutes || {}).some((route) => route?.vpdRequired)
  );
}

function programUsesUniAssist(program) {
  return Boolean(
    program.requirements?.uniAssistRequired ||
    String(program.applicationType || "").toLocaleLowerCase("de-DE").includes("uni-assist") ||
    Object.values(program.applicationRoutes || {}).some((route) => route?.uniAssistRequired)
  );
}

function programUsesAptitude(program) {
  return Boolean(
    program.requirements?.aptitudeTest ||
    program.admission?.type === "eignungsverfahren"
  );
}

function renderHero() {
  document.getElementById("publicUniversityHero").innerHTML = `
    <img src="${escapeDetailHtml(university.image)}" alt="${escapeDetailHtml(university.name)}">

    <div class="public-profile-hero-copy">
      <span class="public-profile-city">${escapeDetailHtml(university.city)}</span>
      <h1>${escapeDetailHtml(university.name)}</h1>
      <p>
        Öffentliches Hochschulprofil mit Studienbereichen,
        Bachelorprogrammen und strukturierten Bewerbungsinformationen.
      </p>
    </div>
  `;
}

function renderStats() {
  const subjects = uniqueValues(university.programs.map((program) => program.subjectArea));
  const languages = uniqueValues(university.programs.map((program) => program.language));

  setText("publicProgramCount", university.programs.length);
  setText("publicSubjectCount", subjects.length);
  setText("publicLanguageSummary", languages.slice(0,2).join(" / ") || "Prüfen");
  setText("publicVerificationStatus", university.verification?.status || "pending");
}

function renderProfileInformation() {
  const intelligence =
    typeof getUniversityIntelligence === "function"
      ? getUniversityIntelligence(university.id)
      : null;

  document.getElementById("publicUniversityDescription").textContent =
    intelligence?.character ||
    UNIVERSITY_PUBLIC_PROFILE_TEXT[university.id] ||
    "Technische Universität im TU9-Verbund.";

  const subjects = uniqueValues(university.programs.map((program) => program.subjectArea));

  document.getElementById("publicSubjectAreas").innerHTML =
    subjects.map((subject) => {
      const count = university.programs.filter((program) => program.subjectArea === subject).length;

      return `
        <article class="public-subject-item">
          <span>Studienbereich</span>
          <strong>${escapeDetailHtml(subject)} · ${count} Programme</strong>
        </article>
      `;
    }).join("");

  const facts = [
    ["Standort", university.city],
    ["Gründung", intelligence?.facts?.founded || "Offiziell prüfen"],
    ["Campus", intelligence?.facts?.campus || "Offiziell prüfen"],
    ["Stadt & Umfeld", intelligence?.facts?.cityLife || "Offiziell prüfen"],
    ["Internationalität", intelligence?.facts?.international || "Offiziell prüfen"],
    ["Ranking", intelligence?.facts?.ranking || "Offiziell prüfen"],
    ["Besonderheit", intelligence?.facts?.special || "Technische Universität im TU9-Verbund"],
    ["Studienangebot", `${university.programs.length} Bachelorprogramme im StudienPilot-Katalog`]
  ];

  document.getElementById("publicUniversityFacts").innerHTML =
    facts.map(([label,value]) => `
      <article class="public-fact-item">
        <span>${escapeDetailHtml(label)}</span>
        <strong>${escapeDetailHtml(value)}</strong>
      </article>
    `).join("");
}


function renderUniversityIdentity() {
  const intelligence =
    typeof getUniversityIntelligence === "function"
      ? getUniversityIntelligence(university.id)
      : null;

  if (!intelligence) {
    document.getElementById("universityIdentitySection")?.remove();
    return;
  }

  setText(
    "universityIdentityTitle",
    intelligence.characterTitle
  );

  setText(
    "universityIdentityText",
    intelligence.character
  );

  document.getElementById(
    "universityHighlightGrid"
  ).innerHTML = intelligence.highlights
    .map(([label, value, note]) => `
      <article class="university-highlight-card">
        <span>${escapeDetailHtml(label)}</span>
        <strong>${escapeDetailHtml(value)}</strong>
        <small>${escapeDetailHtml(note)}</small>
      </article>
    `)
    .join("");

  setText(
    "universityFitTitle",
    `${university.shortName} könnte gut passen`
  );

  document.getElementById(
    "universityFitList"
  ).innerHTML = intelligence.fit
    .map((item) => `
      <li>
        <span>✓</span>
        <p>${escapeDetailHtml(item)}</p>
      </li>
    `)
    .join("");
}

function renderOfficialSources() {
  const intelligence =
    typeof getUniversityIntelligence === "function"
      ? getUniversityIntelligence(university.id)
      : null;

  const container = document.getElementById(
    "universityOfficialSources"
  );

  if (!intelligence || !container) {
    return;
  }

  setText(
    "universityLastChecked",
    `Geprüft: ${intelligence.lastChecked}`
  );

  container.innerHTML = intelligence.sources
    .map(([label, url]) => `
      <a
        class="university-official-source-card"
        href="${escapeDetailHtml(url)}"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span>Offizielle Quelle</span>
        <strong>${escapeDetailHtml(label)}</strong>
        <small>${escapeDetailHtml(new URL(url).hostname)}</small>
        <b>Öffnen ↗</b>
      </a>
    `)
    .join("");
}

function renderApplicationInformation() {
  const portals = uniqueValues(university.programs.map((program) => program.applicationType));
  const languages = uniqueValues(university.programs.map((program) => program.language));
  const starts = uniqueValues(university.programs.flatMap((program) => program.startSemesters || []));
  const hasVpd = university.programs.some(programUsesVpd);
  const hasUniAssist = university.programs.some(programUsesUniAssist);
  const hasAptitude = university.programs.some(programUsesAptitude);
  const hasRestricted = university.programs.some((program) =>
    String(program.admission?.type || "").includes("zulassungsbesch")
  );

  const applicationFacts = [
    ["Bewerbungsportal", portals.slice(0,3).join(", ") || "Offiziell prüfen"],
    ["VPD", hasVpd ? "Je nach Programm/Bewerbergruppe möglich" : "Nicht allgemein hinterlegt"],
    ["uni-assist", hasUniAssist ? "Wird bei einzelnen Wegen genutzt" : "Nicht allgemein hinterlegt"],
    ["Unterrichtssprache", languages.join(", ") || "Programmspezifisch"],
    ["Studienbeginn", starts.join(", ") || "Programmspezifisch"],
    ["NC / Zulassung", hasRestricted ? "Einzelne Programme zulassungsbeschränkt" : "Programmspezifisch prüfen"],
    ["Eignungsverfahren", hasAptitude ? "Bei einzelnen Programmen möglich" : "Nicht allgemein hinterlegt"],
    ["Kontingente / Studienplätze", "Noch nicht verifiziert"]
  ];

  document.getElementById("publicApplicationFacts").innerHTML =
    applicationFacts.map(([label,value]) => `
      <article class="public-application-fact">
        <span>${escapeDetailHtml(label)}</span>
        <strong>${escapeDetailHtml(value)}</strong>
      </article>
    `).join("");
}

function renderCategories() {
  const categories = uniqueValues(university.programs.map((program) => program.subjectArea));
  const container = document.getElementById("publicProgramCategories");

  container.innerHTML = `
    <button class="public-category-button active" data-category="all">Alle</button>
    ${categories.map((category) => `
      <button class="public-category-button" data-category="${escapeDetailHtml(category)}">
        ${escapeDetailHtml(category)}
      </button>
    `).join("")}
  `;

  container.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;

    selectedCategory = button.dataset.category;

    container.querySelectorAll(".public-category-button").forEach((item) => {
      item.classList.toggle("active", item === button);
    });

    renderPrograms();
  });
}

function visiblePrograms() {
  return university.programs.filter((program) =>
    selectedCategory === "all" || program.subjectArea === selectedCategory
  );
}

function renderPrograms() {
  const programs = visiblePrograms();

  setText("publicVisibleProgramCount", `${programs.length} Programme`);

  document.getElementById("publicProgramList").innerHTML =
    programs.map((program) => {
      const admission =
        program.admission?.label ||
        program.ncStatus ||
        "Noch nicht verifiziert";

      return `
        <article class="public-program-card">
          <div class="public-program-header">
            <div>
              <h3>${escapeDetailHtml(program.name)}</h3>
              <p>
                ${escapeDetailHtml(program.subjectArea || "Studienbereich prüfen")}
                · ${escapeDetailHtml(program.degree || "Bachelor")}
              </p>
            </div>

            <span class="public-program-route">
              ${escapeDetailHtml(program.applicationType || "Portal prüfen")}
            </span>
          </div>

          <div class="public-program-requirements">
            ${programRequirement("Sprache", program.language || "Prüfen")}
            ${programRequirement("Studienbeginn", (program.startSemesters || []).join(", ") || "Prüfen")}
            ${programRequirement("Zulassung / NC", admission)}
            ${programRequirement("VPD", programUsesVpd(program) ? "Möglich / erforderlich" : "Nicht hinterlegt")}
            ${programRequirement("uni-assist", programUsesUniAssist(program) ? "Wird genutzt" : "Nicht hinterlegt")}
            ${programRequirement("Eignungsverfahren", programUsesAptitude(program) ? "Möglich" : "Nicht hinterlegt")}
            ${programRequirement("Studienplätze", "Noch nicht verifiziert")}
            ${programRequirement("Frist", program.deadline || "Offiziell prüfen")}
          </div>

          <div class="public-program-actions">
            <a class="public-program-detail-link" href="program.html?university=${encodeURIComponent(university.id)}&program=${encodeURIComponent(program.id)}">
              Studiengang ansehen →
            </a>
          </div>
        </article>
      `;
    }).join("");
}

function programRequirement(label,value) {
  return `
    <div class="public-program-requirement">
      <span>${escapeDetailHtml(label)}</span>
      <strong>${escapeDetailHtml(value)}</strong>
    </div>
  `;
}

function setText(id,value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}

function escapeDetailHtml(value) {
  const element = document.createElement("div");
  element.textContent = String(value ?? "");
  return element.innerHTML;
}
