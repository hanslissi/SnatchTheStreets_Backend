import {
  SnatchArenaContenderRecord,
  SnatchArenaContenderRecordRaw,
} from "./snatchArenaContenders.types";

export const parseRawContenders = (rawContenders: SnatchArenaContenderRecordRaw[]) => {
  return rawContenders.map(
    (c) =>
      ({
        ...c,
        territory_geometry: JSON.parse(c.territory_geometry),
      } as SnatchArenaContenderRecord)
  );
};
