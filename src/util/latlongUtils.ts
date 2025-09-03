/**
 * Makes a PostGIS LINESTRING from the given points
 * @param points points in the format: [[x, y], [x, y], ...]
 * @returns a PostGIS like "LINESTRING(x y,x y,...)"
 */
export const makeLineString = (points: number[][]) => {
  return `LINESTRING(${points.map((p) => `${p[0]} ${p[1]}`).join(",")})`;
};
