"use strict";

let userProfile = getUserProfile();
let applications = getApplications();

let currentModalStep = 1;
let selectedUniversityId = "";
let selectedProgramId = "";
let programSearchTerm = "";
let programLanguageFilter = "all";
let programSubjectFilter = "all";
let programAdmissionFilter = "all";

const applicationModal = document.getElementById(
  "applicationModal"
);

const modalUniversityGrid = document.getElementById(
  "modalUniversityGrid"
);

const modalProgramList = document.getElementById(
  "modalProgramList"
);

const modalBackButton = document.getElementById(
  "modalBackButton"
);

const modalNextButton = document.getElementById(
  "modalNextButton"
);

document.addEventListener("DOMContentLoaded", () => {
  initializeDashboard();
});

function initializeDashboard() {
  injectDashboardEnhancementStyles();
  renderUserInformation();
  renderUniversityOptions();
  bindDashboardEvents();
  renderDashboard();
  openApplicationFromUrl();
}

function bindDashboardEvents() {
  const modalOpenButtons = [
    document.getElementById("openApplicationModal"),
    document.getElementById("emptyStateAddApplication"),
    document.getElementById("quickAddApplication")
  ];

  modalOpenButtons.forEach((button) => {
    if (!button) {
      return;
    }

    button.addEventListener("click", openApplicationModal);
  });

  document
    .querySelectorAll("[data-close-modal]")
    .forEach((element) => {
      element.addEventListener(
        "click",
        closeApplicationModal
      );
    });

  modalBackButton.addEventListener(
    "click",
    goToPreviousModalStep
  );

  modalNextButton.addEventListener(
    "click",
    goToNextModalStep
  );

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      applicationModal.classList.contains("open")
    ) {
      closeApplicationModal();
    }
  });
}

function renderUserInformation() {
  const firstName =
    userProfile.firstName?.trim() || "Studienbewerber";

  const lastName =
    userProfile.lastName?.trim() || "";

  const fullName =
    [firstName, lastName].filter(Boolean).join(" ");

  const initial =
    firstName.charAt(0).toUpperCase() || "S";

  setText("welcomeName", firstName);
  setText("sidebarUserName", fullName);
  setText("topbarUserName", firstName);
  setText("sidebarAvatar", initial);
  setText("topbarAvatar", initial);

  const completion = calculateProfileCompletion();

  setText(
    "sidebarProfileStatus",
    `${completion}% vollständig`
  );

  setText(
    "profileProgressValue",
    `${completion}%`
  );

  setText(
    "profileProgressLabel",
    completion >= 80
      ? "Gut vorbereitet"
      : "Profil ergänzen"
  );

  const circle = document.getElementById(
    "profileProgressCircle"
  );

  if (circle) {
    circle.style.setProperty("--progress", completion);
  }
}

function renderDashboard() {
  applications = getApplications();

  renderApplicationCount();
  renderApplicationCards();
  renderDeadlines();
  renderReadiness();
  renderRisks();
}

function renderApplicationCount() {
  const count = applications.length;

  setText("applicationCount", count);
  setText("sidebarApplicationCount", count);
}

function renderApplicationCards() {
  const container = document.getElementById(
    "applicationCardGrid"
  );

  const emptyState = document.getElementById(
    "emptyApplications"
  );

  if (!container || !emptyState) {
    return;
  }

  if (applications.length === 0) {
    container.innerHTML = "";
    container.hidden = true;
    emptyState.hidden = false;
    return;
  }

  container.hidden = false;
  emptyState.hidden = true;

  container.innerHTML = applications
    .map((application) => {
      const university = getUniversityById(
        application.universityId
      );

      const program = getProgramById(
        application.universityId,
        application.programId
      );

      if (!university || !program) {
        return "";
      }

      const analysis =
        calculateApplicationAnalysis(application);

      return `
        <article class="application-card">

          <div class="application-image-wrapper">

            <img
              src="${escapeHtml(university.image)}"
              alt="${escapeHtml(university.name)}"
              class="application-image"
              onerror="this.style.display='none'"
            >

            <span
              class="application-status-badge"
            >
              ${escapeHtml(application.status)}
            </span>

          </div>

          <div class="application-card-content">

            <div class="application-university-row">

              <div>
                <span class="application-city">
                  ${escapeHtml(university.city)}
                </span>

                <h3>
                  ${escapeHtml(university.shortName)}
                </h3>
              </div>

              <span
                class="application-progress-value"
              >
                ${analysis.readiness}%
              </span>

            </div>

            <p class="application-program">
              ${escapeHtml(program.name)}
            </p>

            <div class="application-progress-track">
              <span
                style="
                  width: ${analysis.readiness}%;
                  background: ${escapeHtml(university.accent)};
                "
              ></span>
            </div>

            <div class="application-meta-grid">

              <div>
                <span>Frist</span>
                <strong>
                  ${formatDate(getProgramDeadline(program, application))}
                </strong>
              </div>

              <div>
                <span>Offen</span>
                <strong>
                  ${analysis.missingItems}
                </strong>
              </div>

            </div>

            <div class="application-score-row">

              <span>
                Profil-Passung
                <strong>${analysis.profileMatch}%</strong>
              </span>

              <span>
                Dokumente
                <strong>${analysis.documentStatus}%</strong>
              </span>

            </div>

            <a
              href="application.html?id=${encodeURIComponent(
                application.id
              )}"
              class="application-open-button"
            >
              Bewerbung öffnen →
            </a>

          </div>

        </article>
      `;
    })
    .join("");
}

