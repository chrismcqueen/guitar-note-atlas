import assert from "node:assert/strict";
import test from "node:test";

import { PHONE_KEY_TITLE_PADDING, phoneKeyTitleBox } from "../src/utils/keyTitleLayout.mjs";

// Android re-fits adjustsFontSizeToFit text against the full view width but
// lays it out inside the padding. Both widths must match on Android.
const fitWidth = (box) => box.width;
const layoutWidth = (box) => box.width - 2 * box.paddingHorizontal;
const center = (box) => box.marginLeft + box.width / 2;

test("Android key title fits and lays out at the same width (no wrap after the sharp)", () => {
  // Pixel 9 landscape shell at 420dpi measured a ~387dp title box.
  for (const titleWidth of [387, 430, 220, 180]) {
    const box = phoneKeyTitleBox({ platform: "android", titleWidth });
    assert.equal(box.paddingHorizontal, 0);
    assert.equal(fitWidth(box), layoutWidth(box));
  }
});

test("Android key title keeps the same text area and centre as before", () => {
  const titleWidth = 387;
  const before = { width: titleWidth, marginLeft: -titleWidth / 2, paddingHorizontal: PHONE_KEY_TITLE_PADDING };
  const after = phoneKeyTitleBox({ platform: "android", titleWidth });
  assert.equal(layoutWidth(after), layoutWidth(before));
  assert.equal(center(after), center(before));
});

test("iOS and web key title box is unchanged", () => {
  for (const platform of ["ios", "web"]) {
    assert.deepEqual(phoneKeyTitleBox({ platform, titleWidth: 387 }), { width: 387, marginLeft: -193.5, paddingHorizontal: 12 });
  }
});

test("position titles keep their full unpadded width on every platform", () => {
  for (const platform of ["android", "ios", "web"]) {
    assert.deepEqual(phoneKeyTitleBox({ platform, titleWidth: 430, padding: 0 }), { width: 430, marginLeft: -215, paddingHorizontal: 0 });
  }
});
