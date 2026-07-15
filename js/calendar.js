"use strict";

const DEADLINE_STORAGE_KEY =
  "studienpilot_manual_deadlines_v0_9_8";

let deadlineFilter = "all";
let deadlineSearch = "";
let deadlineMonth = "";

document.addEventListener(
  "DOMContentLoaded",
  initDeadlineCenter
);

function initDeadlineCenter() {
  populateApplicationSelect();
  bindDeadlineEvents();
  renderDeadlineCenter();
}

function getManualDeadlines() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(DEADLINE_STORAGE_KEY) ||
      "[]"
    );

    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveManualDeadlines(items) {
  localStorage.setItem(
    DEADLINE_STORAGE_KEY,
    JSON.stringify(items)
  );
}

function getApplicationsSafe() {
  return typeof getApplications === "function"
    ? getApplications()
    : [];
}

function resolveAutomaticDeadlines() {
  const profile =
    typeof getUserProfile === "function"
      ? getUserProfile()
      : {};

  return getApplicationsSafe()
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

      let deadline = null;

      if (typeof resolveDeadline === "function") {
        deadline = resolveDeadline(
          program,
          profile,
          application
        )?.end;
      }

      deadline = deadline || program.deadline;

      if (!deadline) {
        return {
          id: `automatic-open-${application.id}`,
          title: `${university.shortName}: Frist offiziell prüfen`,
          date: null,
          category: "application",
          applicationId: application.id,
          note:
            "Für diesen Studiengang ist noch keine verifizierte Frist hinterlegt.",
          completed: false,
          automatic: true,
          university,
          program
        };
      }

      return {
        id: `automatic-${application.id}`,
        title: `${university.shortName}: Bewerbungsfrist`,
        date: deadline,
        category: "application",
        applicationId: application.id,
        note: program.name,
        completed: false,
        automatic: true,
        university,
        program
      };
    })
    .filter(Boolean);
}

function allDeadlines() {
  const manual = getManualDeadlines();
  const automatic = resolveAutomaticDeadlines();

  return [...manual, ...automatic].map((item) => ({
    ...item,
    daysRemaining: calculateDaysRemaining(item.date)
  }));
}

function calculateDaysRemaining(dateString) {
  if (!dateString) {
    return Number.POSITIVE_INFINITY;
  }

  const date = new Date(`${dateString}T23:59:59`);

  if (Number.isNaN(date.getTime())) {
    return Number.POSITIVE_INFINITY;
  }

  return Math.ceil(
    (date.getTime() - Date.now()) /
    86400000
  );
}

