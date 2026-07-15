"use strict";

const STUDIENPILOT_RULES_VERSION = "1.0.0";

const APPLICANT_GROUPS = Object.freeze({
  GERMANY: "germany",
  EU_EEA: "eu-eea",
  SWITZERLAND: "switzerland",
  NON_EU: "non-eu",
  MULTIPLE: "multiple",
  UNKNOWN: "unknown"
});

const ADMISSION_TYPES = Object.freeze({
  FREE: "zulassungsfrei",
  RESTRICTED: "zulassungsbeschraenkt",
  APTITUDE: "eignungsverfahren",
  ENTRANCE_EXAM: "aufnahmepruefung",
  SPECIAL: "besonderes-verfahren",
  UNKNOWN: "unklar"
});

const REQUIREMENT_STATUS = Object.freeze({
  FULFILLED: "fulfilled",
  PARTIAL: "partial",
  MISSING: "missing",
  PENDING: "pending",
  REVIEW: "review",
  NOT_REQUIRED: "not-required"
});

function normalizeText(value) {
  return String(value ?? "").trim().toLocaleLowerCase("de-DE");
}

function getApplicantGroup(profile = {}) {
  const group = normalizeText(profile.citizenshipGroup);

  if (group.includes("deutsch")) return APPLICANT_GROUPS.GERMANY;
  if (group.includes("eu") || group.includes("ewr") || group.includes("eea")) {
    return APPLICANT_GROUPS.EU_EEA;
  }
  if (group.includes("schweiz") || group.includes("switzerland")) {
    return APPLICANT_GROUPS.SWITZERLAND;
  }
  if (group.includes("nicht-eu") || group.includes("non-eu") || group.includes("drittstaat")) {
    return APPLICANT_GROUPS.NON_EU;
  }
  if (group.includes("mehrere") || group.includes("multiple")) {
    return APPLICANT_GROUPS.MULTIPLE;
  }

  return APPLICANT_GROUPS.UNKNOWN;
}

function getTargetTermKey(profile = {}, application = {}) {
  const value = normalizeText(application.targetSemester || profile.targetSemester);
  return value.includes("sommer") ? "summer" : "winter";
}

function getAdmissionType(program = {}) {
  if (program.admission?.type) return program.admission.type;

  const legacy = normalizeText(program.ncStatus);

  if (legacy.includes("eignung") || legacy.includes("auswahlverfahren")) {
    return ADMISSION_TYPES.APTITUDE;
  }
  if (legacy.includes("nc") || legacy.includes("beschränkt") || legacy.includes("beschraenkt")) {
    return ADMISSION_TYPES.RESTRICTED;
  }
  if (legacy.includes("zulassungsfrei") || legacy.includes("nc-frei")) {
    return ADMISSION_TYPES.FREE;
  }

  return ADMISSION_TYPES.UNKNOWN;
}

function getAdmissionLabel(program = {}) {
  if (program.admission?.label) return program.admission.label;

  switch (getAdmissionType(program)) {
    case ADMISSION_TYPES.FREE:
      return "NC-frei";
    case ADMISSION_TYPES.RESTRICTED:
      return "NC / zulassungsbeschränkt";
    case ADMISSION_TYPES.APTITUDE:
      return "Eignungs- oder Auswahlverfahren";
    case ADMISSION_TYPES.ENTRANCE_EXAM:
      return "Aufnahmeprüfung";
    case ADMISSION_TYPES.SPECIAL:
      return "Besonderes Verfahren";
    default:
      return program.ncStatus || "Status prüfen";
  }
}

function getProgramStartSemesters(program = {}) {
  if (Array.isArray(program.startSemesters)) return program.startSemesters;
  if (Array.isArray(program.startTerms)) return program.startTerms;
  return ["winter"];
}

function isFirstSemesterStartAvailable(program = {}, termKey = "winter") {
  return getProgramStartSemesters(program)
    .map(normalizeText)
    .some((value) => value.includes(termKey));
}

function resolveApplicationRoute(program = {}, profile = {}) {
  const group = getApplicantGroup(profile);
  const routes = program.applicationRoutes || {};

  if (group === APPLICANT_GROUPS.NON_EU && routes.nonEU) return routes.nonEU;
  if (group === APPLICANT_GROUPS.GERMANY && routes.germany) return routes.germany;
  if (group === APPLICANT_GROUPS.EU_EEA && routes.euEEA) return routes.euEEA;
  if (group === APPLICANT_GROUPS.SWITZERLAND && routes.switzerland) {
    return routes.switzerland;
  }
  if (routes.default) return routes.default;

  return {
    portal: program.applicationType || "Offizielles Portal prüfen",
    vpdRequired: Boolean(program.requirements?.vpdRequired),
    uniAssistRequired: false
  };
}

