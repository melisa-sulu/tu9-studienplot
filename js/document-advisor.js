"use strict";

const DOCUMENT_ADVISOR_VERSION = "0.9.0";
const DOCUMENT_STORAGE_KEY = STUDIENPILOT_STORAGE_KEYS.documents;

const DOCUMENT_LIBRARY = Object.freeze({
  passport: {
    label: "Reisepass / Ausweisdokument",
    icon: "▣",
    description: "Identitätsnachweis für Bewerbung und Einschreibung.",
    why: "Die Universität muss Identität und Staatsangehörigkeit prüfen.",
    issuer: "Zuständige nationale Behörde.",
    processing: "Bereits vorhanden oder je nach Behörde mehrere Wochen.",
    later: "In vielen Portalen bereits bei der Bewerbung erforderlich."
  },
  hzb: {
    label: "Hochschulzugangsberechtigung (HZB)",
    icon: "◇",
    description: "Schulabschlusszeugnis oder anerkannter Hochschulzugang.",
    why: "Belegt die formale Berechtigung für ein Bachelorstudium in Deutschland.",
    issuer: "Schule, Prüfungsbehörde oder zuständige Anerkennungsstelle.",
    processing: "Vorhanden; Übersetzung oder Beglaubigung kann zusätzliche Zeit benötigen.",
    later: "Nachreichung ist nur möglich, wenn die Universität sie ausdrücklich erlaubt."
  },
  transcript: {
    label: "Notenübersicht / Transcript",
    icon: "≡",
    description: "Übersicht über bisherige Schul- oder Hochschulleistungen.",
    why: "Wird zur akademischen Bewertung und bei Vorstudium zur Fachprüfung benötigt.",
    issuer: "Schule oder Hochschule.",
    processing: "Typisch wenige Tage bis mehrere Wochen.",
    later: "Vorläufige Versionen werden nicht überall akzeptiert."
  },
  language: {
    label: "Sprachnachweis",
    icon: "A",
    description: "Nachweis der erforderlichen Deutsch- oder Englischkenntnisse.",
    why: "Belegt, dass die Unterrichtssprache auf dem geforderten Niveau beherrscht wird.",
    issuer: "Goethe-Institut, TestDaF, telc, DSH-Stelle oder anerkannter Testanbieter.",
    processing: "Je nach Prüfungstermin und Ergebnisfreigabe mehrere Tage bis Wochen.",
    later: "Nachreichung hängt von Universität, Studiengang und Frist ab."
  },
  cv: {
    label: "Lebenslauf",
    icon: "▤",
    description: "Tabellarische Übersicht über Ausbildung, Studium und relevante Tätigkeiten.",
    why: "Manche Hochschulen verlangen einen lückenlosen akademischen Werdegang.",
    issuer: "Wird selbst erstellt.",
    processing: "Typisch ein bis zwei Tage inklusive Prüfung.",
    later: "Meist direkt mit der Bewerbung hochzuladen."
  },
  motivation: {
    label: "Motivationsschreiben",
    icon: "✦",
    description: "Begründung für Studienwahl, Hochschule und persönliche Eignung.",
    why: "Vor allem bei Eignungsfeststellungs- und Auswahlverfahren relevant.",
    issuer: "Wird selbst erstellt.",
    processing: "Mehrere Tage für Entwurf, Überarbeitung und Korrektur.",
    later: "In Auswahlverfahren meist nicht nachreichbar."
  },
  vpd: {
    label: "Vorprüfungsdokumentation (VPD)",
    icon: "V",
    description: "Bewertung ausländischer Bildungsnachweise durch uni-assist.",
    why: "Einige Universitäten verlangen die VPD zusätzlich zur eigenen Onlinebewerbung.",
    issuer: "uni-assist.",
    processing: "Mehrere Wochen; frühzeitig beantragen.",
    later: "Nur nach den Regeln der jeweiligen Universität."
  },
  uniAssist: {
    label: "uni-assist Prüfbericht / Antrag",
    icon: "U",
    description: "Dokumentenprüfung und gegebenenfalls Weiterleitung über uni-assist.",
    why: "Für bestimmte Bewerbergruppen und Hochschulen ist uni-assist der offizielle Bewerbungsweg.",
    issuer: "uni-assist.",
    processing: "Mehrere Wochen, besonders vor Fristende.",
    later: "Der vollständige Antrag muss meist fristgerecht eingegangen sein."
  },
  previousStudy: {
    label: "Nachweise zum bisherigen Studium",
    icon: "H",
    description: "Immatrikulations-, Exmatrikulations- und Leistungsnachweise früherer Hochschulen.",
    why: "Die Universität prüft Vorstudium, Semesterhistorie und mögliche Anrechnungen.",
    issuer: "Frühere Hochschule.",
    processing: "Typisch mehrere Tage bis Wochen.",
    later: "Kann bereits für die Bewerbung zwingend sein."
  },
  examRight: {
    label: "Unbedenklichkeitsbescheinigung / Prüfungsanspruch",
    icon: "✓",
    description: "Bestätigung, dass der Prüfungsanspruch im gewünschten oder verwandten Fach nicht verloren wurde.",
    why: "Nach einem früheren Studium kann die Hochschule den bestehenden Prüfungsanspruch prüfen.",
    issuer: "Prüfungsamt der früheren Hochschule.",
    processing: "Mehrere Tage bis Wochen.",
    later: "Häufig spätestens zur Immatrikulation, teils schon zur Bewerbung."
  },
  translation: {
    label: "Beglaubigte Übersetzung",
    icon: "文",
    description: "Offizielle Übersetzung fremdsprachiger Zeugnisse und Nachweise.",
    why: "Dokumente müssen in einer akzeptierten Sprache prüfbar sein.",
    issuer: "Vereidigter oder anerkannter Übersetzer.",
    processing: "Je nach Umfang wenige Tage bis zwei Wochen.",
    later: "Meist zusammen mit dem Originaldokument einzureichen."
  },
  certifiedCopy: {
    label: "Beglaubigte Kopien",
    icon: "▦",
    description: "Amtlich oder institutionell bestätigte Kopien wichtiger Nachweise.",
    why: "Die Beglaubigung bestätigt die Übereinstimmung mit dem Original.",
    issuer: "Bürgeramt, Notar, Schule, Hochschule oder andere zugelassene Stelle.",
    processing: "Oft am selben Tag; Termin kann erforderlich sein.",
    later: "Häufig spätestens bei der Immatrikulation."
  },
  aps: {
    label: "APS-Zertifikat",
    icon: "P",
    description: "Akademische Prüfstelle für bestimmte Bildungsherkünfte.",
    why: "Nur für bestimmte Länder und Bildungswege erforderlich.",
    issuer: "Zuständige Akademische Prüfstelle.",
    processing: "Kann mehrere Wochen oder Monate dauern.",
    later: "Ohne ausdrückliche Ausnahme nicht nachreichbar."
  },
  aptitude: {
    label: "Unterlagen zum Eignungsverfahren",
    icon: "E",
    description: "Zusätzliche Nachweise, Aufgaben, Essays, Tests oder Formulare.",
    why: "Erforderlich, wenn der Studiengang ein Eignungsfeststellungs- oder Auswahlverfahren nutzt.",
    issuer: "Je nach Unterlage selbst erstellt oder von der Hochschule bereitgestellt.",
    processing: "Mehrere Tage bis Wochen.",
    later: "Meist strikt fristgebunden."
  },
  internship: {
    label: "Praktikumsnachweis",
    icon: "W",
    description: "Bescheinigung über ein gefordertes Vorpraktikum oder relevante Praxiserfahrung.",
    why: "Einige technische Studiengänge verlangen ein Vorpraktikum.",
    issuer: "Arbeitgeber oder Praktikumsbetrieb.",
    processing: "Abhängig vom Betrieb.",
    later: "Teilweise bis zu einem späteren Semester nachreichbar."
  },
  portfolio: {
    label: "Portfolio / Arbeitsproben",
    icon: "◫",
    description: "Sammlung gestalterischer oder fachlicher Arbeiten.",
    why: "Vor allem für Architektur- und gestaltungsnahe Studiengänge.",
    issuer: "Wird selbst zusammengestellt.",
    processing: "Mehrere Wochen empfehlenswert.",
    later: "Üblicherweise nicht nachreichbar."
  }
});