function filteredDeadlines() {
  return allDeadlines()
    .filter((item) => {
      const searchText = [
        item.title,
        item.note,
        item.university?.name,
        item.program?.name
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("de-DE");

      if (
        deadlineSearch &&
        !searchText.includes(deadlineSearch)
      ) {
        return false;
      }

      if (
        deadlineMonth &&
        item.date &&
        !item.date.startsWith(deadlineMonth)
      ) {
        return false;
      }

      if (
        deadlineMonth &&
        !item.date
      ) {
        return false;
      }

      if (
        deadlineFilter === "completed" &&
        !item.completed
      ) {
        return false;
      }

      if (
        deadlineFilter === "upcoming" &&
        (
          item.completed ||
          !Number.isFinite(item.daysRemaining) ||
          item.daysRemaining < 0
        )
      ) {
        return false;
      }

      if (
        deadlineFilter === "urgent" &&
        (
          item.completed ||
          !Number.isFinite(item.daysRemaining) ||
          item.daysRemaining < 0 ||
          item.daysRemaining > 7
        )
      ) {
        return false;
      }

      return true;
    })
    .sort((first, second) => {
      if (!first.date && !second.date) {
        return first.title.localeCompare(
          second.title,
          "de"
        );
      }

      if (!first.date) return 1;
      if (!second.date) return -1;

      return first.date.localeCompare(
        second.date
      );
    });
}

function bindDeadlineEvents() {
  document
    .getElementById("openDeadlineModal")
    ?.addEventListener(
      "click",
      openDeadlineModal
    );

  document
    .querySelectorAll(
      "[data-close-deadline-modal]"
    )
    .forEach((element) => {
      element.addEventListener(
        "click",
        closeDeadlineModal
      );
    });

  document
    .getElementById("deadlineForm")
    ?.addEventListener(
      "submit",
      createDeadline
    );

  document
    .querySelectorAll(".deadline-filter")
    .forEach((button) => {
      button.addEventListener("click", () => {
        document
          .querySelectorAll(".deadline-filter")
          .forEach((item) =>
            item.classList.remove("active")
          );

        button.classList.add("active");
        deadlineFilter = button.dataset.filter;
        renderDeadlineCenter();
      });
    });

  document
    .getElementById("deadlineMonthFilter")
    ?.addEventListener("change", (event) => {
      deadlineMonth = event.target.value;
      renderDeadlineCenter();
    });

  document
    .getElementById("deadlineGlobalSearch")
    ?.addEventListener("input", (event) => {
      deadlineSearch = event.target.value
        .trim()
        .toLocaleLowerCase("de-DE");

      renderDeadlineCenter();
    });

  document
    .getElementById("deadlineTimeline")
    ?.addEventListener(
      "click",
      handleTimelineAction
    );
}

function populateApplicationSelect() {
  const select = document.getElementById(
    "deadlineApplication"
  );

  if (!select) return;

  const options = getApplicationsSafe()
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

      return `
        <option value="${escapeDeadlineHtml(
          application.id
        )}">
          ${escapeDeadlineHtml(
            university.shortName
          )} · ${escapeDeadlineHtml(
            program.plainName || program.name
          )}
        </option>
      `;
    })
    .join("");

  select.innerHTML =
    '<option value="">Keine Bewerbung</option>' +
    options;
}

function openDeadlineModal() {
  const modal = document.getElementById(
    "deadlineModal"
  );

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");

  document.body.classList.add("modal-open");
}

function closeDeadlineModal() {
  const modal = document.getElementById(
    "deadlineModal"
  );

  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");

  document.body.classList.remove("modal-open");
}

function createDeadline(event) {
  event.preventDefault();

  const title = document
    .getElementById("deadlineTitle")
    .value
    .trim();

  const date = document
    .getElementById("deadlineDate")
    .value;

  if (!title || !date) {
    return;
  }

  const deadlines = getManualDeadlines();

  deadlines.push({
    id: createDeadlineId(),
    title,
    date,
    category:
      document.getElementById(
        "deadlineCategory"
      ).value,
    applicationId:
      document.getElementById(
        "deadlineApplication"
      ).value,
    note:
      document.getElementById(
        "deadlineNote"
      ).value.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
    automatic: false
  });

  saveManualDeadlines(deadlines);

  event.target.reset();
  closeDeadlineModal();
  renderDeadlineCenter();
}

function handleTimelineAction(event) {
  const button = event.target.closest(
    "[data-deadline-action]"
  );

  if (!button) {
    return;
  }

  const id = button.dataset.deadlineId;
  const action =
    button.dataset.deadlineAction;

  if (action === "complete") {
    toggleDeadlineComplete(id);
  }

  if (action === "delete") {
    deleteDeadline(id);
  }
}

function toggleDeadlineComplete(id) {
  const deadlines = getManualDeadlines();
  const item = deadlines.find(
    (deadline) => deadline.id === id
  );

  if (!item) return;

  item.completed = !item.completed;
  saveManualDeadlines(deadlines);
  renderDeadlineCenter();
}

function deleteDeadline(id) {
  const confirmed = window.confirm(
    "Möchtest du diesen Termin löschen?"
  );

  if (!confirmed) return;

  const deadlines = getManualDeadlines()
    .filter((item) => item.id !== id);

  saveManualDeadlines(deadlines);
  renderDeadlineCenter();
}