function renderDeadlines() {
  const deadlineList = document.getElementById(
    "deadlineList"
  );

  const emptyDeadlines = document.getElementById(
    "emptyDeadlines"
  );

  if (!deadlineList || !emptyDeadlines) {
    return;
  }

  const deadlines = applications
    .map((application) => {
      const university = getUniversityById(
        application.universityId
      );

      const program = getProgramById(
        application.universityId,
        application.programId
      );

      if (!university || !program) {
        return null;
      }

      const deadline = getProgramDeadline(program, application);

      return {
        application,
        university,
        program,
        deadline,
        daysRemaining: calculateDaysRemaining(deadline)
      };
    })
    .filter((item) => item && item.deadline)
    .sort(
      (first, second) =>
        first.daysRemaining - second.daysRemaining
    );

  if (deadlines.length === 0) {
    deadlineList.innerHTML = "";
    emptyDeadlines.hidden = false;

    setText("nextDeadlineDays", "–");
    setText(
      "nextDeadlineText",
      "Noch keine Frist gespeichert"
    );

    return;
  }

  emptyDeadlines.hidden = true;

  const nearestDeadline = deadlines[0];

  setText(
    "nextDeadlineDays",
    nearestDeadline.daysRemaining >= 0
      ? nearestDeadline.daysRemaining
      : "!"
  );

  setText(
    "nextDeadlineText",
    nearestDeadline.daysRemaining >= 0
      ? `Tage bis ${nearestDeadline.university.shortName}`
      : `${nearestDeadline.university.shortName}: Frist abgelaufen`
  );

  deadlineList.innerHTML = deadlines
    .slice(0, 4)
    .map(({ university, program, deadline, daysRemaining }) => {
      const deadlineState =
        daysRemaining < 0
          ? "expired"
          : daysRemaining <= 7
            ? "urgent"
            : daysRemaining <= 21
              ? "soon"
              : "normal";

      return `
        <article class="deadline-item ${deadlineState}">

          <div class="deadline-date-box">

            <strong>
              ${getDateDay(deadline)}
            </strong>

            <span>
              ${getDateMonth(deadline)}
            </span>

          </div>

          <div class="deadline-content">

            <strong>
              ${escapeHtml(university.shortName)}
            </strong>

            <span>
              ${escapeHtml(program.name)}
            </span>

            <small>
              <span data-live-deadline="${escapeHtml(deadline)}">
                ${
                  daysRemaining < 0
                    ? "Frist abgelaufen"
                    : `${daysRemaining} Tage verbleibend`
                }
              </span>
            </small>

          </div>

        </article>
      `;
    })
    .join("");
}

function renderReadiness() {
  const profileMatch = calculateProfileCompletion();

  let documentStatus = calculateDocumentStatus();
  let applicationProgress = 0;

  if (applications.length > 0) {
    const analyses = applications.map(
      calculateApplicationAnalysis
    );

    documentStatus = Math.round(
      analyses.reduce(
        (sum, analysis) =>
          sum + analysis.documentStatus,
        0
      ) / analyses.length
    );

    applicationProgress = Math.round(
      analyses.reduce(
        (sum, analysis) =>
          sum + analysis.applicationProgress,
        0
      ) / analyses.length
    );
  }

  const readiness =
    applications.length === 0
      ? Math.round(
          profileMatch * 0.7 +
          documentStatus * 0.3
        )
      : Math.round(
          profileMatch * 0.35 +
          documentStatus * 0.35 +
          applicationProgress * 0.3
        );

  setProgressValue(
    "profileMatchValue",
    "profileMatchBar",
    profileMatch
  );

  setProgressValue(
    "documentStatusValue",
    "documentStatusBar",
    documentStatus
  );

  setProgressValue(
    "applicationProgressValue",
    "applicationProgressBar",
    applicationProgress
  );

  setText("readinessValue", `${readiness}%`);

  const readinessCircle =
    document.getElementById("readinessCircle");

  if (readinessCircle) {
    readinessCircle.style.setProperty(
      "--progress",
      readiness
    );
  }

  const status =
    readiness >= 85
      ? "Sehr gut vorbereitet"
      : readiness >= 65
        ? "Gute Ausgangslage"
        : readiness >= 40
          ? "Weitere Schritte nötig"
          : "Profil ergänzen";

  setText("readinessLabel", status);
  setText("readinessStatus", status);
}

