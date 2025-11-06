
export type InsertTerritoryOwnerInput = {
  contenderOwnerIds: number[];
  territoryId: number;
  arenaCode: string;
}

export type TerritoryOwnerRecord = {
  contender_id: number;
  territory_id: number;
  snatch_arena_code: string;
}