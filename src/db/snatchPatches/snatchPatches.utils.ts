import { PatchRecord, PatchRecordRaw } from "./snatchPatches.types";

export const parseRawPatches = (rawPatches: PatchRecordRaw[]) => {
  return rawPatches.map(
    (c) =>
      ({
        ...c,
        patch_geometry: JSON.parse(c.patch_geometry),
      } as PatchRecord)
  );
};
