import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";

import { IOS_FONT_NAMES, resolveFontFamily } from "../src/utils/fonts.mjs";

const root = new URL("../", import.meta.url);
const FONTS = {
  blackout: ["Blackout-Midnight.ttf", "Blackout-Midnight"],
  basicManual: ["SVBasicManual-Bold.ttf", "SVBasicManual-Bold"],
  jrHand: ["jr-hand.ttf", "Jrhand"],
  opus: ["OpusTextStd.otf", "OpusTextStd"],
  opusChords: ["OpusChordsSansStd.otf", "OpusChordsSansStd"],
  proletarsk: ["Proletarsk.ttf", "Proletarsk"],
};
const pathOf = (file) => `./src/utils/fonts/${file}`;
const fontPlugin = JSON.parse(readFileSync(new URL("app.json", root), "utf8"))
  .expo.plugins.find((plugin) => Array.isArray(plugin) && plugin[0] === "expo-font")[1];

test("iOS resolves each nickname to the font's PostScript name", () => {
  assert.deepEqual(Object.keys(IOS_FONT_NAMES).sort(), Object.keys(FONTS).sort());
  for (const [nickname, [, postScriptName]] of Object.entries(FONTS)) {
    assert.equal(resolveFontFamily(nickname, "ios"), postScriptName);
  }
});

test("Android and web keep the nickname, which the plugin registers on Android", () => {
  for (const [nickname, [file]] of Object.entries(FONTS)) {
    assert.equal(resolveFontFamily(nickname, "android"), nickname);
    assert.equal(resolveFontFamily(nickname, "web"), nickname);
    const entry = fontPlugin.android.fonts.find((font) => font.fontFamily === nickname);
    assert.ok(entry, `${nickname} is registered on Android`);
    assert.equal(entry.fontDefinitions[0].path, pathOf(file));
    assert.ok(existsSync(new URL(pathOf(file), root)), `${file} exists`);
  }
});

test("iOS embeds the same six font files", () => {
  const files = Object.values(FONTS).map(([file]) => pathOf(file));
  assert.deepEqual([...fontPlugin.ios.fonts].sort(), files.sort());
  for (const file of files) assert.ok(existsSync(new URL(file, root)), `${file} exists`);
});

test("an unknown nickname throws", () => {
  assert.throws(() => resolveFontFamily("comicSans", "ios"), /Unknown font nickname/);
  assert.throws(() => resolveFontFamily("toString", "android"), /Unknown font nickname/);
});

test("no source file sets fontFamily to a raw string, which iOS would not find", () => {
  const sources = ["App.js", ...readdirSync(new URL("src", root), { recursive: true }).map((file) => `src/${file}`)]
    .filter((file) => /\.(jsx?|mjs)$/.test(file) && !file.startsWith("src/utils/fonts"));
  const literal = /fontFamily(\s*:\s*|\s*=\s*\{?\s*)["'`]/;
  assert.ok(literal.test('fontFamily: "opus"') && literal.test("fontFamily='opus'") && !literal.test('fontFamily: font("opus")'));
  const offenders = sources.filter((file) => literal.test(readFileSync(new URL(file, root), "utf8")));
  assert.deepEqual(offenders, []);
});
