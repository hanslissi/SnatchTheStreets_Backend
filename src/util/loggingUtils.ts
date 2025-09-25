const codes = {
  text: {
    black: 30,
    red: 31,
    green: 32,
    yellow: 33,
    blue: 34,
    magenta: 35,
    cyan: 36,
    white: 37,
  },
  bg: {
    black: 40,
    red: 41,
    green: 42,
    yellow: 43,
    blue: 44,
    magenta: 45,
    cyan: 46,
    white: 47,
  },
} as const;

type TextColor = keyof typeof codes.text;
type BgColor = keyof typeof codes.bg;

const RESET = "\x1b[0m";

/**
 * Colorize a string with ANSI escape codes.
 *
 * @param text The text to colorize.
 * @param color Optional text color.
 * @param bgColor Optional background color.
 */
export function colorizeLogMsg(
  text: string,
  colorConfig: {
    color?: TextColor;
    bgColor?: BgColor;
  }
): string {
  const parts: number[] = [];
  const { color, bgColor } = colorConfig;

  if (color) parts.push(codes.text[color]);
  if (bgColor) parts.push(codes.bg[bgColor]);

  return parts.length > 0 ? `\x1b[${parts.join(";")}m${text}${RESET}` : text;
}
