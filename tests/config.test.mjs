import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const appConfig = JSON.parse(
  await readFile(new URL("../app.json", import.meta.url), "utf8"),
).expo;

test("keeps phones portrait-only and iPad natively landscape while rendering full-screen", () => {
  assert.equal(appConfig.orientation, "portrait");
  assert.equal(appConfig.ios.supportsTablet, true);
  assert.equal(appConfig.ios.requireFullScreen, false);
  assert.equal(appConfig.ios.infoPlist["UIRequiresFullScreen~ipad"], true);
  assert.deepEqual(appConfig.ios.infoPlist.UISupportedInterfaceOrientations, [
    "UIInterfaceOrientationPortrait",
  ]);
  assert.deepEqual(appConfig.ios.infoPlist["UISupportedInterfaceOrientations~ipad"], [
    "UIInterfaceOrientationLandscapeRight",
  ]);
  // A global Expo initial mask overrides the per-device supported orientations.
  assert.equal(appConfig.plugins[0], "expo-screen-orientation");
  assert.ok(appConfig.plugins.includes("./plugins/withIOSSceneLifecycle"));
});

test("native splash is a plain app-blue surface matching the custom splash", async () => {
  const splash = appConfig.plugins.find((plugin) => Array.isArray(plugin) && plugin[0] === "expo-splash-screen")[1];
  const theme = await readFile(new URL("../src/utils/theme.js", import.meta.url), "utf8");
  assert.equal(splash.backgroundColor, theme.match(/blue: "(#[0-9A-F]{6})"/i)[1]);

  // The plugin always draws a centered image. Keep it fully transparent so no
  // placeholder or logo appears before the custom splash (issue #45).
  const png = await readFile(new URL(`../${splash.image}`, import.meta.url));
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  assert.equal(png[24], 8, "8-bit channels");
  assert.equal(png[25], 6, "RGBA");
  const idat = [];
  for (let offset = 8; offset < png.length;) {
    const length = png.readUInt32BE(offset);
    if (png.toString("ascii", offset + 4, offset + 8) === "IDAT") idat.push(png.subarray(offset + 8, offset + 8 + length));
    offset += length + 12;
  }
  const { inflateSync } = await import("node:zlib");
  const pixels = inflateSync(Buffer.concat(idat));
  const stride = width * 4 + 1;
  assert.equal(pixels.length, stride * height);
  for (let row = 0; row < height; row += 1) {
    // All-zero RGBA rows stay zero under every PNG filter type.
    assert.ok(pixels.subarray(row * stride + 1, (row + 1) * stride).every((byte) => byte === 0), `row ${row} is transparent`);
  }
});
