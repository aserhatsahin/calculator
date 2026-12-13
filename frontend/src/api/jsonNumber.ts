/** The JSON number grammar (RFC 8259, section 6). */
const JSON_NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;

/** Reports whether text is a valid JSON number literal. */
export function isJsonNumber(text: string): boolean {
  return JSON_NUMBER.test(text);
}
