export type SnatchPatchRecord = {
  id: number;
  user_id: number;
  snatch_arena_code: string;
  snatch_time: Date;
  patch_geometry: string;
};

export type CreateSnatchPatchInput = {
  userId: number;
  arenaCode: string;
  lineString: string;
};

export type CreateSnatchPatchInsertResult = {
  id: number;
};
