import assert from "node:assert/strict";
import test from "node:test";
import { getStartupStatus, STARTUP_WATCHDOG_MS } from "../src/utils/startupWatchdog.mjs";

const loaded = {
  fontsReady: true,
  preferencesReady: true,
  audioSettingsReady: true,
  audioReady: true,
  audioError: false,
  timedOut: false,
  continued: false,
};

test("startup opens the app once fonts, preferences and audio are ready", () => {
  assert.equal(getStartupStatus(loaded), "ready");
  assert.equal(getStartupStatus({ ...loaded, audioReady: false }), "loading");
});

test("the watchdog fires well after the audio path's own deadlines", () => {
  // 15 s native load plus the 4 s fallback player deadline.
  assert.ok(STARTUP_WATCHDOG_MS >= 15000 + 4000 + 5000);
});

test("fonts, saved preferences or audio settings that never load offer Continue after the deadline", () => {
  for (const stalled of ["fontsReady", "preferencesReady", "audioSettingsReady"]) {
    const state = { ...loaded, [stalled]: false, audioReady: false };
    assert.equal(getStartupStatus(state), "loading", `${stalled} before the deadline`);
    assert.equal(getStartupStatus({ ...state, timedOut: true }), "stalled", stalled);
    assert.equal(getStartupStatus({ ...state, timedOut: true, continued: true }), "ready", `${stalled} after Continue`);
  }
});

test("pending or failed audio keeps its own Retry instead of a competing stall message", () => {
  const audioPending = { ...loaded, audioReady: false, timedOut: true };
  assert.equal(getStartupStatus(audioPending), "loading");
  assert.equal(getStartupStatus({ ...audioPending, audioError: true }), "audioError");
  assert.equal(getStartupStatus({ ...audioPending, audioError: true, fontsReady: false }), "audioError");
});