function renderDeadlineCenter() {
  const all = allDeadlines();
  const upcoming = all.filter(
    (item) =>
      !item.completed &&
      Number.isFinite(item.daysRemaining) &&
      item.daysRemaining >= 0
  );

  const urgent = upcoming.filter(
    (item) => item.daysRemaining <= 7
  );

  const completed = all.filter(
    (item) => item.completed
  );

  setDeadlineText(
    "upcomingCount",
    upcoming.length
  );

  setDeadlineText(
    "urgentCount",
    urgent.length
  );

  setDeadlineText(
    "completedCount",
    completed.length
  );

  renderNextDeadline(upcoming);
  renderTimeline();
  renderApplicationDeadlines();
  renderSidebarInformation(all);
}

function renderNextDeadline(upcoming) {
  const container = document.getElementById(
    "nextDeadlineCardContent"
  );

  if (!upcoming.length) {
    container.innerHTML = `
      <h2>Noch kein Termin</h2>
      <p>Füge eine Frist hinzu oder ergänze eine Bewerbung.</p>
    `;
    return;
  }

  const next = [...upcoming].sort(
    (first, second) =>
      first.daysRemaining - second.daysRemaining
  )[0];

  container.innerHTML = `
    <h2>${escapeDeadlineHtml(next.title)}</h2>

    <p>
      <span data-live-deadline="${escapeDeadlineHtml(next.date)}">
        ${
          next.daysRemaining === 0
            ? "Heute fällig"
            : `${next.daysRemaining} Tage verbleibend`
        }
      </span>
    </p>

    <div class="next-deadline-meta">
      <span>${escapeDeadlineHtml(
        formatDeadlineDate(next.date)
      )}</span>

      <span>${escapeDeadlineHtml(
        categoryLabel(next.category)
      )}</span>
    </div>
  `;
}

function renderTimeline() {
  const items = filteredDeadlines();
  const container = document.getElementById(
    "deadlineTimeline"
  );

  setDeadlineText(
    "deadlineResultCount",
    items.length
  );

  if (!items.length) {
    container.innerHTML =
      '<div class="deadline-empty-state">Keine Termine entsprechen der aktuellen Auswahl.</div>';
    return;
  }

  container.innerHTML = items
    .map((item) => {
      const urgent =
        !item.completed &&
        Number.isFinite(item.daysRemaining) &&
        item.daysRemaining >= 0 &&
        item.daysRemaining <= 7;

      return `
        <article class="deadline-timeline-item ${
          urgent ? "urgent" : ""
        } ${item.completed ? "completed" : ""}">

          <div class="deadline-date-box">
            <strong>${
              item.date
                ? getDeadlineDay(item.date)
                : "?"
            }</strong>

            <span>${
              item.date
                ? getDeadlineMonth(item.date)
                : "offen"
            }</span>
          </div>

          <div class="deadline-item-copy">
            <strong>${escapeDeadlineHtml(
              item.title
            )}</strong>

            <p>${escapeDeadlineHtml(
              deadlineDescription(item)
            )}</p>

            <div class="deadline-item-tags">
              <span class="deadline-item-tag">
                ${escapeDeadlineHtml(
                  categoryLabel(item.category)
                )}
              </span>

              ${
                item.automatic
                  ? '<span class="deadline-item-tag">Automatisch</span>'
                  : '<span class="deadline-item-tag">Manuell</span>'
              }

              ${
                Number.isFinite(item.daysRemaining)
                  ? `<span class="deadline-item-tag" data-live-deadline="${escapeDeadlineHtml(item.date)}">${deadlineTimeLabel(
                      item.daysRemaining
                    )}</span>`
                  : '<span class="deadline-item-tag">Offiziell prüfen</span>'
              }
            </div>
          </div>

          <div class="deadline-item-actions">
            ${
              !item.automatic
                ? `
                  <button
                    type="button"
                    class="deadline-action-button complete"
                    data-deadline-action="complete"
                    data-deadline-id="${escapeDeadlineHtml(
                      item.id
                    )}"
                  >
                    ${
                      item.completed
                        ? "Öffnen"
                        : "Erledigt"
                    }
                  </button>

                  <button
                    type="button"
                    class="deadline-action-button delete"
                    data-deadline-action="delete"
                    data-deadline-id="${escapeDeadlineHtml(
                      item.id
                    )}"
                  >
                    Löschen
                  </button>
                `
                : ""
            }
          </div>

        </article>
      `;
    })
    .join("");
}

