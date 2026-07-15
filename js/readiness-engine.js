"use strict";

const READINESS_ENGINE_VERSION = "0.8.0";


const READINESS_DOCUMENT_ID_MAP = Object.freeze({
  "identity-document": "passport",
  "school-certificate": "hzb",
  "school-certificate-translation": "translation",
  "german-language-proof": "language",
  "previous-study-transcript": "transcript",
  "exmatriculation-certificate": "previousStudy",
  "uni-assist-evaluation": "uniAssist",
  "exam-right": "examRight",
  "aptitude-procedure": "aptitude"
});

function canonicalDocumentId(documentId) {
  return READINESS_DOCUMENT_ID_MAP[documentId] || documentId;
}

const READINESS_WEIGHTS = Object.freeze({
  profile: 25,
  requirements: 35,
  documents: 25,
  deadlines: 15
});

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
}

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function profileCompletionScore(profile = {}) {
  const fields = [
    profile.firstName,
    profile.lastName,
    profile.citizenshipGroup,
    profile.schoolCountry,
    profile.schoolQualification,
    profile.previousStudy,
    profile.germanCertificate,
    profile.germanCertificateStatus,
    profile.targetSemester
  ];
  return clampScore((fields.filter(Boolean).length / fields.length) * 100);
}

function documentStatusFromStorage(documentId) {
  const canonicalId = canonicalDocumentId(documentId);

  const stored =
    (typeof getDocuments === "function" && getDocuments()) ||
    JSON.parse(
      localStorage.getItem("studienpilot_documents") ||
      "{}"
    );

  if (Array.isArray(stored)) {
    const match = stored.find(
      (item) =>
        canonicalDocumentId(item.id) === canonicalId
    );

    return match?.status || "missing";
  }

  const direct =
    stored?.[canonicalId] ??
    stored?.[documentId];

  return typeof direct === "string"
    ? direct
    : direct?.status || "missing";
}

function scoreRequirementChecks(checks = []) {
  if (!checks.length) return 0;

  const points = checks.reduce((sum, check) => {
    switch (check.status) {
      case "fulfilled":
      case "not-required":
        return sum + 1;
      case "partial":
      case "pending":
        return sum + 0.55;
      case "review":
        return sum + 0.35;
      default:
        return sum;
    }
  }, 0);

  return clampScore((points / checks.length) * 100);
}

function scoreDocuments(documents = []) {
  const required = documents.filter((item) => item.required !== false);
  if (!required.length) return 100;

  const points = required.reduce((sum, document) => {
    const status = documentStatusFromStorage(document.id);
    if (["available", "complete", "uploaded", "fulfilled", "verified"].includes(status)) return sum + 1;
    if (["pending", "requested", "received", "in-progress", "review"].includes(status)) return sum + 0.45;
    return sum;
  }, 0);

  return clampScore((points / required.length) * 100);
}

function scoreDeadline(deadlineInfo = {}) {
  if (!deadlineInfo.end) return 45;

  const deadline = new Date(`${deadlineInfo.end}T23:59:59`);
  if (Number.isNaN(deadline.getTime())) return 45;

  const days = Math.ceil((deadline.getTime() - Date.now()) / 86400000);

  if (days < 0) return 0;
  if (days <= 3) return 35;
  if (days <= 7) return 55;
  if (days <= 21) return 75;
  return 100;
}

function inferPriority(status, deadlineScore = 100) {
  if (status === "missing" || deadlineScore <= 35) return "high";
  if (["pending", "partial", "review"].includes(status) || deadlineScore <= 75) return "medium";
  return "low";
}

function buildActions(analysis, university, program) {
  const actions = [];

  analysis.requirementChecks.forEach((check) => {
    if (["fulfilled", "not-required"].includes(check.status)) return;
    actions.push({
      id: `${program.id}-${check.id}`,
      title: check.label,
      description: check.message,
      priority: inferPriority(check.status, analysis.deadlineScore),
      university: university.shortName
    });
  });

  analysis.documents.forEach((document) => {
    const status = documentStatusFromStorage(document.id);
    if (["available", "complete", "uploaded", "fulfilled"].includes(status)) return;
    actions.push({
      id: `${program.id}-document-${document.id}`,
      title: `${document.label} vorbereiten`,
      description: document.reason || "Für die Bewerbung erforderliches Dokument.",
      priority: inferPriority(status, analysis.deadlineScore),
      university: university.shortName
    });
  });

  if (analysis.deadlineScore <= 75 && analysis.deadline.end) {
    actions.push({
      id: `${program.id}-deadline`,
      title: `Frist für ${university.shortName} beachten`,
      description: `Hinterlegte Bewerbungsfrist: ${analysis.deadline.end}.`,
      priority: analysis.deadlineScore <= 35 ? "high" : "medium",
      university: university.shortName
    });
  }

  return actions;
}

