"use strict";

const LIVE_SETTINGS_KEY = "studienpilot_live_settings_v1_0_2";
const DEADLINE_TIME_ZONE = "Europe/Berlin";
let liveTicker = null;

function getLiveSettings() {
  try {
    return JSON.parse(localStorage.getItem(LIVE_SETTINGS_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

function saveLiveSettings(settings) {
  localStorage.setItem(LIVE_SETTINGS_KEY, JSON.stringify(settings));
}

function getDeadlineItemsForLiveUi() {
  const profile = typeof getUserProfile === "function" ? getUserProfile() : {};
  const apps = typeof getApplications === "function" ? getApplications() : [];

  return apps.map((application) => {
    const university = getUniversityById(application.universityId);
    const program = getProgramById(application.universityId, application.programId);
    if (!university || !program) return null;

    const resolved = typeof resolveDeadline === "function"
      ? resolveDeadline(program, profile, application)
      : { end: program.deadline || null, verified: false };

    return {
      application,
      university,
      program,
      date: resolved?.end || program.deadline || null,
      verified: Boolean(resolved?.verified || program.verification?.status === "verified"),
      officialUrl: program.verification?.officialUrl || program.officialUrl || ""
    };
  }).filter(Boolean);
}

function berlinDeadlineTimestamp(dateString) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString || "")) return NaN;
  const [year, month, day] = dateString.split("-").map(Number);
  let timestamp = Date.UTC(year, month - 1, day, 22, 59, 59);

  for (let i = 0; i < 3; i += 1) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: DEADLINE_TIME_ZONE,
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date(timestamp));
    const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    const represented = Date.UTC(
      Number(value.year), Number(value.month) - 1, Number(value.day),
      Number(value.hour), Number(value.minute), Number(value.second)
    );
    const desired = Date.UTC(year, month - 1, day, 23, 59, 59);
    timestamp += desired - represented;
  }
  return timestamp;
}

