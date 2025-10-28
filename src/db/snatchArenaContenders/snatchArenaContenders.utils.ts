import {
  ContenderRecord,
  ContenderRecordRaw,
} from "./snatchArenaContenders.types";

export const parseRawContenders = (rawContenders: ContenderRecordRaw[]) => {
  return rawContenders.map(
    (c) =>
      ({
        ...c,
        territory_geometry: JSON.parse(c.territory_geometry),
      } as ContenderRecord)
  );
};
