// Audio preparation already ends in an error with Retry within about 19 s
// (15 s native load, then 4 s per fallback player). This deadline only covers
// work that has no deadline of its own: fonts and saved preferences.
export const STARTUP_WATCHDOG_MS = 25000;

export const STARTUP_STALLED_MESSAGE = "Startup is taking longer than expected.";
export const STARTUP_STALLED_DETAIL = "Continue to open the app. Some fonts or saved settings may not load.";
export const STARTUP_CONTINUE_LABEL = "Continue";

/**
 * Returns "ready", "audioError", "stalled" or "loading".
 * A stall is reported only for steps the audio Retry cannot recover; while
 * only audio is pending, its own timeouts decide.
 */
export function getStartupStatus({
  fontsReady,
  preferencesReady,
  audioSettingsReady,
  audioReady,
  audioError,
  timedOut,
  continued,
}) {
  if (continued || (fontsReady && preferencesReady && audioReady)) return "ready";
  if (audioError) return "audioError";
  if (timedOut && !(fontsReady && preferencesReady && audioSettingsReady)) return "stalled";
  return "loading";
}
