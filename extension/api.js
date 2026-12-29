// Client for the svdl server.

import { API_URL, FILES_URL } from "./config.js";

/** Joins a base URL and a path, whether or not the base ends with a slash. */
const join = (base, path) => `${base.replace(/\/+$/, "")}/${path}`;

/**
 * Asks the server to start downloading the video found on a page.
 * @param {{url: string, quality: "high"|"medium"|"low", label: string}} request
 * @returns {Promise<string>} unique id of the video
 */
export async function startDownload({ url, quality, label }) {
  const response = await fetch(join(API_URL, "url"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url, quality, label }),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const { uid } = await response.json();
  if (!uid) throw new Error("The server did not return a uid");
  return uid;
}

/**
 * Gets the state of a download.
 * Rejects on temporary problems (no network, 5xx), so that the caller can retry.
 * @param {string} uid
 * @returns {Promise<{found: boolean, url?: string, error?: boolean, message?: string}>}
 */
export async function getVideo(uid) {
  const response = await fetch(join(API_URL, `video/${encodeURIComponent(uid)}`), {
    cache: "no-store",
  });
  if (response.status === 404) return { found: false };
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return { ...(await response.json()), found: true };
}

/**
 * Turns a path relative to the file server root into a full URL.
 * The server returns the path already URL-encoded, so it must not be encoded again.
 */
export const getFileUrl = (path) => join(FILES_URL, path);

/** Returns the human-readable file name from a URL-encoded path. */
export function getFileName(path) {
  const name = path.split("/").pop();
  try {
    return decodeURIComponent(name);
  } catch {
    return name; // Not a valid encoded string, show it as is.
  }
}