const STATUS_OPTIONS = Object.freeze({
  missing: "Fehlend",
  requested: "Angefordert",
  received: "Erhalten",
  uploaded: "Hochgeladen",
  verified: "Verifiziert"
});

function safeParse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function getStoredStatuses() {
  if (typeof getDocuments === "function") {
    return getDocuments();
  }

  return safeParse(
    localStorage.getItem(DOCUMENT_STORAGE_KEY),
    {}
  );
}

function saveAdvisorDocumentStatus(documentId, status) {
  if (typeof saveDocumentStatus === "function") {
    saveDocumentStatus(documentId, status);
    return getStoredStatuses();
  }

  const statuses = getStoredStatuses();
  statuses[documentId] = status;
  localStorage.setItem(
    DOCUMENT_STORAGE_KEY,
    JSON.stringify(statuses)
  );
  return statuses;
}

function resetDocumentStatuses() {
  if (typeof resetDocuments === "function") {
    resetDocuments();
    return;
  }

  localStorage.removeItem(DOCUMENT_STORAGE_KEY);
}

function getProfileData() {
  if (typeof getUserProfile === "function") return getUserProfile() || {};
  return safeParse(localStorage.getItem("studienpilot_profile"), {});
}

function getApplicationData() {
  if (typeof getApplications === "function") return getApplications() || [];
  return safeParse(localStorage.getItem("studienpilot_applications"), []);
}