function renderApplicationDeadlines() {
  const container = document.getElementById(
    "applicationDeadlineList"
  );

  const applications = getApplicationsSafe();

  if (!applications.length) {
    container.innerHTML =
      '<div class="deadline-empty-state">Noch keine Bewerbung gespeichert.</div>';
    return;
  }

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

      const related = allDeadlines()
        .filter(
          (item) =>
            item.applicationId === application.id
        )
        .sort((first, second) => {
          if (!first.date) return 1;
          if (!second.date) return -1;
          return first.date.localeCompare(second.date);
        });

      const next = related.find(
        (item) =>
          !item.completed &&
          (
            !Number.isFinite(item.daysRemaining) ||
            item.daysRemaining >= 0
          )
      );

      return `
        <article class="application-deadline-card">
          <strong>
            ${escapeDeadlineHtml(
              university.shortName
            )} · ${escapeDeadlineHtml(
              program.plainName || program.name
            )}
          </strong>

          <p>
            ${
              next
                ? escapeDeadlineHtml(next.title)
                : "Keine offene Frist"
            }
          </p>

          <span>
            ${
              next?.date
                ? `${escapeDeadlineHtml(formatDeadlineDate(next.date))}<small data-live-deadline="${escapeDeadlineHtml(next.date)}"></small>`
                : "Offiziell prüfen"
            }
          </span>
        </article>
      `;
    })
    .join("");
}

function renderSidebarInformation(items) {
  const urgentCount = items.filter(
    (item) =>
      !item.completed &&
      Number.isFinite(item.daysRemaining) &&
      item.daysRemaining >= 0 &&
      item.daysRemaining <= 7
  ).length;

  const applicationCount =
    getApplicationsSafe().length;

  setDeadlineText(
    "sidebarApplicationCount",
    applicationCount
  );

  const documentCount =
    document.getElementById(
      "sidebarDocumentCount"
    );

  if (
    documentCount &&
    urgentCount > 0
  ) {
    documentCount.title =
      `${urgentCount} dringende Fristen`;
  }
}

function deadlineDescription(item) {
  const pieces = [];

  if (item.university?.shortName) {
    pieces.push(item.university.shortName);
  }

  if (item.program?.name) {
    pieces.push(item.program.name);
  }

  if (item.note) {
    pieces.push(item.note);
  }

  return pieces.join(" · ") ||
    "Persönlich eingetragener Termin";
}

function categoryLabel(category) {
  return {
    application: "Bewerbung",
    document: "Dokument",
    language: "Sprache",
    task: "Aufgabe"
  }[category] || "Termin";
}

function deadlineTimeLabel(days) {
  if (days < 0) {
    return "Abgelaufen";
  }

  if (days === 0) {
    return "Heute";
  }

  if (days === 1) {
    return "Morgen";
  }

  return `${days} Tage`;
}

function formatDeadlineDate(dateString) {
  if (!dateString) {
    return "Noch zu prüfen";
  }

  const date = new Date(`${dateString}T12:00:00`);

  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(date);
}

function getDeadlineDay(dateString) {
  return new Date(`${dateString}T12:00:00`)
    .getDate()
    .toString()
    .padStart(2, "0");
}

function getDeadlineMonth(dateString) {
  return new Intl.DateTimeFormat("de-DE", {
    month: "short"
  }).format(
    new Date(`${dateString}T12:00:00`)
  );
}

function createDeadlineId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `deadline-${Date.now()}-${Math.random()
    .toString(16)
    .slice(2)}`;
}

function setDeadlineText(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;
  }
}

function escapeDeadlineHtml(value) {
  const element = document.createElement("div");
  element.textContent = String(value ?? "");
  return element.innerHTML;
}