function renderRisks() {
  const risks = collectRisks();

  const riskList = document.getElementById(
    "riskList"
  );

  const emptyRisks = document.getElementById(
    "emptyRisks"
  );

  if (!riskList || !emptyRisks) {
    return;
  }

  setText("riskCount", risks.length);
  const documentReport =
    window.StudienPilotDocumentAdvisor?.getReport?.();

  setText(
    "sidebarDocumentCount",
    documentReport?.missing ?? risks.length
  );

  if (risks.length === 0) {
    riskList.innerHTML = "";
    riskList.hidden = true;
    emptyRisks.hidden = false;
    return;
  }

  riskList.hidden = false;
  emptyRisks.hidden = true;

  riskList.innerHTML = risks
    .slice(0, 5)
    .map((risk) => {
      return `
        <article class="risk-item ${escapeHtml(risk.level)}">

          <span class="risk-icon">
            ${risk.level === "high" ? "!" : "i"}
          </span>

          <div>
            <strong>${escapeHtml(risk.title)}</strong>
            <p>${escapeHtml(risk.description)}</p>
          </div>

        </article>
      `;
    })
    .join("");
}

function collectRisks() {
  const risks = [];

  if (
    !userProfile.germanCertificate ||
    userProfile.germanCertificate === "none"
  ) {
    risks.push({
      level: "high",
      title: "Deutschnachweis fehlt",
      description:
        "Für deutschsprachige Studiengänge ist ein anerkannter Sprachnachweis erforderlich."
    });
  }

  if (
    userProfile.germanCertificateStatus === "pending"
  ) {
    risks.push({
      level: "medium",
      title: "Sprachergebnis ausstehend",
      description:
        "Prüfe bei jeder Universität, ob eine Nachreichung möglich ist."
    });
  }

  if (
    userProfile.previousStudy === "yes" &&
    userProfile.transcriptAvailable !== "available"
  ) {
    risks.push({
      level: "high",
      title: "Transcript fehlt",
      description:
        "Bei früheren Studienzeiten wird häufig eine vollständige Notenübersicht benötigt."
    });
  }

  if (
    userProfile.previousStudy === "yes" &&
    userProfile.exmatriculationAvailable !== "available"
  ) {
    risks.push({
      level: "medium",
      title: "Exmatrikulationsnachweis offen",
      description:
        "Eine Exmatrikulationsbescheinigung kann spätestens zur Einschreibung erforderlich sein."
    });
  }

  if (
    userProfile.lostExamRight === "yes"
  ) {
    risks.push({
      level: "high",
      title: "Prüfungsanspruch prüfen",
      description:
        "Ein endgültiger Verlust des Prüfungsanspruchs kann die Einschreibung ausschließen."
    });
  }

  applications.forEach((application) => {
    const university = getUniversityById(
      application.universityId
    );

    const program = getProgramById(
      application.universityId,
      application.programId
    );

    if (!university || !program) {
      return;
    }

    if (program.requirements.vpdRequired) {
      risks.push({
        level: "medium",
        title: `${university.shortName}: VPD prüfen`,
        description:
          "Für diese Demo-Bewerbung ist eine VPD-Prüfung hinterlegt."
      });
    }

    if (program.requirements.aptitudeTest) {
      risks.push({
        level: "medium",
        title: `${university.shortName}: Auswahlverfahren`,
        description:
          "Für den Studiengang können zusätzliche Bewertungsschritte gelten."
      });
    }
  });

  return risks;
}

function renderUniversityOptions() {
  modalUniversityGrid.innerHTML =
    TU9_UNIVERSITIES.map((university) => {
      return `
        <button
          type="button"
          class="modal-university-card"
          data-university-id="${escapeHtml(university.id)}"
        >

          <img
            src="${escapeHtml(university.image)}"
            alt="${escapeHtml(university.name)}"
          >

          <span>${escapeHtml(university.city)}</span>

          <strong>
            ${escapeHtml(university.shortName)}
          </strong>

        </button>
      `;
    }).join("");

  modalUniversityGrid
    .querySelectorAll(".modal-university-card")
    .forEach((card) => {
      card.addEventListener("click", () => {
        selectUniversity(card.dataset.universityId);
      });
    });
}

function selectUniversity(universityId) {
  selectedUniversityId = universityId;
  selectedProgramId = "";
  resetProgramFilters();

  modalUniversityGrid
    .querySelectorAll(".modal-university-card")
    .forEach((card) => {
      card.classList.toggle(
        "selected",
        card.dataset.universityId === universityId
      );
    });

  renderProgramOptions();
}

