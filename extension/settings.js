// Persistent user settings and the list of known downloads.

import { detectLanguage, LANGUAGES } from "./i18n.js";

// Firefox exposes the promise-based API as "browser", Chrome as "chrome".
export const extensionApi = globalThis.browser ?? globalThis.chrome;

const storage = extensionApi.storage.local;

export const QUALITIES = ["high", "medium", "low"];

/** How many recent downloads are remembered. */
const MAX_JOBS = 50;

/** Generates a random 16-character alphanumeric label. */
export function randomLabel() {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

/** Loads the settings, filling in defaults for missing or invalid values. */
export async function loadSettings() {
  const stored = await storage.get(["label", "quality", "language"]);
  const settings = {
    label: stored.label || randomLabel(),
    quality: QUALITIES.includes(stored.quality) ? stored.quality : "medium",
    language: stored.language in LANGUAGES ? stored.language : detectLanguage(),
  };
  // The random label must stay the same between launches.
  if (!stored.label) await storage.set({ label: settings.label });
  return settings;
}

/** Saves some of the settings, e.g. saveSettings({ quality: "low" }). */
export const saveSettings = (changes) => storage.set(changes);

// Downloads are stored as a list of [pageUrl, uid] pairs, oldest first.
async function loadJobs() {
  const { jobs } = await storage.get("jobs");
  return new Map(jobs ?? []);
}

/** Returns the uid of the last download started from the page, if any. */
export async function findJob(pageUrl) {
  return (await loadJobs()).get(pageUrl);
}

/** Remembers a download, so that its progress can be shown when the popup is reopened. */
export async function saveJob(pageUrl, uid) {
  const jobs = await loadJobs();
  jobs.delete(pageUrl); // Move the page to the end of the list.
  jobs.set(pageUrl, uid);
  await storage.set({ jobs: [...jobs].slice(-MAX_JOBS) });
}

/** Forgets the download started from the page. */
export async function removeJob(pageUrl) {
  const jobs = await loadJobs();
  if (jobs.delete(pageUrl)) await storage.set({ jobs: [...jobs] });
}
