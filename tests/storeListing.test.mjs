import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { APP_STORE_URL, getStoreListing } from "../src/utils/storeListing.mjs";

test("iOS and web use the App Store listing", () => {
  assert.deepEqual(getStoreListing("ios"), { url: APP_STORE_URL });
  assert.deepEqual(getStoreListing("web"), { url: APP_STORE_URL });
});

test("App Store URL points at the Guitar Note Atlas listing", () => {
  assert.equal(APP_STORE_URL, "https://apps.apple.com/us/app/guitar-note-atlas/id971847390");
});

test("Android has no URL and reports it is unavailable", () => {
  const listing = getStoreListing("android");
  assert.equal(listing.url, null);
  assert.equal(listing.unavailableMessage, "Not available on Android yet");
});

test("unknown platforms never return a URL", () => {
  for (const platform of ["windows", "macos", "", undefined, null]) {
    const listing = getStoreListing(platform);
    assert.equal(listing.url, null);
    assert.ok(listing.unavailableMessage);
  }
});

test("Options.jsx does not hard-code store URLs", () => {
  const source = readFileSync(new URL("../src/components/Options.jsx", import.meta.url), "utf8");
  assert.equal(source.includes("apps.apple.com"), false);
  assert.equal(source.includes("play.google.com"), false);
});