function resolveUniversityById(id) {
  if (typeof getUniversityById === "function") return getUniversityById(id);
  return typeof TU9_UNIVERSITIES !== "undefined"
    ? TU9_UNIVERSITIES.find(
        (university) => university.id === id
      )
    : null;
}

function resolveProgramById(university, id) {
  if (!university) return null;
  if (typeof getProgramById === "function") return getProgramById(university.id, id);
  return (university.programs || []).find((program) => program.id === id);
}

function addDocument(map, id, context = {}) {
  const libraryItem = DOCUMENT_LIBRARY[id];
  if (!libraryItem) return;

  const current = map.get(id) || {
    id,
    ...libraryItem,
    requiredBy: [],
    reasons: [],
    priority: "normal"
  };

  if (context.applicationLabel && !current.requiredBy.includes(context.applicationLabel)) {
    current.requiredBy.push(context.applicationLabel);
  }

  if (context.reason && !current.reasons.includes(context.reason)) {
    current.reasons.push(context.reason);
  }

  if (context.priority === "high") current.priority = "high";
  else if (context.priority === "medium" && current.priority !== "high") current.priority = "medium";

  map.set(id, current);
}

function profileNeedsTranslation(profile) {
  const country = String(profile.schoolCountry || "").toLocaleLowerCase("de-DE");
  return country && !["deutschland", "germany", "österreich", "austria", "schweiz", "switzerland"].includes(country);
}

function inferBaseDocuments(profile, map) {
  addDocument(map, "passport", { reason: "Grundlegender Identitätsnachweis", priority: "high" });
  addDocument(map, "hzb", { reason: "Grundlage jeder Bachelorbewerbung", priority: "high" });
  addDocument(map, "language", {
    reason: profile.germanCertificateStatus === "pending"
      ? "Das Sprachergebnis ist laut Profil noch ausstehend."
      : "Sprachnachweis entsprechend der Unterrichtssprache.",
    priority: profile.germanCertificateStatus === "pending" ? "high" : "medium"
  });
  addDocument(map, "cv", { reason: "Häufig geforderter akademischer Lebenslauf" });

  if (profileNeedsTranslation(profile)) {
    addDocument(map, "translation", { reason: "Ausländische Bildungsnachweise können eine Übersetzung benötigen.", priority: "medium" });
    addDocument(map, "certifiedCopy", { reason: "Beglaubigte Kopien können für Bewerbung oder Einschreibung verlangt werden.", priority: "medium" });
  }

  if (profile.previousStudy === "yes") {
    addDocument(map, "transcript", { reason: "Leistungsübersicht des bisherigen Studiums", priority: "high" });
    addDocument(map, "previousStudy", { reason: "Früheres Hochschulstudium wurde im Profil angegeben.", priority: "high" });
    addDocument(map, "examRight", {
      reason: "Prüfungsanspruch muss nach früherem Studium gegebenenfalls bestätigt werden.",
      priority: profile.lostExamRight === "no" ? "medium" : "high"
    });
  }
}

function inferProgramDocuments(profile, application, university, program, map) {
  const label = `${university.shortName} · ${program.plainName || program.name}`;
  const requirements = program.requirements || {};
  const routes = program.applicationRoutes || {};
  const citizenship = profile.citizenshipGroup || "default";
  const routeKey = citizenship === "euEEA" ? "euEEA" : citizenship;
  const route = routes[routeKey] || routes.default || {};

  addDocument(map, "hzb", { applicationLabel: label });
  addDocument(map, "passport", { applicationLabel: label });

  if (requirements.languageRequired || String(program.language || "").includes("Deutsch")) {
    addDocument(map, "language", {
      applicationLabel: label,
      reason: `${label} için dil şartı kontrol edilmeli.`,
      priority: profile.germanCertificateStatus === "pending" ? "high" : "medium"
    });
  }

  if (route.vpdRequired || requirements.vpdRequired) {
    addDocument(map, "vpd", {
      applicationLabel: label,
      reason: `${university.shortName} başvuru yolu VPD gerektiriyor.`,
      priority: "high"
    });
  }

  if (route.uniAssistRequired || requirements.uniAssistRequired || String(program.applicationType || "").includes("uni-assist")) {
    addDocument(map, "uniAssist", {
      applicationLabel: label,
      reason: `${university.shortName} için uni-assist süreci kontrol edilmeli.`,
      priority: "high"
    });
  }

  if (requirements.aptitudeTest || program.admission?.type === "eignungsverfahren") {
    addDocument(map, "aptitude", {
      applicationLabel: label,
      reason: "Eignungsverfahren veya ek seçim süreci olabilir.",
      priority: "high"
    });
    addDocument(map, "motivation", {
      applicationLabel: label,
      reason: "Eignungsverfahren için motivasyon yazısı gerekebilir.",
      priority: "medium"
    });
  }

  if (requirements.preInternshipRequired) {
    addDocument(map, "internship", { applicationLabel: label, priority: "high" });
  }

  if (requirements.portfolioRequired || String(program.subjectArea || "").includes("Architektur")) {
    addDocument(map, "portfolio", { applicationLabel: label, priority: "high" });
  }

  if (requirements.previousStudyDocuments && profile.previousStudy === "yes") {
    addDocument(map, "previousStudy", { applicationLabel: label });
    addDocument(map, "transcript", { applicationLabel: label });
  }
}