function resolveDeadline(program = {}, profile = {}, application = {}) {
  if (!program.deadlines) {
    return {
      start: null,
      end: program.deadline || null,
      source: "legacy",
      verified: false
    };
  }

  const termKey = getTargetTermKey(profile, application);
  const group = getApplicantGroup(profile);
  const admissionType = getAdmissionType(program);
  const termRules = program.deadlines[termKey];

  if (!termRules) {
    return { start: null, end: null, source: "program", verified: false };
  }

  const groupRules = termRules[group] || termRules.default || termRules;
  const finalRules = groupRules[admissionType] || groupRules.default || groupRules;

  if (typeof finalRules === "string") {
    return {
      start: null,
      end: finalRules,
      source: "program",
      verified: Boolean(program.verification?.lastVerifiedAt)
    };
  }

  return {
    start: finalRules?.start || null,
    end: finalRules?.end || null,
    source: "program",
    verified: Boolean(program.verification?.lastVerifiedAt)
  };
}

function getGermanLanguageStatus(profile = {}, program = {}) {
  const required =
    program.requirements?.languageRequired ??
    program.requirements?.germanLanguage ??
    normalizeText(program.language).includes("deutsch");

  if (!required) return REQUIREMENT_STATUS.NOT_REQUIRED;

  const certificate = normalizeText(profile.germanCertificate);
  const status = normalizeText(profile.germanCertificateStatus);

  if (!certificate || certificate === "none") return REQUIREMENT_STATUS.MISSING;
  if (status === "available") return REQUIREMENT_STATUS.FULFILLED;
  if (status === "pending") return REQUIREMENT_STATUS.PENDING;
  if (status === "planned") return REQUIREMENT_STATUS.PARTIAL;

  return REQUIREMENT_STATUS.REVIEW;
}

function buildBaseDocumentRequirements(profile = {}, program = {}) {
  const documents = [
    {
      id: "identity-document",
      label: "Reisepass oder Personalausweis",
      required: true,
      reason: "Identitätsnachweis"
    },
    {
      id: "school-certificate",
      label: "Hochschulzugangsberechtigung",
      required: true,
      reason: "Nachweis der Studienberechtigung"
    }
  ];

  const schoolCountry = normalizeText(profile.schoolCountry);

  if (schoolCountry && !schoolCountry.includes("deutsch")) {
    documents.push({
      id: "school-certificate-translation",
      label: "Übersetzung der Schulzeugnisse",
      required: true,
      reason: "Ausländischer Bildungsnachweis"
    });
  }

  if (getGermanLanguageStatus(profile, program) !== REQUIREMENT_STATUS.NOT_REQUIRED) {
    documents.push({
      id: "german-language-proof",
      label: "Deutschnachweis",
      required: true,
      reason: "Unterrichtssprache oder Zugangsvoraussetzung"
    });
  }

  if (profile.previousStudy === "yes") {
    documents.push(
      {
        id: "previous-study-transcript",
        label: "Transcript of Records",
        required: true,
        reason: "Frühere Studienzeiten"
      },
      {
        id: "exmatriculation-certificate",
        label: "Exmatrikulationsbescheinigung",
        required: true,
        reason: "Frühere Hochschule"
      }
    );
  }

  const route = resolveApplicationRoute(program, profile);

  if (route.vpdRequired) {
    documents.push({
      id: "vpd",
      label: "Vorprüfungsdokumentation (VPD)",
      required: true,
      reason: "Bewerbungsweg der Universität"
    });
  }

  if (route.uniAssistRequired) {
    documents.push({
      id: "uni-assist-evaluation",
      label: "uni-assist-Prüfung",
      required: true,
      reason: "Bewerbungsweg der Universität"
    });
  }

  return documents;
}

