
export type InsertTerritoryOwnerInput = {
  contenderOwnerIds: number[];
  territoryId: number;
  arenaCode: string;
}

export type TerritoryOwnerRecord = {
  readonly contender_id: number;
  readonly territory_id: number;
  readonly snatch_arena_code: string;
}