function buildRisks(analysis, university, program, profile) {
  const risks = [];

  if (analysis.route.vpdRequired) {
    risks.push({
      level: "medium",
      title: `${university.shortName}: VPD`,
      description: "Der hinterlegte Bewerbungsweg verlangt eine VPD. Bearbeitungszeit früh einplanen."
    });
  }

  if (analysis.route.uniAssistRequired) {
    risks.push({
      level: "medium",
      title: `${university.shortName}: uni-assist`,
      description: "Prüfung und Weiterleitung über uni-assist können zusätzliche Zeit benötigen."
    });
  }

  if (program.requirements?.aptitudeTest || program.admission?.type === "eignungsverfahren") {
    risks.push({
      level: "medium",
      title: `${university.shortName}: EFV / Auswahlverfahren`,
      description: "Zusätzliche Kriterien, Formulare, Tests oder Gespräche können Teil des Verfahrens sein."
    });
  }

  if (profile.germanCertificateStatus === "pending") {
    risks.push({
      level: "high",
      title: "Sprachergebnis ausstehend",
      description: "Nachreichungsregel und spätesten Einreichtermin bei jeder Universität separat prüfen."
    });
  }

  if (profile.previousStudy === "yes" && profile.lostExamRight !== "no") {
    risks.push({
      level: "high",
      title: "Prüfungsanspruch ungeklärt",
      description: "Bei früherem Studium kann eine Unbedenklichkeits- oder Prüfungsanspruchserklärung erforderlich sein."
    });
  }

  if (!analysis.deadline.verified) {
    risks.push({
      level: "low",
      title: `${university.shortName}: Frist nicht verifiziert`,
      description: "Die hinterlegte Frist besitzt keinen bestätigten Verifizierungsstand."
    });
  }

  return risks;
}

function analyzeReadinessApplication(profile, application, university, program) {
  const base =
    typeof analyzeApplication === "function"
      ? analyzeApplication(profile, university, program, application)
      : {
          requirementChecks:
            typeof buildRequirementChecks === "function"
              ? buildRequirementChecks(profile, program)
              : [],
          documents:
            typeof buildBaseDocumentRequirements === "function"
              ? buildBaseDocumentRequirements(profile, program)
              : [],
          deadline:
            typeof resolveDeadline === "function"
              ? resolveDeadline(program, profile, application)
              : { end: program.deadline || null, verified: false },
          route:
            typeof resolveApplicationRoute === "function"
              ? resolveApplicationRoute(program, profile)
              : { portal: program.applicationType, vpdRequired: false, uniAssistRequired: false }
        };

  const requirementChecks = safeArray(base.requirementChecks || base.checks);
  const documents = safeArray(base.documents);
  const deadline = base.deadline || { end: null, verified: false };
  const route = base.route || {};

  const profileScore = profileCompletionScore(profile);
  const requirementsScore = scoreRequirementChecks(requirementChecks);
  const documentsScore = scoreDocuments(documents);
  const deadlineScore = scoreDeadline(deadline);

  const readiness = clampScore(
    profileScore * READINESS_WEIGHTS.profile / 100 +
    requirementsScore * READINESS_WEIGHTS.requirements / 100 +
    documentsScore * READINESS_WEIGHTS.documents / 100 +
    deadlineScore * READINESS_WEIGHTS.deadlines / 100
  );

  const analysis = {
    profileScore,
    requirementsScore,
    documentsScore,
    deadlineScore,
    readiness,
    requirementChecks,
    documents,
    deadline,
    route
  };

  return {
    ...analysis,
    actions: buildActions(analysis, university, program),
    risks: buildRisks(analysis, university, program, profile)
  };
}

function resolveUniversity(universityId) {
  if (typeof getUniversityById === "function") return getUniversityById(universityId);
  return safeArray(
    typeof TU9_UNIVERSITIES !== "undefined"
      ? TU9_UNIVERSITIES
      : window.STUDIENPILOT_DATA?.universities
  )
    .find((item) => item.id === universityId);
}

function resolveProgram(university, programId) {
  if (!university) return null;
  if (typeof getProgramById === "function") return getProgramById(university.id, programId);
  return safeArray(university.programs).find((item) => item.id === programId);
}

function getReadinessReport() {
  const profile =
    (typeof getUserProfile === "function" && getUserProfile()) ||
    JSON.parse(localStorage.getItem("studienpilot_profile") || "{}");

  const applications =
    (typeof getApplications === "function" && getApplications()) ||
    JSON.parse(localStorage.getItem("studienpilot_applications") || "[]");

  const applicationReports = safeArray(applications).map((application) => {
    const university = resolveUniversity(application.universityId);
    const program = resolveProgram(university, application.programId);
    if (!university || !program) return null;

    return {
      application,
      university,
      program,
      analysis: analyzeReadinessApplication(profile, application, university, program)
    };
  }).filter(Boolean);

  const averages = (key, fallback = 0) =>
    applicationReports.length
      ? clampScore(applicationReports.reduce((sum, item) => sum + item.analysis[key], 0) / applicationReports.length)
      : fallback;

  const profileScore = profileCompletionScore(profile);
  const requirementsScore = averages("requirementsScore", 0);
  const documentsScore = averages("documentsScore", 0);
  const deadlinesScore = averages("deadlineScore", 45);

  const overall = applicationReports.length
    ? averages("readiness", 0)
    : clampScore(profileScore * .7 + documentsScore * .3);

  const actionMap = new Map();
  applicationReports.flatMap((item) => item.analysis.actions).forEach((action) => {
    if (!actionMap.has(action.id)) actionMap.set(action.id, action);
  });

  const riskMap = new Map();
  applicationReports.flatMap((item) => item.analysis.risks).forEach((risk) => {
    const key = `${risk.title}-${risk.description}`;
    if (!riskMap.has(key)) riskMap.set(key, risk);
  });

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const actions = [...actionMap.values()].sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  return {
    version: READINESS_ENGINE_VERSION,
    profile,
    overall,
    profileScore,
    requirementsScore,
    documentsScore,
    deadlinesScore,
    actions,
    risks: [...riskMap.values()],
    applications: applicationReports
  };
}

window.StudienPilotReadiness = Object.freeze({
  version: READINESS_ENGINE_VERSION,
  getReport: getReadinessReport,
  analyzeApplication: analyzeReadinessApplication
});
