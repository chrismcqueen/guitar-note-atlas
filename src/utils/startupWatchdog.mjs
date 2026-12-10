// Audio preparation already ends in an error with Retry within about 19 s
// (15 s native load, then 4 s per fallback player). This deadline only covers
// work that has no deadline of its own: fonts and saved preferences.
export const STARTUP_WATCHDOG_MS = 25000;

export const STARTUP_STALLED_MESSAGE = "Startup is taking longer than expected.";
export const STARTUP_STALLED_DETAIL = "Continue to open the app. Some fonts or saved settings may not load.";
export const STARTUP_CONTINUE_LABEL = "Continue";

/**
 * Returns "ready", "audioError", "stalled" or "loading".
 * A stall is reported only for steps the audio Retry cannot recover (fonts,
 * saved preferences, audio settings), even if audio has also failed. Continue
 * stops waiting for those steps only: audio then loads with default settings
 * and keeps its own deadlines and Retry.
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
  const stepsReady = continued || (fontsReady && preferencesReady && audioSettingsReady);
  if (stepsReady && audioReady) return "ready";
  if (timedOut && !stepsReady) return "stalled";
  if (audioError) return "audioError";
  return "loading";
}