function renderProgramOptions() {
  const university = getUniversityById(
    selectedUniversityId
  );

  if (!university) {
    modalProgramList.innerHTML = "";
    return;
  }

  setText(
    "selectedUniversityText",
    `Bachelorstudiengänge an der ${university.name}`
  );

  const subjectAreas = [...new Set(
    university.programs
      .map((program) => program.subjectArea)
      .filter(Boolean)
  )].sort((first, second) =>
    first.localeCompare(second, "de")
  );

  const filteredPrograms = university.programs.filter(
    (program) => programMatchesFilters(program)
  );

  modalProgramList.innerHTML = `
    <div class="program-filter-panel">
      <label class="program-search-field">
        <span>Studiengang suchen</span>
        <input
          type="search"
          id="modalProgramSearch"
          value="${escapeHtml(programSearchTerm)}"
          placeholder="z. B. Informatik, Maschinenbau ..."
          autocomplete="off"
        >
      </label>

      <div class="program-filter-grid">
        <label>
          <span>Sprache</span>
          <select id="modalProgramLanguageFilter">
            <option value="all">Alle Sprachen</option>
            <option value="deutsch">Deutsch</option>
            <option value="englisch">Englisch</option>
            <option value="mixed">Deutsch & Englisch</option>
          </select>
        </label>

        <label>
          <span>Fachbereich</span>
          <select id="modalProgramSubjectFilter">
            <option value="all">Alle Fachbereiche</option>
            ${subjectAreas.map((subjectArea) => `
              <option value="${escapeHtml(subjectArea)}">
                ${escapeHtml(subjectArea)}
              </option>
            `).join("")}
          </select>
        </label>

        <label>
          <span>Zulassung</span>
          <select id="modalProgramAdmissionFilter">
            <option value="all">Alle Zulassungsarten</option>
            <option value="zulassungsfrei">NC-frei</option>
            <option value="zulassungsbeschraenkt">NC</option>
            <option value="eignungsverfahren">Eignungsverfahren</option>
            <option value="unklar">Noch zu prüfen</option>
          </select>
        </label>
      </div>

      <div class="program-result-count">
        <strong>${filteredPrograms.length}</strong>
        von ${university.programs.length} Studiengängen
      </div>
    </div>

    <div class="modal-program-results">
      ${filteredPrograms.length > 0
        ? filteredPrograms.map((program) => renderProgramOptionCard(program)).join("")
        : `
          <div class="program-empty-result">
            <strong>Kein Studiengang gefunden</strong>
            <span>Ändere die Suche oder setze die Filter zurück.</span>
            <button type="button" id="resetProgramFilters">
              Filter zurücksetzen
            </button>
          </div>
        `
      }
    </div>
  `;

  const searchInput = document.getElementById(
    "modalProgramSearch"
  );

  const languageFilter = document.getElementById(
    "modalProgramLanguageFilter"
  );

  const subjectFilter = document.getElementById(
    "modalProgramSubjectFilter"
  );

  const admissionFilter = document.getElementById(
    "modalProgramAdmissionFilter"
  );

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      programSearchTerm = event.target.value;
      renderProgramOptions();

      const restoredInput = document.getElementById(
        "modalProgramSearch"
      );

      if (restoredInput) {
        restoredInput.focus();
        restoredInput.setSelectionRange(
          restoredInput.value.length,
          restoredInput.value.length
        );
      }
    });
  }

  if (languageFilter) {
    languageFilter.value = programLanguageFilter;
    languageFilter.addEventListener("change", (event) => {
      programLanguageFilter = event.target.value;
      renderProgramOptions();
    });
  }

  if (subjectFilter) {
    subjectFilter.value = programSubjectFilter;
    subjectFilter.addEventListener("change", (event) => {
      programSubjectFilter = event.target.value;
      renderProgramOptions();
    });
  }

  if (admissionFilter) {
    admissionFilter.value = programAdmissionFilter;
    admissionFilter.addEventListener("change", (event) => {
      programAdmissionFilter = event.target.value;
      renderProgramOptions();
    });
  }

  const resetButton = document.getElementById(
    "resetProgramFilters"
  );

  if (resetButton) {
    resetButton.addEventListener("click", () => {
      resetProgramFilters();
      renderProgramOptions();
    });
  }

  modalProgramList
    .querySelectorAll(".modal-program-card")
    .forEach((card) => {
      card.addEventListener("click", () => {
        selectProgram(card.dataset.programId);
      });

      card.classList.toggle(
        "selected",
        card.dataset.programId === selectedProgramId
      );
    });
}