function formatCountdown(milliseconds, compact = false) {
  const expired = milliseconds < 0;
  const absolute = Math.abs(milliseconds);
  const totalSeconds = Math.floor(absolute / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (compact) {
    if (days > 0) return `${days} T ${hours} Std`;
    return `${hours} Std ${minutes} Min`;
  }

  const value = days > 0
    ? `${days} Tage · ${hours} Std · ${minutes} Min · ${seconds} Sek`
    : `${hours} Std · ${minutes} Min · ${seconds} Sek`;

  return expired ? `Seit ${value} abgelaufen` : `${value} verbleibend`;
}

function deadlineState(milliseconds) {
  const hours = milliseconds / 3600000;
  if (hours < 0) return "expired";
  if (hours <= 24) return "critical";
  if (hours <= 168) return "urgent";
  return "normal";
}

function initLiveDashboard() {
  const hasApplications = getDeadlineItemsForLiveUi().length > 0;
  const profile = typeof getUserProfile === "function" ? getUserProfile() : {};
  const settings = getLiveSettings();

  if (hasApplications) {
    document.body.classList.add("returning-user");
    const name = profile.firstName?.trim() || "zurück";
    const title = document.querySelector(".dashboard-welcome h1");
    const copy = document.querySelector(".dashboard-welcome p");
    if (title) title.innerHTML = `Willkommen zurück, <span>${escapeLiveHtml(name)}</span>`;
    if (copy) copy.textContent = "Deine gespeicherten Bewerbungen, offenen Dokumente und Fristen werden automatisch aktualisiert.";
  }

  buildNotificationDrawer();
  updateLiveDeadlineUi();
  liveTicker = window.setInterval(updateLiveDeadlineUi, 1000);

  settings.lastVisitAt = new Date().toISOString();
  saveLiveSettings(settings);
}

function buildNotificationDrawer() {
  const trigger = document.querySelector(".topbar-icon-button");
  if (!trigger || document.getElementById("notificationDrawer")) return;

  trigger.setAttribute("aria-expanded", "false");
  trigger.insertAdjacentHTML("afterend", `
    <aside class="notification-drawer" id="notificationDrawer" hidden>
      <header>
        <div><span>Live Center</span><h2>Benachrichtigungen</h2></div>
        <button type="button" id="closeNotificationDrawer" aria-label="Schließen">×</button>
      </header>
      <div class="notification-live-clock">
        <span>Aktuelle Zeit</span>
        <strong id="notificationLiveClock">–</strong>
        <small>Deadline-Berechnung: Europe/Berlin</small>
      </div>
      <div class="notification-items" id="notificationItems"></div>
    </aside>
  `);

  const drawer = document.getElementById("notificationDrawer");
  const close = () => {
    drawer.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
  };

  trigger.addEventListener("click", () => {
    drawer.hidden = !drawer.hidden;
    trigger.setAttribute("aria-expanded", String(!drawer.hidden));
  });
  document.getElementById("closeNotificationDrawer")?.addEventListener("click", close);
  document.addEventListener("click", (event) => {
    if (!drawer.hidden && !drawer.contains(event.target) && !trigger.contains(event.target)) close();
  });
}

function updateLiveDeadlineUi() {
  const items = getDeadlineItemsForLiveUi();
  const now = Date.now();
  const clock = document.getElementById("notificationLiveClock");
  if (clock) {
    clock.textContent = new Intl.DateTimeFormat("de-DE", {
      timeZone: DEADLINE_TIME_ZONE, weekday: "short", day: "2-digit", month: "2-digit",
      year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit"
    }).format(new Date());
  }

  const dated = items.map((item) => ({
    ...item,
    timestamp: berlinDeadlineTimestamp(item.date)
  })).filter((item) => Number.isFinite(item.timestamp)).sort((a, b) => a.timestamp - b.timestamp);

  const next = dated.find((item) => item.timestamp >= now) || dated[dated.length - 1];
  const value = document.getElementById("nextDeadlineDays");
  const label = document.getElementById("nextDeadlineText");

  if (next && value && label) {
    const difference = next.timestamp - now;
    value.textContent = formatCountdown(difference, true);
    value.dataset.state = deadlineState(difference);
    label.textContent = `${next.university.shortName} · ${difference < 0 ? "Frist abgelaufen" : "bis zur Bewerbungsfrist"}`;
  }

  document.querySelectorAll("[data-live-deadline]").forEach((node) => {
    const timestamp = berlinDeadlineTimestamp(node.dataset.liveDeadline);
    if (!Number.isFinite(timestamp)) return;
    const difference = timestamp - now;
    node.textContent = formatCountdown(difference);
    node.dataset.state = deadlineState(difference);
  });

  const notificationItems = document.getElementById("notificationItems");
  const dot = document.querySelector(".notification-dot");
  if (!notificationItems) return;

  const notices = items.map((item) => {
    if (!item.date) {
      return {
        state: "review",
        title: `${item.university.shortName}: Frist prüfen`,
        text: "Für dieses Programm ist keine eindeutige Frist gespeichert.",
        url: item.officialUrl
      };
    }
    const timestamp = berlinDeadlineTimestamp(item.date);
    const difference = timestamp - now;
    const state = deadlineState(difference);
    return {
      state,
      title: `${item.university.shortName} · ${item.program.plainName || item.program.name}`,
      text: formatCountdown(difference),
      meta: item.verified ? "Als verifiziert markiert" : "Gespeicherte Frist · offiziell gegenprüfen",
      url: item.officialUrl
    };
  }).sort((a, b) => {
    const order = { expired: 0, critical: 1, urgent: 2, review: 3, normal: 4 };
    return order[a.state] - order[b.state];
  });

  notificationItems.innerHTML = notices.length ? notices.map((notice) => `
    <article class="notification-item ${notice.state}">
      <span class="notification-status"></span>
      <div>
        <strong>${escapeLiveHtml(notice.title)}</strong>
        <p>${escapeLiveHtml(notice.text)}</p>
        ${notice.meta ? `<small>${escapeLiveHtml(notice.meta)}</small>` : ""}
        ${notice.url ? `<a href="${escapeLiveHtml(notice.url)}" target="_blank" rel="noopener noreferrer">Offizielle Seite öffnen →</a>` : ""}
      </div>
    </article>
  `).join("") : `<div class="notification-empty"><strong>Noch keine Bewerbung</strong><p>Nach dem Speichern erscheinen hier Live-Fristen und Hinweise.</p></div>`;

  if (dot) dot.hidden = !notices.some((notice) => ["expired", "critical", "urgent", "review"].includes(notice.state));
}

function escapeLiveHtml(value) {
  return String(value ?? "").replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  })[character]);
}

document.addEventListener("DOMContentLoaded", initLiveDashboard);
window.addEventListener("beforeunload", () => window.clearInterval(liveTicker));
