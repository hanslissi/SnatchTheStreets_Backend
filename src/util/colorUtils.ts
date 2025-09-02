/**
 * @returns a random hex code for a color without a trailing '#' => 6 digit hex code
 */
export const randomHexColor = () => {
  return Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, "0");
};