function renderProgramOptionCard(program) {
  const admissionType = getProgramAdmissionType(program);
  const admissionLabel = getProgramAdmissionLabel(program);
  const language = program.language || "Sprache prüfen";
  const startLabel = getProgramStartLabel(program);

  return `
    <button
      type="button"
      class="modal-program-card"
      data-program-id="${escapeHtml(program.id)}"
    >
      <div class="modal-program-main">
        <strong>${escapeHtml(program.name)}</strong>
        <span>
          ${escapeHtml(program.degree || "Bachelor")}
          · ${escapeHtml(program.subjectArea || "Fachbereich prüfen")}
        </span>

        <div class="modal-program-badges">
          <span class="program-badge language-badge">
            ${escapeHtml(language)}
          </span>
          <span class="program-badge semester-badge">
            ${escapeHtml(startLabel)}
          </span>
          <span class="program-badge admission-badge ${escapeHtml(admissionType)}">
            ${escapeHtml(admissionLabel)}
          </span>
        </div>
      </div>

      <span class="modal-program-select-indicator">✓</span>
    </button>
  `;
}

function programMatchesFilters(program) {
  const searchableText = [
    program.name,
    program.plainName,
    program.degree,
    program.subjectArea,
    program.language
  ]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase("de-DE");

  const normalizedSearch = programSearchTerm
    .trim()
    .toLocaleLowerCase("de-DE");

  if (
    normalizedSearch &&
    !searchableText.includes(normalizedSearch)
  ) {
    return false;
  }

  const language = String(program.language || "")
    .toLocaleLowerCase("de-DE");

  if (
    programLanguageFilter === "deutsch" &&
    !language.includes("deutsch")
  ) {
    return false;
  }

  if (
    programLanguageFilter === "englisch" &&
    !language.includes("englisch")
  ) {
    return false;
  }

  if (
    programLanguageFilter === "mixed" &&
    !(
      language.includes("deutsch") &&
      language.includes("englisch")
    )
  ) {
    return false;
  }

  if (
    programSubjectFilter !== "all" &&
    program.subjectArea !== programSubjectFilter
  ) {
    return false;
  }

  if (
    programAdmissionFilter !== "all" &&
    getProgramAdmissionType(program) !== programAdmissionFilter
  ) {
    return false;
  }

  return true;
}

function getProgramAdmissionType(program) {
  const type = program.admission?.type || "unklar";

  if (type === "zulassungsbeschränkt") {
    return "zulassungsbeschraenkt";
  }

  return type;
}

function getProgramAdmissionLabel(program) {
  return (
    program.admission?.label ||
    program.ncStatus ||
    "Noch zu prüfen"
  );
}

function getProgramStartLabel(program) {
  const semesters = Array.isArray(program.startSemesters)
    ? program.startSemesters
    : ["winter"];

  const normalized = semesters.map((semester) =>
    String(semester).toLocaleLowerCase("de-DE")
  );

  const hasWinter = normalized.some((semester) =>
    semester.includes("winter")
  );

  const hasSummer = normalized.some((semester) =>
    semester.includes("summer") || semester.includes("sommer")
  );

  if (hasWinter && hasSummer) {
    return "WS & SS";
  }

  if (hasSummer) {
    return "Sommersemester";
  }

  return "Wintersemester";
}

function resetProgramFilters() {
  programSearchTerm = "";
  programLanguageFilter = "all";
  programSubjectFilter = "all";
  programAdmissionFilter = "all";
}

function selectProgram(programId) {
  selectedProgramId = programId;

  modalProgramList
    .querySelectorAll(".modal-program-card")
    .forEach((card) => {
      card.classList.toggle(
        "selected",
        card.dataset.programId === programId
      );
    });
}


function openApplicationFromUrl() {
  const params = new URLSearchParams(
    window.location.search
  );

  const universityId =
    params.get("newApplication");

  const programId =
    params.get("program");

  if (!universityId) {
    return;
  }

  const university = getUniversityById(
    universityId
  );

  if (!university) {
    return;
  }

  openApplicationModal();
  selectUniversity(universityId);

  if (
    programId &&
    getProgramById(universityId, programId)
  ) {
    selectedProgramId = programId;
    currentModalStep = 2;
    renderProgramOptions();
    updateModalStep();
  }

  history.replaceState(
    {},
    document.title,
    "dashboard.html"
  );
}

function openApplicationModal() {
  currentModalStep = 1;
  selectedUniversityId = "";
  selectedProgramId = "";
  resetProgramFilters();

  applicationModal.classList.add("open");
  applicationModal.setAttribute("aria-hidden", "false");

  document.body.classList.add("modal-open");

  modalUniversityGrid
    .querySelectorAll(".selected")
    .forEach((element) => {
      element.classList.remove("selected");
    });

  updateModalStep();
}

