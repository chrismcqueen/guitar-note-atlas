import assert from "node:assert/strict";
import test from "node:test";

import { footerSelectedFillBottomOverlap, footerSelectedFillOverlap, getFooterGeometry } from "../src/utils/footerSelection.mjs";
import { getAppViewport } from "../src/utils/orientation.mjs";

// Models Yoga's pixel-grid rounding for the footer's twelve degree boxes:
// a node's position is rounded relative to its parent, while its width is
// rounded from its absolute edges. Returns native edges in layout pixels.
const degreeBoxEdges = ({ pixelWidth, pixelHeight, density, platform, selected = Array(12).fill(true) }) => {
  const window = { width: pixelWidth / density, height: pixelHeight / density };
  const viewport = getAppViewport({ window, platform, tablet: Math.min(window.width, window.height) >= 600 });
  const { degreeWidth, actionWidth } = getFooterGeometry(viewport.dimensions, { left: 0, right: 0 });
  const rowLeft = (viewport.dimensions.width - 2 * actionWidth - 12 * degreeWidth) / 2 + actionWidth;
  const rowNative = Math.round(rowLeft * density);
  const boxes = selected.map((isSelected, k) => {
    const absoluteLeft = rowLeft + k * degreeWidth;
    const left = rowNative + Math.round(k * degreeWidth * density);
    const widthTo = (extra) => Math.round((absoluteLeft + degreeWidth + extra) * density) - Math.round(absoluteLeft * density);
    const overlap = footerSelectedFillOverlap({
      platform,
      pixelRatio: density,
      viewportScale: viewport.scale,
      selected: isSelected,
      nextSelected: Boolean(selected[k + 1]),
    });
    return { left, right: left + widthTo(0), fillRight: left + widthTo(overlap), selected: isSelected };
  });
  return { boxes, viewport };
};

// Pixels between two adjacent selected boxes that neither blue fill covers.
const uncoveredSeams = (boxes, key) => boxes.slice(0, -1)
  .filter((box, k) => box.selected && boxes[k + 1].selected && boxes[k + 1].left > box[key])
  .map((box) => box[key]);

const pixel10 = { pixelWidth: 1080, pixelHeight: 2424, density: 2.625 };

test("Pixel 10 at 420dpi leaves one-pixel seams between selected footer boxes without the fill overlap", () => {
  const { boxes, viewport } = degreeBoxEdges({ ...pixel10, platform: "android" });
  assert.equal(viewport.scale, 1);
  assert.equal(viewport.rotated, true);
  // Canvas x maps to screen y in the rotated shell; these match the emulator.
  assert.deepEqual(uncoveredSeams(boxes, "right"), [608, 1091, 1574]);
});

test("Android selected fills overlap their selected neighbour on the Pixel 10", () => {
  const { boxes } = degreeBoxEdges({ ...pixel10, platform: "android" });
  assert.deepEqual(uncoveredSeams(boxes, "fillRight"), []);
  assert.equal(footerSelectedFillOverlap({ platform: "android", pixelRatio: 2.625, viewportScale: 1, selected: true, nextSelected: true }), 2 / 2.625);
});

test("Android scaled tablet canvas has no seams between selected footer boxes", () => {
  const tablet = { pixelWidth: 2208, pixelHeight: 1840, density: 2.625, platform: "android" };
  const { boxes, viewport } = degreeBoxEdges(tablet);
  assert.equal(viewport.rotated, false);
  assert.ok(viewport.scale < 1);
  assert.notDeepEqual(uncoveredSeams(boxes, "right"), []);
  assert.deepEqual(uncoveredSeams(boxes, "fillRight"), []);
  // At least two device pixels after the canvas scale is applied.
  const overlap = footerSelectedFillOverlap({ platform: "android", pixelRatio: 2.625, viewportScale: viewport.scale, selected: true, nextSelected: true });
  assert.ok(overlap * 2.625 * viewport.scale >= 2);
});

test("selected/unselected edges never move on Android", () => {
  const selected = [true, false, true, true, false, true, true, true, false, false, true, false];
  const { boxes } = degreeBoxEdges({ ...pixel10, platform: "android", selected });
  boxes.forEach((box, k) => {
    const extends_ = box.fillRight !== box.right;
    assert.equal(extends_, Boolean(selected[k] && selected[k + 1]));
  });
});

test("iOS and web keep the exact old footer rendering", () => {
  for (const platform of ["ios", "web"]) {
    for (const viewportScale of [1, 0.84]) {
      assert.equal(footerSelectedFillOverlap({ platform, pixelRatio: 3, viewportScale, selected: true, nextSelected: true }), 0);
    }
  }
  const { boxes } = degreeBoxEdges({ ...pixel10, platform: "ios" });
  boxes.forEach((box) => assert.equal(box.fillRight, box.right));
  assert.deepEqual(getFooterGeometry({ width: 923.4285714285714, height: 411.42857142857144 }, { left: 0, right: 0 }),
    { scale: 1, degreeWidth: 46, actionWidth: 100, paddingLeft: 0, paddingRight: 0 });
});

test("unselected boxes and the last box never extend", () => {
  assert.equal(footerSelectedFillOverlap({ platform: "android", pixelRatio: 2.625, selected: false, nextSelected: true }), 0);
  assert.equal(footerSelectedFillOverlap({ platform: "android", pixelRatio: 2.625, selected: true, nextSelected: false }), 0);
});

// Issue: a half-blended pixel row between the degree boxes and the blue
// bottom border at 420dpi shows as a faint line under selected boxes.
test("Android selected boxes extend their fill at least two device pixels over the bottom border", () => {
  for (const density of [2.625, 2, 2.75, 3, 3.5]) {
    for (const viewportScale of [1, 0.84]) {
      const overlap = footerSelectedFillBottomOverlap({ platform: "android", pixelRatio: density, viewportScale, selected: true });
      assert.ok(overlap * density * viewportScale >= 2);
      // Stays inside the 8pt blue border below the row.
      assert.ok(overlap <= 8);
    }
  }
  assert.equal(footerSelectedFillBottomOverlap({ platform: "android", pixelRatio: 2.625, selected: true }), 2 / 2.625);
});

test("unselected boxes, iOS and web never extend the fill below the row", () => {
  assert.equal(footerSelectedFillBottomOverlap({ platform: "android", pixelRatio: 2.625, selected: false }), 0);
  for (const platform of ["ios", "web"]) {
    assert.equal(footerSelectedFillBottomOverlap({ platform, pixelRatio: 3, viewportScale: 1, selected: true }), 0);
  }
});

test("bottom overlap leaves the side overlap between selected boxes unchanged", () => {
  const { boxes } = degreeBoxEdges({ ...pixel10, platform: "android" });
  assert.deepEqual(uncoveredSeams(boxes, "fillRight"), []);
  assert.equal(footerSelectedFillOverlap({ platform: "android", pixelRatio: 2.625, viewportScale: 1, selected: true, nextSelected: false }), 0);
});
