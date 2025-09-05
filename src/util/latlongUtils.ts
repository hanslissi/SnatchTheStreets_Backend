/**
 * Makes a PostGIS LINESTRING from the given points
 * @param latLongPoints points in the format: [[lat (y), long (x)], [lat (y), long (x)], ...]
 * @returns a PostGIS like "LINESTRING(long lat,long lat,...)"
 */
export const makeLineString = (latLongPoints: number[][]) => {
  return `LINESTRING(${latLongPoints.map((p) => `${p[1]} ${p[0]}`).join(",")})`;
};
