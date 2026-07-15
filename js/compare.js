"use strict";

const MAX_COMPARE_ITEMS = 3;
const COMPARE_STORAGE_KEY = "studienpilot_compare_selection";

let selectedProgramIds = loadCompareSelection();

const searchInput = document.getElementById("compareSearchInput");
const universityFilter = document.getElementById("compareUniversityFilter");
const languageFilter = document.getElementById("compareLanguageFilter");
const subjectFilter = document.getElementById("compareSubjectFilter");

const programList = document.getElementById("compareProgramList");
const resultCount = document.getElementById("compareResultCount");
const selectionCount = document.getElementById("compareSelectionCount");

const emptyState = document.getElementById("compareEmptyState");
const tableWrapper = document.getElementById("compareTableWrapper");
const programHeaderGrid = document.getElementById("compareProgramHeaderGrid");
const compareTable = document.getElementById("compareTable");
const clearButton = document.getElementById("clearComparisonButton");

document.addEventListener("DOMContentLoaded", () => {
  initializeComparePage();
});

function initializeComparePage() {
  populateFilters();
  bindCompareEvents();
  renderProgramList();
  renderComparison();
}

function bindCompareEvents() {
  [searchInput, universityFilter, languageFilter, subjectFilter]
    .filter(Boolean)
    .forEach((element) => {
      element.addEventListener("input", renderProgramList);
      element.addEventListener("change", renderProgramList);
    });

  clearButton?.addEventListener("click", () => {
    selectedProgramIds = [];
    saveCompareSelection();
    renderProgramList();
    renderComparison();
  });
}

function populateFilters() {
  if (universityFilter) {
    universityFilter.innerHTML = `
      <option value="all">Alle Universitäten</option>
      ${TU9_UNIVERSITIES.map((university) => `
        <option value="${escapeHtml(university.id)}">
          ${escapeHtml(university.shortName)}
        </option>
      `).join("")}
    `;
  }

  if (subjectFilter) {
    const subjects = [...new Set(
      getAllPrograms()
        .map((program) => program.subjectArea)
        .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "de"));

    subjectFilter.innerHTML = `
      <option value="all">Alle Fachbereiche</option>
      ${subjects.map((subject) => `
        <option value="${escapeHtml(subject)}">
          ${escapeHtml(subject)}
        </option>
      `).join("")}
    `;
  }
}

function getFilteredPrograms() {
  const search = normalizeText(searchInput?.value);
  const universityId = universityFilter?.value || "all";
  const language = normalizeText(languageFilter?.value || "all");
  const subject = subjectFilter?.value || "all";

  return getAllPrograms().filter((program) => {
    const matchesSearch =
      !search ||
      [
        program.name,
        program.plainName,
        program.subjectArea,
        program.universityName,
        program.universityShortName,
        program.city
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("de-DE")
        .includes(search);

    const matchesUniversity =
      universityId === "all" ||
      program.universityId === universityId;

    const programLanguages = Array.isArray(program.languages)
      ? program.languages
      : [program.language];

    const matchesLanguage =
      language === "all" ||
      programLanguages.some((item) =>
        normalizeText(item).includes(language)
      );

    const matchesSubject =
      subject === "all" ||
      program.subjectArea === subject;

    return (
      matchesSearch &&
      matchesUniversity &&
      matchesLanguage &&
      matchesSubject
    );
  });
}

function renderProgramList() {
  if (!programList) return;

  const programs = getFilteredPrograms();

  resultCount.textContent =
    `${programs.length} ${programs.length === 1 ? "Programm" : "Programme"}`;

  selectionCount.textContent =
    `${selectedProgramIds.length} / ${MAX_COMPARE_ITEMS} ausgewählt`;

  if (programs.length === 0) {
    programList.innerHTML = `
      <div class="compare-no-results">
        Keine passenden Programme gefunden.
      </div>
    `;
    return;
  }

  programList.innerHTML = programs
    .map((program) => {
      const isSelected = selectedProgramIds.includes(program.id);
      const admissionLabel =
        typeof getAdmissionLabel === "function"
          ? getAdmissionLabel(program)
          : program.admission?.label || program.ncStatus || "Status prüfen";

      const languages = Array.isArray(program.languages)
        ? program.languages.join(" / ")
        : program.language || "Nicht angegeben";

      return `
        <button
          type="button"
          class="compare-program-option ${isSelected ? "selected" : ""}"
          data-program-id="${escapeHtml(program.id)}"
        >
          <span class="compare-program-check">
            ${isSelected ? "✓" : "+"}
          </span>

          <span class="compare-program-option-main">
            <small>
              ${escapeHtml(program.universityShortName)}
              ·
              ${escapeHtml(program.city)}
            </small>

            <strong>
              ${escapeHtml(program.name)}
            </strong>

            <span>
              ${escapeHtml(program.subjectArea || "Fachbereich offen")}
            </span>
          </span>

          <span class="compare-program-option-meta">
            <small>${escapeHtml(languages)}</small>
            <em>${escapeHtml(admissionLabel)}</em>
          </span>
        </button>
      `;
    })
    .join("");

  programList
    .querySelectorAll("[data-program-id]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        toggleProgramSelection(button.dataset.programId);
      });
    });
}

function toggleProgramSelection(programId) {
  if (selectedProgramIds.includes(programId)) {
    selectedProgramIds = selectedProgramIds.filter(
      (id) => id !== programId
    );
  } else {
    if (selectedProgramIds.length >= MAX_COMPARE_ITEMS) {
      window.alert(
        "Du kannst maximal drei Programme gleichzeitig vergleichen."
      );
      return;
    }

    selectedProgramIds.push(programId);
  }

  saveCompareSelection();
  renderProgramList();
  renderComparison();
}