function closeApplicationModal() {
  applicationModal.classList.remove("open");
  applicationModal.setAttribute("aria-hidden", "true");

  document.body.classList.remove("modal-open");
}

function goToNextModalStep() {
  if (
    currentModalStep === 1 &&
    !selectedUniversityId
  ) {
    showModalMessage(
      "Bitte wähle zuerst eine Universität."
    );
    return;
  }

  if (
    currentModalStep === 2 &&
    !selectedProgramId
  ) {
    showModalMessage(
      "Bitte wähle zuerst einen Studiengang."
    );
    return;
  }

  if (currentModalStep === 3) {
    createApplication();
    return;
  }

  currentModalStep += 1;

  if (currentModalStep === 2) {
    renderProgramOptions();
  }

  if (currentModalStep === 3) {
    renderModalSummary();
  }

  updateModalStep();
}

function goToPreviousModalStep() {
  if (currentModalStep <= 1) {
    return;
  }

  currentModalStep -= 1;
  updateModalStep();
}

function updateModalStep() {
  document
    .querySelectorAll(".modal-form-step")
    .forEach((step) => {
      step.classList.toggle(
        "active",
        Number(step.dataset.modalStep) ===
          currentModalStep
      );
    });

  document
    .querySelectorAll("[data-modal-indicator]")
    .forEach((indicator) => {
      const stepNumber = Number(
        indicator.dataset.modalIndicator
      );

      indicator.classList.toggle(
        "active",
        stepNumber === currentModalStep
      );

      indicator.classList.toggle(
        "completed",
        stepNumber < currentModalStep
      );
    });

  modalBackButton.disabled =
    currentModalStep === 1;

  modalNextButton.textContent =
    currentModalStep === 3
      ? "Bewerbung erstellen"
      : "Weiter →";
}

function renderModalSummary() {
  const university = getUniversityById(
    selectedUniversityId
  );

  const program = getProgramById(
    selectedUniversityId,
    selectedProgramId
  );

  if (!university || !program) {
    return;
  }

  setText(
    "modalSummaryUniversity",
    university.name
  );

  setText(
    "modalSummaryProgram",
    program.name
  );

  const description =
    [
      userProfile.citizenshipGroup,
      userProfile.schoolCountry,
      userProfile.previousStudy === "yes"
        ? "frühere Studienzeiten"
        : null
    ]
      .filter(Boolean)
      .join(" · ");

  setText(
    "modalProfileDescription",
    description ||
      "Deine gespeicherten Profilangaben werden verwendet."
  );
}

function createApplication() {
  const university = getUniversityById(
    selectedUniversityId
  );

  const program = getProgramById(
    selectedUniversityId,
    selectedProgramId
  );

  if (!university || !program) {
    return;
  }

  const alreadyExists = applications.some(
    (application) =>
      application.universityId === selectedUniversityId &&
      application.programId === selectedProgramId
  );

  if (alreadyExists) {
    showModalMessage(
      "Diese Bewerbung wurde bereits hinzugefügt."
    );
    return;
  }

  const targetSemester =
    document.getElementById(
      "modalTargetSemester"
    ).value;

  const application = {
    id: createUniqueId(),
    universityId: selectedUniversityId,
    programId: selectedProgramId,
    targetSemester,
    status: "In Vorbereitung",
    createdAt: new Date().toISOString(),
    submitted: false,
    documentProgress: 0,
    notes: []
  };

  applications.push(application);
  saveApplications(applications);

  closeApplicationModal();
  renderDashboard();
}

function calculateApplicationAnalysis(application) {
  const university = getUniversityById(
    application.universityId
  );

  const program = getProgramById(
    application.universityId,
    application.programId
  );

  if (
    university &&
    program &&
    window.StudienPilotReadiness?.analyzeApplication
  ) {
    const analysis =
      window.StudienPilotReadiness.analyzeApplication(
        userProfile,
        application,
        university,
        program
      );

    const requirementChecks =
      analysis.requirementChecks || [];

    const missingItems = requirementChecks.filter(
      (check) =>
        !["fulfilled", "not-required"].includes(
          check.status
        )
    ).length;

    return {
      profileMatch: analysis.profileScore || 0,
      documentStatus: analysis.documentsScore || 0,
      applicationProgress: analysis.readiness || 0,
      readiness: analysis.readiness || 0,
      missingItems
    };
  }

  return calculateLegacyApplicationAnalysis(
    application
  );
}