function statusProgress(status) {
  return {
    missing: 0,
    requested: 25,
    received: 55,
    uploaded: 80,
    verified: 100
  }[status] ?? 0;
}

function statusGroup(status) {
  if (status === "missing") return "missing";
  if (["requested", "received"].includes(status)) return "in-progress";
  return "complete";
}

function buildDocumentReport() {
  const profile = getProfileData();
  const applications = getApplicationData();
  const map = new Map();

  inferBaseDocuments(profile, map);

  const applicationReports = applications.map((application) => {
    const university = resolveUniversityById(application.universityId);
    const program = resolveProgramById(university, application.programId);
    if (!university || !program) return null;

    const localMap = new Map();
    inferBaseDocuments(profile, localMap);
    inferProgramDocuments(profile, application, university, program, localMap);
    localMap.forEach((item, id) => addDocument(map, id, {
      applicationLabel: `${university.shortName} · ${program.plainName || program.name}`,
      reason: item.reasons[0],
      priority: item.priority
    }));

    return { application, university, program, documentIds: [...localMap.keys()] };
  }).filter(Boolean);

  const statuses = getStoredStatuses();
  const documents = [...map.values()].map((document) => {
    const status = statuses[document.id] || "missing";
    return {
      ...document,
      status,
      progress: statusProgress(status),
      group: statusGroup(status)
    };
  });

  const total = documents.length;
  const progress = total
    ? Math.round(documents.reduce((sum, item) => sum + item.progress, 0) / total)
    : 0;

  const missing = documents.filter((item) => item.status === "missing").length;
  const urgent = documents.filter((item) => item.priority === "high" && item.status !== "verified").length;

  const warnings = [];
  if (profile.germanCertificateStatus === "pending") {
    warnings.push({
      level: "high",
      title: "Sprachergebnis noch ausstehend",
      message: "Prüfe für jede Bewerbung, ob und bis wann der Sprachnachweis nachgereicht werden darf."
    });
  }
  if (documents.some((item) => item.id === "vpd" && item.status === "missing")) {
    warnings.push({
      level: "high",
      title: "VPD noch nicht begonnen",
      message: "VPD-Bearbeitung kann mehrere Wochen dauern. Antrag möglichst früh stellen."
    });
  }
  if (profile.previousStudy === "yes" && documents.some((item) => item.id === "examRight" && item.status === "missing")) {
    warnings.push({
      level: "medium",
      title: "Prüfungsanspruch klären",
      message: "Fordere bei deiner früheren Hochschule eine passende Bestätigung oder Unbedenklichkeitsbescheinigung an."
    });
  }

  const applicationsWithProgress = applicationReports.map((item) => {
    const related = item.documentIds.map((id) => documents.find((doc) => doc.id === id)).filter(Boolean);
    const appProgress = related.length
      ? Math.round(related.reduce((sum, doc) => sum + doc.progress, 0) / related.length)
      : 0;
    return { ...item, documents: related, progress: appProgress };
  });

  return {
    version: DOCUMENT_ADVISOR_VERSION,
    profile,
    applications: applicationsWithProgress,
    documents,
    total,
    progress,
    missing,
    urgent,
    warnings
  };
}

window.StudienPilotDocumentAdvisor = Object.freeze({
  version: DOCUMENT_ADVISOR_VERSION,
  library: DOCUMENT_LIBRARY,
  statuses: STATUS_OPTIONS,
  getReport: buildDocumentReport,
  saveStatus: saveAdvisorDocumentStatus,
  resetStatuses: resetDocumentStatuses
});
