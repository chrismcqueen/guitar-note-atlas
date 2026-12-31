// Tutorial pages 20 and 21 (zero-based 19 and 20) draw the app footer bar,
// with its CLEAR label at the bottom left, into the page image itself.
export const TUTORIAL_FOOTER_BAR_PAGES = [19, 20];

// On the tablet images (2732 x 2048, stretched to the full overlay height)
// the footer bar's top edge is 212 image pixels above the bottom. The neck
// drawing above it ends about 335 pixels above the bottom, leaving clear paper
// for the Back label between them.
export const TABLET_TUTORIAL_FOOTER_BAR_FRACTION = 212 / 2048;

export const tutorialBackBottom = ({ page, isTablet, imageHeight, insetBottom = 0 }) => {
  const defaultBottom = Math.max(insetBottom, isTablet ? 12 : 18);
  if (!isTablet || !TUTORIAL_FOOTER_BAR_PAGES.includes(page) || !(imageHeight > 0)) return defaultBottom;
  return Math.max(defaultBottom, Math.ceil(imageHeight * TABLET_TUTORIAL_FOOTER_BAR_FRACTION));
};
