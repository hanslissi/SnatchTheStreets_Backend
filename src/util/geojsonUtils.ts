import { GeoJSONMultiPolygon, GeoJSONPolygon } from "../types/geoSchemas";

type GeoJSONKind = "polygon" | "multipolygon";

type GeoJSONType<K extends GeoJSONKind> = K extends "polygon"
  ? GeoJSONPolygon
  : GeoJSONMultiPolygon;

export type ParsedGeoJSON<
  T,
  InputKey extends keyof T,
  OutputKey extends string,
  Kind extends GeoJSONKind
> = Omit<T, InputKey> & {
  [K in OutputKey]: GeoJSONType<Kind> | null;
};

/**
 * Generic parser that converts any given GeoJSON string field in a record list into a parsed JSON.
 *
 * @param records - Array of records to parse
 * @param inputKey - The key of the JSON string field (e.g. "territory_geometry_geojson_str")
 * @param outputKey - The desired output key name (e.g. "territory_geometry_geojson")
 * @param geojsonKind - The kind of GeoJSON object that should be the result of the field (GeoJSONKind)
 */
export function parseGeoJSONField<
  T extends Record<string, any>,
  InputKey extends keyof T,
  OutputKey extends string,
  Kind extends GeoJSONKind
>(
  records: T[],
  inputKey: InputKey,
  outputKey: OutputKey,
  geojsonKind: Kind
): ParsedGeoJSON<T, InputKey, OutputKey, Kind>[] {
  return records.map((record) => {
    const { [inputKey]: removed, ...rest } = record;
    return {
      ...rest,
      [outputKey]: removed ? (JSON.parse(removed as string) as GeoJSONType<Kind>) : null,
    } as ParsedGeoJSON<T, InputKey, OutputKey, Kind>;
  });
}
