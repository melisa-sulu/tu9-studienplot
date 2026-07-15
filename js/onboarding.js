"use strict";

const onboardingParams = new URLSearchParams(window.location.search);
const onboardingUniversityId = onboardingParams.get("university");
const onboardingProgramId = onboardingParams.get("program");

const TOTAL_STEPS = 8;

let currentStep = 1;
let profile = getUserProfile();

const steps = document.querySelectorAll(".form-step");
const navigationItems = document.querySelectorAll(".step-nav-item");

const stepLabel = document.getElementById("stepLabel");
const progressValue = document.getElementById("progressValue");

const backButton = document.getElementById("backButton");
const nextButton = document.getElementById("nextButton");

const previousStudyDetails = document.getElementById(
  "previousStudyDetails"
);

function getInputElements() {
  return document.querySelectorAll(
    "input[id], select[id], textarea[id]"
  );
}

function restoreInputs() {
  getInputElements().forEach((element) => {
    if (
      Object.prototype.hasOwnProperty.call(
        profile,
        element.id
      )
    ) {
      element.value = profile[element.id];
    }
  });

  document.querySelectorAll(".choice-card").forEach((card) => {
    const field = card.dataset.field;
    const value = card.dataset.value;

    if (profile[field] === value) {
      card.classList.add("selected");
    }
  });

  updatePreviousStudyVisibility();
}

function saveInputValue(event) {
  const element = event.target;

  profile[element.id] = element.value;
  saveUserProfile(profile);
}

function handleChoiceCard(card) {
  const field = card.dataset.field;
  const value = card.dataset.value;

  document
    .querySelectorAll(
      `.choice-card[data-field="${field}"]`
    )
    .forEach((item) => {
      item.classList.remove("selected");
    });

  card.classList.add("selected");

  profile[field] = value;
  saveUserProfile(profile);

  if (field === "previousStudy") {
    updatePreviousStudyVisibility();
  }
}

function updatePreviousStudyVisibility() {
  if (!previousStudyDetails) {
    return;
  }

  previousStudyDetails.classList.toggle(
    "hidden-card",
    profile.previousStudy !== "yes"
  );
}

function collectAllValues() {
  getInputElements().forEach((element) => {
    profile[element.id] = element.value;
  });

  profile.profileCompleted = currentStep === TOTAL_STEPS;
  profile.updatedAt = new Date().toISOString();

  saveUserProfile(profile);
}

function buildProfileSummary() {
  const summary = document.getElementById("profileSummary");

  if (!summary) {
    return;
  }

  const fullName =
    [profile.firstName, profile.lastName]
      .filter(Boolean)
      .join(" ") || "Nicht angegeben";

  const previousStudyText =
    profile.previousStudy === "yes"
      ? `${profile.previousProgram || "Studiengang nicht angegeben"}`
      : "Keine früheren Studienzeiten";

  summary.innerHTML = `
    <article class="summary-card">
      <span>Persönliche Angaben</span>
      <strong>${escapeHtml(fullName)}</strong>
      <small>${escapeHtml(profile.email || "Keine E-Mail angegeben")}</small>
    </article>

    <article class="summary-card">
      <span>Staatsangehörigkeit</span>
      <strong>${escapeHtml(profile.citizenshipGroup || "Nicht angegeben")}</strong>
      <small>${escapeHtml(profile.citizenshipCountry || "")}</small>
    </article>

    <article class="summary-card">
      <span>Schulabschluss</span>
      <strong>${escapeHtml(profile.schoolType || "Nicht angegeben")}</strong>
      <small>${escapeHtml(profile.schoolCountry || "")}</small>
    </article>

    <article class="summary-card">
      <span>Bisheriges Studium</span>
      <strong>${escapeHtml(previousStudyText)}</strong>
      <small>${escapeHtml(profile.previousUniversity || "")}</small>
    </article>

    <article class="summary-card">
      <span>Deutschkenntnisse</span>
      <strong>${escapeHtml(profile.germanCertificate || "Nicht angegeben")}</strong>
      <small>${escapeHtml(profile.germanCertificateLevel || "")}</small>
    </article>

    <article class="summary-card">
      <span>Zielsemester</span>
      <strong>${escapeHtml(profile.targetSemester || "Nicht angegeben")}</strong>
      <small>Bachelor · 1. Fachsemester</small>
    </article>
  `;
}

function escapeHtml(value) {
  const container = document.createElement("div");
  container.textContent = String(value || "");
  return container.innerHTML;
}

function showStep(stepNumber) {
  currentStep = Math.min(
    Math.max(stepNumber, 1),
    TOTAL_STEPS
  );

  steps.forEach((step) => {
    const isActive =
      Number(step.dataset.step) === currentStep;

    step.classList.toggle("active", isActive);
  });

  navigationItems.forEach((item) => {
    const itemStep = Number(item.dataset.stepTarget);

    item.classList.toggle(
      "active",
      itemStep === currentStep
    );

    item.classList.toggle(
      "completed",
      itemStep < currentStep
    );
  });

  stepLabel.textContent =
    `Schritt ${currentStep} von ${TOTAL_STEPS}`;

  progressValue.style.width =
    `${(currentStep / TOTAL_STEPS) * 100}%`;

  backButton.disabled = currentStep === 1;

  nextButton.textContent =
    currentStep === TOTAL_STEPS
      ? "Zum Dashboard →"
      : "Weiter →";

  if (currentStep === TOTAL_STEPS) {
    collectAllValues();
    buildProfileSummary();
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function goToNextStep() {
  collectAllValues();

  if (currentStep === TOTAL_STEPS) {
    profile.profileCompleted = true;
    profile.completedAt = new Date().toISOString();

    saveUserProfile(profile);

    const dashboardParams = new URLSearchParams();
    if (onboardingUniversityId) dashboardParams.set("newApplication", onboardingUniversityId);
    if (onboardingProgramId) dashboardParams.set("program", onboardingProgramId);
    const suffix = dashboardParams.toString();
    window.location.href = suffix ? `dashboard.html?${suffix}` : "dashboard.html";
    return;
  }

  showStep(currentStep + 1);
}

function goToPreviousStep() {
  collectAllValues();
  showStep(currentStep - 1);
}

getInputElements().forEach((element) => {
  element.addEventListener("input", saveInputValue);
  element.addEventListener("change", saveInputValue);
});

document.querySelectorAll(".choice-card").forEach((card) => {
  card.addEventListener("click", () => {
    handleChoiceCard(card);
  });
});

navigationItems.forEach((item) => {
  item.addEventListener("click", () => {
    const targetStep = Number(item.dataset.stepTarget);

    collectAllValues();
    showStep(targetStep);
  });
});

backButton.addEventListener("click", goToPreviousStep);
nextButton.addEventListener("click", goToNextStep);

restoreInputs();
showStep(1);