"use strict";

const STUDIENPILOT_STORAGE_KEYS = {
  profile: "studienpilot_profile",
  applications: "studienpilot_applications",
  documents: "studienpilot_documents"
};

function loadStoredData(key, fallbackValue) {
  try {
    const storedValue = localStorage.getItem(key);

    if (!storedValue) {
      return fallbackValue;
    }

    return JSON.parse(storedValue);
  } catch (error) {
    console.error("Gespeicherte Daten konnten nicht geladen werden:", error);
    return fallbackValue;
  }
}

function saveStoredData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("Daten konnten nicht gespeichert werden:", error);
    return false;
  }
}

function getUserProfile() {
  return loadStoredData(
    STUDIENPILOT_STORAGE_KEYS.profile,
    {}
  );
}

function saveUserProfile(profile) {
  return saveStoredData(
    STUDIENPILOT_STORAGE_KEYS.profile,
    profile
  );
}

function getApplications() {
  return loadStoredData(
    STUDIENPILOT_STORAGE_KEYS.applications,
    []
  );
}

function saveApplications(applications) {
  return saveStoredData(
    STUDIENPILOT_STORAGE_KEYS.applications,
    applications
  );
}

/* =========================================================
   v0.9.5 — Unified document storage
   ========================================================= */

const LEGACY_DOCUMENT_STORAGE_KEYS = [
  "studienpilot_document_statuses_v0_9"
];

function normalizeDocumentStorageValue(value) {
  if (!value) return {};

  if (Array.isArray(value)) {
    return value.reduce((result, item) => {
      if (item && item.id) {
        result[item.id] = item.status || "missing";
      }
      return result;
    }, {});
  }

  if (typeof value === "object") {
    return Object.entries(value).reduce((result, [id, item]) => {
      result[id] =
        typeof item === "string"
          ? item
          : item?.status || "missing";
      return result;
    }, {});
  }

  return {};
}

function migrateLegacyDocumentStorage() {
  const current = loadStoredData(
    STUDIENPILOT_STORAGE_KEYS.documents,
    {}
  );

  const normalizedCurrent =
    normalizeDocumentStorageValue(current);

  let changed = false;

  LEGACY_DOCUMENT_STORAGE_KEYS.forEach((legacyKey) => {
    const legacy = loadStoredData(legacyKey, {});
    const normalizedLegacy =
      normalizeDocumentStorageValue(legacy);

    Object.entries(normalizedLegacy).forEach(
      ([documentId, status]) => {
        if (!normalizedCurrent[documentId]) {
          normalizedCurrent[documentId] = status;
          changed = true;
        }
      }
    );
  });

  if (changed) {
    saveStoredData(
      STUDIENPILOT_STORAGE_KEYS.documents,
      normalizedCurrent
    );
  }

  return normalizedCurrent;
}

function getDocuments() {
  return migrateLegacyDocumentStorage();
}

function saveDocuments(documents) {
  return saveStoredData(
    STUDIENPILOT_STORAGE_KEYS.documents,
    normalizeDocumentStorageValue(documents)
  );
}

function saveDocumentStatus(documentId, status) {
  const documents = getDocuments();
  documents[documentId] = status;
  return saveDocuments(documents);
}

function resetDocuments() {
  return saveDocuments({});
}