function calculateLegacyApplicationAnalysis(application) {
  const program = getProgramById(
    application.universityId,
    application.programId
  );

  let profilePoints = 0;
  let profileMaximum = 0;

  function addProfileCheck(condition) {
    profileMaximum += 1;

    if (condition) {
      profilePoints += 1;
    }
  }

  addProfileCheck(Boolean(userProfile.schoolType));
  addProfileCheck(Boolean(userProfile.schoolCountry));
  addProfileCheck(Boolean(userProfile.citizenshipGroup));

  if (program?.requirements.languageRequired) {
    addProfileCheck(
      Boolean(userProfile.germanCertificate) &&
      userProfile.germanCertificate !== "none"
    );
  }

  if (program?.requirements.examRightCheck) {
    addProfileCheck(
      userProfile.lostExamRight === "no" ||
      userProfile.previousStudy !== "yes"
    );
  }

  const profileMatch =
    profileMaximum > 0
      ? Math.round(
          (profilePoints / profileMaximum) * 100
        )
      : 0;

  const documentChecks = [];

  documentChecks.push(Boolean(userProfile.schoolType));

  if (userProfile.previousStudy === "yes") {
    documentChecks.push(
      userProfile.transcriptAvailable === "available"
    );

    documentChecks.push(
      userProfile.exmatriculationAvailable ===
        "available"
    );
  }

  if (program?.requirements.languageRequired) {
    documentChecks.push(
      userProfile.germanCertificateStatus ===
        "available"
    );
  }

  const completedDocuments =
    documentChecks.filter(Boolean).length;

  const documentStatus =
    documentChecks.length > 0
      ? Math.round(
          completedDocuments /
          documentChecks.length *
          100
        )
      : 0;

  const applicationProgress =
    application.submitted
      ? 100
      : Math.round(
          profileMatch * 0.5 +
          documentStatus * 0.5
        );

  const readiness = Math.round(
    profileMatch * 0.4 +
    documentStatus * 0.35 +
    applicationProgress * 0.25
  );

  const missingItems =
    documentChecks.length -
    completedDocuments;

  return {
    profileMatch,
    documentStatus,
    applicationProgress,
    readiness,
    missingItems
  };
}

function calculateProfileCompletion() {
  const fields = [
    "firstName",
    "lastName",
    "citizenshipGroup",
    "citizenshipCountry",
    "schoolCountry",
    "schoolType",
    "schoolStatus",
    "graduationYear",
    "previousStudy",
    "targetSemester"
  ];

  if (userProfile.previousStudy === "yes") {
    fields.push(
      "universityCountry",
      "previousUniversity",
      "previousProgram",
      "studySemesters",
      "lostExamRight"
    );
  }

  const completedFields = fields.filter(
    (field) =>
      userProfile[field] !== undefined &&
      userProfile[field] !== null &&
      String(userProfile[field]).trim() !== ""
  ).length;

  return Math.round(
    completedFields / fields.length * 100
  );
}

function calculateDocumentStatus() {
  const checks = [];

  checks.push(Boolean(userProfile.schoolType));

  if (userProfile.germanCertificateStatus) {
    checks.push(
      userProfile.germanCertificateStatus ===
        "available"
    );
  }

  if (userProfile.previousStudy === "yes") {
    checks.push(
      userProfile.transcriptAvailable === "available"
    );

    checks.push(
      userProfile.exmatriculationAvailable ===
        "available"
    );
  }

  if (checks.length === 0) {
    return 0;
  }

  return Math.round(
    checks.filter(Boolean).length /
    checks.length *
    100
  );
}

function getProgramDeadline(program, application = {}) {
  if (!program) {
    return null;
  }

  if (typeof resolveDeadline === "function") {
    const resolved = resolveDeadline(
      program,
      userProfile,
      application
    );

    if (resolved?.end) {
      return resolved.end;
    }
  }

  return program.deadline || null;
}

function calculateDaysRemaining(dateString) {
  if (!dateString) {
    return Number.POSITIVE_INFINITY;
  }

  const today = new Date();
  const deadline = new Date(`${dateString}T23:59:59`);

  if (Number.isNaN(deadline.getTime())) {
    return Number.POSITIVE_INFINITY;
  }

  const difference =
    deadline.getTime() - today.getTime();

  return Math.ceil(
    difference / (1000 * 60 * 60 * 24)
  );
}

function formatDate(dateString) {
  if (!dateString) {
    return "Noch zu prüfen";
  }

  const date = new Date(`${dateString}T12:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "Noch zu prüfen";
  }

  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(date);
}

function getDateDay(dateString) {
  if (!dateString) {
    return "–";
  }

  const date = new Date(`${dateString}T12:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "–";
  }

  return date
    .getDate()
    .toString()
    .padStart(2, "0");
}