function buildRequirementChecks(profile = {}, program = {}) {
  const checks = [];
  const term = getTargetTermKey(profile);

  checks.push({
    id: "first-semester",
    label: "Bewerbung ins 1. Fachsemester",
    status: REQUIREMENT_STATUS.FULFILLED,
    message: "StudienPilot ist auf das 1. Fachsemester begrenzt."
  });

  checks.push({
    id: "start-semester",
    label: "Studienbeginn",
    status: isFirstSemesterStartAvailable(program, term)
      ? REQUIREMENT_STATUS.FULFILLED
      : REQUIREMENT_STATUS.MISSING,
    message: isFirstSemesterStartAvailable(program, term)
      ? "Der gewählte Studienbeginn ist im Datensatz vorgesehen."
      : "Der Studiengang startet im gewählten Semester möglicherweise nicht."
  });

  const germanStatus = getGermanLanguageStatus(profile, program);

  checks.push({
    id: "german-language",
    label: "Deutschkenntnisse",
    status: germanStatus,
    message:
      germanStatus === REQUIREMENT_STATUS.FULFILLED
        ? "Ein vorhandener Sprachnachweis wurde angegeben."
        : germanStatus === REQUIREMENT_STATUS.PENDING
          ? "Das Prüfungsergebnis steht noch aus. Nachreichungsmöglichkeit prüfen."
          : germanStatus === REQUIREMENT_STATUS.MISSING
            ? "Noch kein geeigneter Sprachnachweis angegeben."
            : germanStatus === REQUIREMENT_STATUS.NOT_REQUIRED
              ? "Kein Deutschnachweis im Datensatz erforderlich."
              : "Sprachnachweis und Anerkennung prüfen."
  });

  if (program.requirements?.examRightCheck || profile.previousStudy === "yes") {
    const status =
      profile.lostExamRight === "no"
        ? REQUIREMENT_STATUS.FULFILLED
        : profile.lostExamRight === "yes"
          ? REQUIREMENT_STATUS.MISSING
          : REQUIREMENT_STATUS.REVIEW;

    checks.push({
      id: "exam-right",
      label: "Prüfungsanspruch",
      status,
      message:
        status === REQUIREMENT_STATUS.FULFILLED
          ? "Kein endgültiger Verlust des Prüfungsanspruchs angegeben."
          : status === REQUIREMENT_STATUS.MISSING
            ? "Ein endgültiger Verlust des Prüfungsanspruchs wurde angegeben."
            : "Prüfungsanspruch muss noch geklärt werden."
    });
  }

  const route = resolveApplicationRoute(program, profile);

  if (route.vpdRequired) {
    checks.push({
      id: "vpd",
      label: "VPD",
      status: REQUIREMENT_STATUS.REVIEW,
      message: "Eine VPD ist laut hinterlegtem Bewerbungsweg erforderlich."
    });
  }

  if (
    program.requirements?.aptitudeTest ||
    getAdmissionType(program) === ADMISSION_TYPES.APTITUDE
  ) {
    checks.push({
      id: "aptitude-procedure",
      label: "Eignungs- oder Auswahlverfahren",
      status: REQUIREMENT_STATUS.REVIEW,
      message: "Zusätzliche Auswahlkriterien und Verfahrensschritte prüfen."
    });
  }

  return checks;
}

function analyzeApplication(profile = {}, university = {}, program = {}, application = {}) {
  const requirementChecks = buildRequirementChecks(profile, program);
  const documents = buildBaseDocumentRequirements(profile, program);
  const deadline = resolveDeadline(program, profile, application);
  const route = resolveApplicationRoute(program, profile);

  const fulfilledCount = requirementChecks.filter(
    (check) =>
      check.status === REQUIREMENT_STATUS.FULFILLED ||
      check.status === REQUIREMENT_STATUS.NOT_REQUIRED
  ).length;

  const readiness =
    requirementChecks.length > 0
      ? Math.round((fulfilledCount / requirementChecks.length) * 100)
      : 0;

  return {
    applicantGroup: getApplicantGroup(profile),
    admissionType: getAdmissionType(program),
    admissionLabel: getAdmissionLabel(program),
    route,
    deadline,
    requirementChecks,
    documents,
    readiness,
    verification: {
      lastVerifiedAt:
        program.verification?.lastVerifiedAt ||
        university.verification?.lastVerifiedAt ||
        null,
      officialUrl:
        program.verification?.officialUrl ||
        program.officialUrl ||
        university.officialBachelorUrl ||
        university.officialUrl ||
        null,
      status:
        program.verification?.status ||
        university.verification?.status ||
        "unverified"
    }
  };
}