function renderComparison() {
  const selectedPrograms = selectedProgramIds
    .map((programId) =>
      getAllPrograms().find((program) => program.id === programId)
    )
    .filter(Boolean);

  selectedProgramIds = selectedPrograms.map((program) => program.id);
  saveCompareSelection();

  if (selectedPrograms.length === 0) {
    emptyState.hidden = false;
    tableWrapper.hidden = true;
    programHeaderGrid.innerHTML = "";
    compareTable.innerHTML = "";
    return;
  }

  emptyState.hidden = true;
  tableWrapper.hidden = false;

  tableWrapper.style.setProperty(
    "--compare-columns",
    selectedPrograms.length
  );

  renderComparisonHeaders(selectedPrograms);
  renderComparisonRows(selectedPrograms);
}

function renderComparisonHeaders(programs) {
  programHeaderGrid.innerHTML = programs
    .map((program) => {
      const university = getUniversityById(program.universityId);

      return `
        <article class="compare-selected-program-card">

          <button
            type="button"
            class="compare-remove-program"
            data-remove-program="${escapeHtml(program.id)}"
            aria-label="Programm entfernen"
          >
            ×
          </button>

          <span>
            ${escapeHtml(university?.city || program.city || "")}
          </span>

          <strong>
            ${escapeHtml(university?.shortName || program.universityShortName)}
          </strong>

          <h3>
            ${escapeHtml(program.name)}
          </h3>

          <small>
            ${escapeHtml(program.degree || "")}
          </small>

        </article>
      `;
    })
    .join("");

  programHeaderGrid
    .querySelectorAll("[data-remove-program]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        toggleProgramSelection(button.dataset.removeProgram);
      });
    });
}

function renderComparisonRows(programs) {
  const rows = [
    {
      label: "Fachbereich",
      value: (program) => program.subjectArea || "Nicht angegeben"
    },
    {
      label: "Abschluss",
      value: (program) => program.degree || "Bachelor"
    },
    {
      label: "Regelstudienzeit",
      value: (program) =>
        program.durationSemesters
          ? `${program.durationSemesters} Semester`
          : "Noch zu prüfen"
    },
    {
      label: "ECTS",
      value: (program) =>
        program.ects ? `${program.ects} ECTS` : "Noch zu prüfen"
    },
    {
      label: "Sprache",
      value: (program) =>
        Array.isArray(program.languages)
          ? program.languages.join(" / ")
          : program.language || "Noch zu prüfen"
    },
    {
      label: "Studienbeginn",
      value: (program) =>
        formatStartSemesters(program.startSemesters)
    },
    {
      label: "Zulassungsart",
      value: (program) =>
        typeof getAdmissionLabel === "function"
          ? getAdmissionLabel(program)
          : program.admission?.label ||
            program.ncStatus ||
            "Noch zu prüfen"
    },
    {
      label: "Bewerbungsportal",
      value: (program) =>
        program.applicationType ||
        program.applicationRoutes?.default?.portal ||
        "Noch zu prüfen"
    },
    {
      label: "VPD",
      value: (program) =>
        program.requirements?.vpdRequired ? "Erforderlich" : "Nicht hinterlegt"
    },
    {
      label: "Eignungsverfahren",
      value: (program) =>
        program.requirements?.aptitudeTest ? "Ja / prüfen" : "Nicht hinterlegt"
    },
    {
      label: "Bewerbungsfrist",
      value: (program) =>
        formatSafeDate(program.deadline)
    },
    {
      label: "Datenstatus",
      value: (program) =>
        program.verification?.status === "official"
          ? "Offiziell geprüft"
          : "Prüfung ausstehend"
    }
  ];

  compareTable.innerHTML = rows
    .map((row) => `
      <div class="compare-table-row">

        <div class="compare-table-label">
          ${escapeHtml(row.label)}
        </div>

        ${programs.map((program) => `
          <div class="compare-table-value">
            ${escapeHtml(row.value(program))}
          </div>
        `).join("")}

      </div>
    `)
    .join("");
}

function formatStartSemesters(startSemesters) {
  if (!Array.isArray(startSemesters) || startSemesters.length === 0) {
    return "Noch zu prüfen";
  }

  return startSemesters
    .map((semester) => {
      const normalized = normalizeText(semester);

      if (normalized.includes("winter")) {
        return "Wintersemester";
      }

      if (normalized.includes("summer") || normalized.includes("sommer")) {
        return "Sommersemester";
      }

      return semester;
    })
    .join(" / ");
}

function formatSafeDate(dateString) {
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

function loadCompareSelection() {
  try {
    const stored = localStorage.getItem(COMPARE_STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];

    return Array.isArray(parsed)
      ? parsed.slice(0, MAX_COMPARE_ITEMS)
      : [];
  } catch (error) {
    console.error("Vergleichsauswahl konnte nicht geladen werden:", error);
    return [];
  }
}

function saveCompareSelection() {
  try {
    localStorage.setItem(
      COMPARE_STORAGE_KEY,
      JSON.stringify(selectedProgramIds)
    );
  } catch (error) {
    console.error("Vergleichsauswahl konnte nicht gespeichert werden:", error);
  }
}

function normalizeText(value) {
  return String(value || "")
    .trim()
    .toLocaleLowerCase("de-DE");
}

function escapeHtml(value) {
  const container = document.createElement("div");
  container.textContent = String(value || "");
  return container.innerHTML;
}
