const SMS_MAX_LENGTH = 1600;

// Break at a paragraph or line where possible, then at a space, and only cut
// inside a word when there is nothing better in the second half of the part.
export function splitMessage(text: string): string[] {
  const parts: string[] = [];
  let rest = text;
  while (rest.length > SMS_MAX_LENGTH) {
    const window = rest.slice(0, SMS_MAX_LENGTH + 1);
    let end = ["\n\n", "\n", " "]
      .map((separator) => window.lastIndexOf(separator))
      .find((index) => index >= SMS_MAX_LENGTH / 2);
    if (end === undefined) {
      end = SMS_MAX_LENGTH;
      // Keep an emoji's two halves together.
      if (/[\uD800-\uDBFF]/.test(rest[end - 1]!)) end--;
    }
    parts.push(rest.slice(0, end).trimEnd());
    rest = rest.slice(end).trimStart();
  }
  if (rest || parts.length === 0) parts.push(rest);
  return parts;
}
