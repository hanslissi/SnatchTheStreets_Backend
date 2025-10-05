import { SnatchPatchRecord, SnatchPatchRecordRaw } from "./snatchPatches.types";

export const parseRawPatches = (rawPatches: SnatchPatchRecordRaw[]) => {
  return rawPatches.map(
    (c) =>
      ({
        ...c,
        patch_geometry: JSON.parse(c.patch_geometry),
      } as SnatchPatchRecord)
  );
};
