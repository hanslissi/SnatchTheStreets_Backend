export type SnatchPatchRecord = {
  id: number;
  contender_id: number;
  snatch_time: Date;
  patch_geometry: string;
};

export type CreateSnatchPatchInput = {
  contenderId: number;
  lineString: string;
};

export type CreateSnatchPatchInsertResult = {
  id: number;
};
