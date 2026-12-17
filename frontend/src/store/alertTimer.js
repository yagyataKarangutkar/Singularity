const activeTimers = new Map();

export const DEFAULT_SILENCE_TIMEOUT_MS = 90000;

/**
 * Schedule a 90-second silence timer keyed by alertKey (hospitalId:sentAt).
 * Runs at store/app level so navigating between pages never cancels or duplicates it.
 */
export function scheduleSilenceTimer(alertKey, onTimeout, timeoutMs = DEFAULT_SILENCE_TIMEOUT_MS) {
  if (!alertKey || activeTimers.has(alertKey)) return;
  const handle = setTimeout(() => {
    activeTimers.delete(alertKey);
    onTimeout();
  }, timeoutMs);
  activeTimers.set(alertKey, handle);
}

export function cancelSilenceTimer(alertKey) {
  if (!alertKey) return;
  const handle = activeTimers.get(alertKey);
  if (handle !== undefined) {
    clearTimeout(handle);
    activeTimers.delete(alertKey);
  }
}

export function cancelAllSilenceTimers() {
  for (const handle of activeTimers.values()) {
    clearTimeout(handle);
  }
  activeTimers.clear();
}

export function getActiveSilenceTimerCount() {
  return activeTimers.size;
}
