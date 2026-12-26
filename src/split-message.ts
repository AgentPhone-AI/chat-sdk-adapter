const SMS_MAX_LENGTH = 1600;
const SEPARATORS = ["\r\n\r\n", "\n\n", "\r\n", "\n", " "];
const graphemes = new Intl.Segmenter();

// Break at a paragraph or line where possible, then at a space, and only cut
// inside a word when there is nothing better in the second half of the part.
// Only the separator itself is dropped, so indentation survives.
export function splitMessage(text: string): string[] {
  const parts: string[] = [];
  let rest = text;
  while (rest.length > SMS_MAX_LENGTH) {
    const window = rest.slice(0, SMS_MAX_LENGTH + 1);
    const separator = SEPARATORS.find(
      (s) => window.lastIndexOf(s) >= SMS_MAX_LENGTH / 2
    );
    const end = separator
      ? window.lastIndexOf(separator)
      : // The start of the character at the limit, so an emoji stays whole.
        graphemes.segment(rest).containing(SMS_MAX_LENGTH)?.index ||
        SMS_MAX_LENGTH;
    parts.push(rest.slice(0, end));
    rest = rest.slice(end + (separator?.length ?? 0));
  }
  parts.push(rest);
  // The API has nothing to send for a blank part.
  const filled = parts.filter((part) => part.trim());
  return filled.length > 0 ? filled : [""];
}
