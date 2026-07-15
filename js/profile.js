"use strict";

let profile = {};
let dirty = false;

const PERSONAL_FIELDS = [
  "firstName","lastName","email","birthDate",
  "citizenshipGroup","citizenshipCountry","residenceCountry"
];

const EDUCATION_FIELDS = [
  "schoolCountry","schoolType","schoolStatus",
  "graduationYear","finalGrade","germanGrade",
  "previousStudy","universityCountry","previousUniversity",
  "previousProgram","studySemesters","lostExamRight",
  "transcriptAvailable","exmatriculationAvailable"
];

const LANGUAGE_FIELDS = [
  "germanCertificate","germanCertificateLevel",
  "germanCertificateStatus","targetSemester"
];

document.addEventListener("DOMContentLoaded", initProfile);

function initProfile() {
  profile = typeof getUserProfile === "function" ? (getUserProfile() || {}) : {};
  restoreInputs();
  bindEvents();
  updatePreviousStudy();
  renderAll();
}

function fields() {
  return document.querySelectorAll("#profileForm input[id], #profileForm select[id]");
}

function restoreInputs() {
  fields().forEach((input) => {
    if (profile[input.id] !== undefined) input.value = profile[input.id] ?? "";
  });
}

function bindEvents() {
  fields().forEach((input) => {
    input.addEventListener("input", handleInput);
    input.addEventListener("change", handleInput);
  });

  ["saveProfileTop","saveProfileBottom"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", saveProfile);
  });

  document.getElementById("profileSearch")?.addEventListener("input", (event) => {
    const query = event.target.value.trim().toLocaleLowerCase("de-DE");
    document.querySelectorAll(".profile-form-grid label").forEach((label) => {
      label.style.display = !query || label.textContent.toLocaleLowerCase("de-DE").includes(query) ? "" : "none";
    });
  });
}

function handleInput(event) {
  profile[event.target.id] = event.target.value;
  dirty = true;
  if (event.target.id === "previousStudy") updatePreviousStudy();
  document.getElementById("profileSaveStatus").textContent = "Ungespeicherte Änderungen";
  document.getElementById("profileSaveStatus").classList.remove("profile-save-success");
  renderAll();
}

function updatePreviousStudy() {
  document.getElementById("previousStudyDetails")?.classList.toggle("hidden", profile.previousStudy !== "yes");
}

function complete(field) {
  return profile[field] !== undefined && profile[field] !== null && String(profile[field]).trim() !== "";
}

function score(fieldList) {
  const filtered = fieldList.filter((field) => {
    if (["universityCountry","previousUniversity","previousProgram","studySemesters","lostExamRight","transcriptAvailable","exmatriculationAvailable"].includes(field)) {
      return profile.previousStudy === "yes";
    }
    return true;
  });
  if (!filtered.length) return 100;
  return Math.round(filtered.filter(complete).length / filtered.length * 100);
}

function overallScore() {
  const required = [
    "firstName","lastName","citizenshipGroup","citizenshipCountry",
    "schoolCountry","schoolType","schoolStatus","graduationYear",
    "previousStudy","germanCertificate","germanCertificateStatus","targetSemester"
  ];
  if (profile.previousStudy === "yes") {
    required.push("universityCountry","previousUniversity","previousProgram","studySemesters","lostExamRight","transcriptAvailable","exmatriculationAvailable");
  }
  return Math.round(required.filter(complete).length / required.length * 100);
}

function renderAll() {
  const overall = overallScore();
  setText("profileScoreValue", `${overall}%`);
  setText("personalScore", `${score(PERSONAL_FIELDS)}%`);
  setText("educationScore", `${score(EDUCATION_FIELDS)}%`);
  setText("languageScore", `${score(LANGUAGE_FIELDS)}%`);
  document.getElementById("profileScoreCircle")?.style.setProperty("--progress", overall);

  let label = "Profil ergänzen";
  let message = "Mehrere wichtige Angaben fehlen noch.";
  if (overall >= 90) { label = "Sehr vollständig"; message = "Dein Profil ist für Analysen gut vorbereitet."; }
  else if (overall >= 70) { label = "Gute Ausgangslage"; message = "Einige Angaben können noch ergänzt werden."; }
  else if (overall >= 45) { label = "Weitere Angaben nötig"; message = "Ergänze Bildung, Sprache und Studienziel."; }

  setText("profileScoreLabel", label);
  setText("profileScoreText", message);

  const first = String(profile.firstName || "Profil").trim();
  const last = String(profile.lastName || "").trim();
  const full = [first,last].filter(Boolean).join(" ");
  const initial = first.charAt(0).toUpperCase() || "P";
  setText("sidebarUserName", full);
  setText("topbarUserName", first);
  setText("sidebarAvatar", initial);
  setText("topbarAvatar", initial);
  setText("sidebarProfileStatus", `${overall}% vollständig`);

  renderDocuments();
}

function renderDocuments() {
  const stored = typeof getDocuments === "function" ? getDocuments() : {};
  const docs = [
    ["passport","Reisepass / Ausweis", stored.passport || "missing","Dokumentenstatus"],
    ["hzb","Hochschulzugangsberechtigung", stored.hzb || (profile.schoolType ? "available" : "missing"),"Schulabschluss"],
    ["language","Deutschnachweis", stored.language || profile.germanCertificateStatus || "missing", profile.germanCertificate || "Kein Zertifikat"]
  ];

  if (profile.previousStudy === "yes") {
    docs.push(
      ["transcript","Transcript",stored.transcript || profile.transcriptAvailable || "missing","Vorstudium"],
      ["previousStudy","Exmatrikulationsnachweis",stored.previousStudy || profile.exmatriculationAvailable || "missing","Vorstudium"],
      ["examRight","Prüfungsanspruch",stored.examRight || (profile.lostExamRight === "no" ? "available" : "missing"),"Prüfungsamt"]
    );
  }

  document.getElementById("profileDocumentList").innerHTML = docs.map(([id,label,status,source]) => `
    <article class="profile-document-item">
      <div><strong>${escapeHtml(label)}</strong><small>${escapeHtml(source)}</small></div>
      <span class="profile-document-status ${escapeHtml(status)}">${escapeHtml(statusLabel(status))}</span>
    </article>
  `).join("");
}

function statusLabel(status) {
  return {
    missing:"Fehlt",pending:"Ausstehend",requested:"Angefordert",
    planned:"Geplant",available:"Vorhanden",received:"Erhalten",
    uploaded:"Hochgeladen",verified:"Verifiziert"
  }[status] || status;
}

function saveProfile() {
  profile.updatedAt = new Date().toISOString();
  profile.profileCompleted = overallScore() >= 90;
  const ok = typeof saveUserProfile === "function" ? saveUserProfile(profile) : false;
  if (!ok) {
    setText("profileSaveStatus","Profil konnte nicht gespeichert werden");
    return;
  }
  dirty = false;
  const status = document.getElementById("profileSaveStatus");
  status.textContent = "Profil erfolgreich gespeichert";
  status.classList.add("profile-save-success");
}

function setText(id,value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = String(value ?? "");
  return div.innerHTML;
}
