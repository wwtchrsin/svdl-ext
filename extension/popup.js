// Popup window logic.

import { getFileName, getFileUrl, getVideo, startDownload } from "./api.js";
import { MAX_POLL_FAILURES, POLL_INTERVAL_MS } from "./config.js";
import { LANGUAGES, setLanguage, t } from "./i18n.js";
import {
  extensionApi,
  findJob,
  loadSettings,
  randomLabel,
  removeJob,
  saveJob,
  saveSettings,
} from "./settings.js";

const $ = (id) => document.getElementById(id);
const mainView = $("main-view");
const settingsView = $("settings-view");
const statusBox = $("status");
const labelInput = $("label");
const languageSelect = $("language");
const qualityButtons = [...document.querySelectorAll("[data-quality]")];

const settings = await loadSettings();

// ---------- Status field ----------

// What the status field shows now. Kept so that it can be redrawn in another language.
//   key:   translation key of the text (optional)
//   text:  text from the server, shown as is (optional)
//   path:  path to the downloaded file (optional)
//   error: whether this is an error
let status = { key: "idle" };

function renderStatus() {
  const { key, text, path, error = false } = status;
  statusBox.classList[key === "idle" ? "remove" : "add"]("activated")
  statusBox.classList.toggle("error", error);
  statusBox.textContent = [key && t(key), text].filter(Boolean).join("\n");
  if (path) {
    const link = document.createElement("a");
    link.href = getFileUrl(path);
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = getFileName(path);
    statusBox.append(link);
  }
}

function setStatus(newStatus) {
  status = newStatus;
  renderStatus();
  // The latest yt-dlp output is at the bottom; everything else is read from the top.
  statusBox.scrollTop = status.key ? 0 : statusBox.scrollHeight;
}

// ---------- Downloading ----------

// Number of the current operation. A new download makes the previous one outdated,
// and outdated operations must not touch the status field any more.
let currentRun = 0;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Returns the URL of the current page, or undefined if it is not a web page. */
async function getPageUrl() {
  const [tab] = await extensionApi.tabs.query({ active: true, currentWindow: true });
  return /^https?:/.test(tab?.url ?? "") ? tab.url : undefined;
}

/** Polls the server and shows the progress until the download finishes or fails. */
async function pollDownload(uid, run) {
  let failures = 0;
  while (run === currentRun) {
    let video;
    try {
      video = await getVideo(uid);
      failures = 0;
    } catch (error) {
      console.warn("Status request failed:", error);
      failures += 1;
    }
    if (run !== currentRun) return;

    if (video) {
      // yt-dlp redraws its progress line with "\r"; show every update on its own line.
      const text = (video.message ?? "").replace(/\r\n?/g, "\n").trim();
      if (!video.found || video.error) {
        setStatus({ key: "downloadError", text, error: true });
        return;
      }
      if (video.url) {
        setStatus({ key: "done", path: video.url });
        return;
      }
      setStatus(text ? { text } : { key: "waiting" });
    } else if (failures >= MAX_POLL_FAILURES) {
      setStatus({ key: "connectionError", error: true });
      return;
    }
    await sleep(POLL_INTERVAL_MS);
  }
}

/** Handles a click on the download button. */
async function download() {
  const run = ++currentRun;
  const pageUrl = await getPageUrl();
  if (run !== currentRun) return;
  if (!pageUrl) {
    setStatus({ key: "pageError", error: true });
    return;
  }

  setStatus({ key: "starting" });
  let uid;
  try {
    uid = await startDownload({
      url: pageUrl,
      quality: settings.quality,
      label: settings.label,
    });
  } catch (error) {
    console.warn("Download request failed:", error);
    if (run === currentRun) setStatus({ key: "startError", error: true });
    return;
  }
  if (run !== currentRun) return;
  await saveJob(pageUrl, uid);
  await pollDownload(uid, run);
}

/**
 * Browsers destroy the popup as soon as it loses focus, while the server goes on
 * downloading. So when the popup opens, pick up the download started from this page.
 */
async function resumeDownload() {
  const run = ++currentRun;
  const pageUrl = await getPageUrl();
  const uid = pageUrl && (await findJob(pageUrl));
  if (!uid || run !== currentRun) return;

  // The server may have forgotten an old download; that is not an error.
  const video = await getVideo(uid).catch(() => undefined);
  if (run !== currentRun) return;
  if (video?.found === false) {
    await removeJob(pageUrl);
    return;
  }
  await pollDownload(uid, run);
}

// ---------- Quality ----------

function renderQuality() {
  for (const button of qualityButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.quality === settings.quality));
  }
}

for (const button of qualityButtons) {
  button.addEventListener("click", () => {
    settings.quality = button.dataset.quality;
    renderQuality();
    saveSettings({ quality: settings.quality });
  });
}

// ---------- Settings ----------

function showSettings(visible) {
  mainView.hidden = visible;
  settingsView.hidden = !visible;
  // A cleared field means the previous label is still in use.
  labelInput.value = settings.label;
}

function setLabel(label) {
  settings.label = label;
  saveSettings({ label });
}

$("open-settings").addEventListener("click", () => showSettings(true));
$("close-settings").addEventListener("click", () => showSettings(false));

// Settings are saved at once, because the popup may be closed at any moment.
labelInput.addEventListener("input", () => {
  const label = labelInput.value.trim();
  if (label) setLabel(label);
});

$("random-label").addEventListener("click", () => {
  setLabel(randomLabel());
  labelInput.value = settings.label;
});

for (const [code, name] of Object.entries(LANGUAGES)) {
  languageSelect.add(new Option(name, code));
}

languageSelect.addEventListener("change", () => {
  settings.language = languageSelect.value;
  setLanguage(settings.language);
  renderStatus();
  saveSettings({ language: settings.language });
});

// ---------- Start ----------

setLanguage(settings.language);
languageSelect.value = settings.language;
renderQuality();
renderStatus();
$("download").addEventListener("click", download);
resumeDownload();
