import assert from "node:assert/strict";
import test from "node:test";

import { TABLET_TUTORIAL_FOOTER_BAR_FRACTION, TUTORIAL_FOOTER_BAR_PAGES, tutorialBackBottom } from "../src/utils/tutorialLayout.mjs";

// Tablet tutorial images are 2048 pixels tall. On pages 20 and 21 the footer
// bar starts 212 pixels above the bottom (CLEAR glyphs span 73-140 above it)
// and the neck drawing ends about 335 pixels above the bottom.
const IMAGE_HEIGHT = 2048;
const CLEAR_TOP = 140 / IMAGE_HEIGHT;
const NECK_BOTTOM = 335 / IMAGE_HEIGHT;
const BACK_PADDING = 12;
const BACK_TEXT_HEIGHT = 22;

const tablets = [
  { name: "iPad Pro 12.9", height: 1024, insetBottom: 20 },
  { name: "iPad 10th gen", height: 820, insetBottom: 20 },
  { name: "Pixel Tablet", height: 800, insetBottom: 0 },
  { name: "Galaxy Tab A11", height: 800, insetBottom: 24 },
];

test("pages 20 and 21 are the footer-bar pages", () => {
  assert.deepEqual(TUTORIAL_FOOTER_BAR_PAGES.map((page) => page + 1), [20, 21]);
});

test("tablet Back label sits above CLEAR and below the neck on pages 20 and 21", () => {
  for (const { name, height, insetBottom } of tablets) {
    for (const page of TUTORIAL_FOOTER_BAR_PAGES) {
      const bottom = tutorialBackBottom({ page, isTablet: true, imageHeight: height, insetBottom });
      const textBottom = bottom + BACK_PADDING;
      const textTop = textBottom + BACK_TEXT_HEIGHT;
      assert.ok(bottom >= height * TABLET_TUTORIAL_FOOTER_BAR_FRACTION, `${name} page ${page + 1} box above footer`);
      assert.ok(textBottom > height * CLEAR_TOP, `${name} page ${page + 1} text above CLEAR`);
      assert.ok(textTop <= height * NECK_BOTTOM, `${name} page ${page + 1} text below neck`);
    }
  }
});

test("other tablet pages and all phone pages keep Back where it was", () => {
  for (let page = 0; page < 23; page += 1) {
    if (!TUTORIAL_FOOTER_BAR_PAGES.includes(page)) {
      assert.equal(tutorialBackBottom({ page, isTablet: true, imageHeight: 1024, insetBottom: 20 }), 20);
      assert.equal(tutorialBackBottom({ page, isTablet: true, imageHeight: 800, insetBottom: 0 }), 12);
    }
    assert.equal(tutorialBackBottom({ page, isTablet: false, imageHeight: 390, insetBottom: 0 }), 18);
    assert.equal(tutorialBackBottom({ page, isTablet: false, imageHeight: 390, insetBottom: 21 }), 21);
  }
});

test("unknown overlay height falls back to the old position", () => {
  assert.equal(tutorialBackBottom({ page: 19, isTablet: true, imageHeight: 0, insetBottom: 20 }), 20);
});
