export const PHONE_KEY_TITLE_PADDING = 12;

// Android's ReactTextView re-fits adjustsFontSizeToFit text in onDraw against
// the view's full width, padding included, but lays the text out inside the
// padding. The fitted size can then be too large for the padded box, so the
// line wraps after "/" and numberOfLines={1} hides the flat ("D#/" without
// "Eb"). On Android the side padding becomes a narrower box with the same
// centre and content area, so the fit width and layout width agree.
export const phoneKeyTitleBox = ({ platform, titleWidth, padding = PHONE_KEY_TITLE_PADDING }) => {
  if (platform !== "android" || padding <= 0) {
    return { width: titleWidth, marginLeft: -titleWidth / 2, paddingHorizontal: padding };
  }
  const width = Math.max(0, titleWidth - 2 * padding);
  return { width, marginLeft: -width / 2, paddingHorizontal: 0 };
};