function getDateMonth(dateString) {
  if (!dateString) {
    return "offen";
  }

  const date = new Date(`${dateString}T12:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "offen";
  }

  return new Intl.DateTimeFormat("de-DE", {
    month: "short"
  }).format(date);
}

function createUniqueId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `application-${Date.now()}-${Math.random()
    .toString(16)
    .slice(2)}`;
}

function setProgressValue(
  textElementId,
  barElementId,
  value
) {
  setText(textElementId, `${value}%`);

  const bar = document.getElementById(
    barElementId
  );

  if (bar) {
    bar.style.width = `${value}%`;
  }
}

function setText(elementId, value) {
  const element = document.getElementById(elementId);

  if (element) {
    element.textContent = value;
  }
}

function showModalMessage(message) {
  window.alert(message);
}


function injectDashboardEnhancementStyles() {
  if (document.getElementById("dashboardEnhancementStyles")) {
    return;
  }

  const style = document.createElement("style");
  style.id = "dashboardEnhancementStyles";
  style.textContent = `
    .program-filter-panel {
      position: sticky;
      top: -1px;
      z-index: 4;
      margin: 0 0 14px;
      padding: 14px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 13px;
      background: rgba(10, 12, 42, 0.96);
      backdrop-filter: blur(18px);
    }

    .program-search-field,
    .program-filter-grid label {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .program-search-field > span,
    .program-filter-grid label > span {
      color: rgba(255, 255, 255, 0.5);
      font-size: 9px;
      font-weight: 650;
    }

    .program-search-field input,
    .program-filter-grid select {
      width: 100%;
      min-height: 39px;
      padding: 0 12px;
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 9px;
      outline: none;
      background: rgba(255, 255, 255, 0.035);
    }

    .program-search-field input:focus,
    .program-filter-grid select:focus {
      border-color: rgba(139, 110, 246, 0.7);
      box-shadow: 0 0 0 3px rgba(128, 99, 235, 0.1);
    }

    .program-filter-grid {
      margin-top: 10px;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 9px;
    }

    .program-filter-grid option {
      color: #11152f;
      background: #fff;
    }

    .program-result-count {
      margin-top: 10px;
      color: rgba(255, 255, 255, 0.4);
      font-size: 9px;
    }

    .program-result-count strong {
      color: #c8bcff;
    }

    .modal-program-results {
      display: flex;
      flex-direction: column;
      gap: 9px;
      max-height: 360px;
      overflow-y: auto;
      padding-right: 3px;
    }

    .modal-program-card {
      position: relative;
      min-height: 82px;
      padding: 14px;
      align-items: center;
    }

    .modal-program-main {
      min-width: 0;
      flex: 1;
    }

    .modal-program-main > strong {
      display: block;
      color: #fff;
      font-size: 11px;
    }

    .modal-program-main > span {
      display: block;
      margin-top: 4px;
      color: rgba(255, 255, 255, 0.4);
      font-size: 8px;
    }

    .modal-program-badges {
      margin-top: 9px;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .program-badge {
      min-height: 23px;
      padding: 0 8px;
      display: inline-flex;
      align-items: center;
      color: rgba(255, 255, 255, 0.68);
      font-size: 8px;
      font-weight: 650;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.035);
    }

    .program-badge.zulassungsfrei {
      color: #a7e8c3;
      border-color: rgba(81, 185, 126, 0.18);
      background: rgba(81, 185, 126, 0.11);
    }

    .program-badge.zulassungsbeschraenkt {
      color: #ffc69d;
      border-color: rgba(225, 132, 67, 0.18);
      background: rgba(225, 132, 67, 0.11);
    }

    .program-badge.eignungsverfahren {
      color: #cec1ff;
      border-color: rgba(128, 99, 235, 0.2);
      background: rgba(128, 99, 235, 0.13);
    }

    .modal-program-select-indicator {
      width: 28px;
      height: 28px;
      flex: 0 0 28px;
      display: grid;
      place-items: center;
      color: transparent;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 50%;
    }

    .modal-program-card.selected .modal-program-select-indicator {
      color: #fff;
      border-color: transparent;
      background: linear-gradient(145deg, #8064ef, #503bc3);
    }

    .program-empty-result {
      padding: 30px 18px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      border: 1px dashed rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.018);
    }

    .program-empty-result strong {
      color: #fff;
      font-size: 12px;
    }

    .program-empty-result span {
      margin-top: 5px;
      color: rgba(255, 255, 255, 0.4);
      font-size: 9px;
    }

    .program-empty-result button {
      margin-top: 13px;
      padding: 9px 13px;
      color: #d7ceff;
      border: 1px solid rgba(128, 99, 235, 0.2);
      border-radius: 9px;
      background: rgba(128, 99, 235, 0.11);
      cursor: pointer;
    }

    @media (max-width: 640px) {
      .program-filter-grid {
        grid-template-columns: 1fr;
      }

      .modal-program-results {
        max-height: 300px;
      }
    }
  `;

  document.head.appendChild(style);
}

function escapeHtml(value) {
  const container = document.createElement("div");
  container.textContent = String(value || "");
  return container.innerHTML;
}