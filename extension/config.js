// Server addresses and polling settings.
// To move to another server, change the two URLs below; nothing else depends on them.
// The API server must send CORS headers (Access-Control-Allow-Origin), as the current one does.

/** Base URL of the API server. */
export const API_URL = "http://localhost:3000";

/** Base URL of the file server that the downloaded videos are served from. */
export const FILES_URL = "http://localhost:3000";

/** Delay between two download status requests, in milliseconds. */
export const POLL_INTERVAL_MS = 1000;

/** How many status requests in a row may fail before polling is given up. */
export const MAX_POLL_FAILURES = 5;
