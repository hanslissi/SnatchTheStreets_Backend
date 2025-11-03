const createTableDBVersion = `
CREATE TABLE IF NOT EXISTS db_version (
  version INTEGER PRIMARY KEY,
  upgraded_at TIMESTAMP DEFAULT current_timestamp
);`;

const dropPkSnatchArenaContenders = `
ALTER TABLE snatch_arena_contenders 
DROP CONSTRAINT snatch_arena_contenders_pkey;`;

const snatchArenaContendersAddColumnId = `
ALTER TABLE snatch_arena_contenders
ADD COLUMN id INTEGER GENERATED ALWAYS AS IDENTITY;`;

const snatchArenaContendersAddTerritoryGeom = `
ALTER TABLE snatch_arena_contenders
ADD COLUMN territory_geometry geometry;`;

const snatchArenaContendersAddConstraintPk = `
ALTER TABLE snatch_arena_contenders
ADD CONSTRAINT snatch_arena_contenders_pkey PRIMARY KEY (id);`;

const snatchArenaContendersAddConstraingUnique = `
ALTER TABLE snatch_arena_contenders
ADD CONSTRAINT snatch_arena_contenders_unique UNIQUE (snatch_arena_code, user_id);`;

const updateSnatchArenaContenders = `
UPDATE snatch_arena_contenders AS c
SET territory_geometry = ST_MULTI(t.territory_geometry)
FROM territories t
WHERE t.snatch_arena_code = c.snatch_arena_code AND t.user_id = c.user_id;`;

const addColumnSnatchPatches = `
ALTER TABLE snatch_patches
ADD COLUMN contender_id INTEGER REFERENCES snatch_arena_contenders (id) ON DELETE CASCADE;`;

const updateSnatchPatches = `
UPDATE snatch_patches AS p
SET contender_id = c.id
FROM snatch_arena_contenders c
WHERE c.snatch_arena_code = p.snatch_arena_code AND c.user_id = p.user_id`;

const dropColumnUserIdSnatchPatches = `
ALTER TABLE snatch_patches
DROP COLUMN user_id;`;

const dropColumnArenaCodeSnatchPatches = `
ALTER TABLE snatch_patches
DROP COLUMN snatch_arena_code;`;

const alterColumnSnatchPatches = `
ALTER TABLE snatch_patches
ALTER COLUMN contender_id
SET NOT NULL;`;

const createFunctionSubtractTerritory = `
CREATE OR REPLACE FUNCTION subtract_territory(contenderId INT, arenaCode CHAR(6))
RETURNS VOID AS $$
BEGIN

  IF NOT EXISTS (
      SELECT 1
      FROM snatch_arenas
      WHERE arena_code = arenaCode
  ) THEN
      RAISE EXCEPTION 'Arena % does not exist', arenaCode
      USING ERRCODE = 'S4002',
            DETAIL = 'The provided arenaCode is invalid.';
  END IF;

  IF NOT EXISTS (
      SELECT 1
      FROM snatch_arena_contenders
      WHERE id = contenderId
        AND snatch_arena_code = arenaCode
  ) THEN
      RAISE EXCEPTION 'Contender % not found in arena %', contenderId, arenaCode
      USING ERRCODE = 'S4003',
            DETAIL = 'The provided contenderId does not exist in this arena.';
  END IF;

  UPDATE snatch_arena_contenders AS c
       SET territory_geometry = ST_Multi (
          ST_Difference (c.territory_geometry,to_subtract_c.territory_geometry)
       )
       FROM snatch_arena_contenders AS to_subtract_c
       WHERE to_subtract_c.id = contenderId
          AND c.id <> to_subtract_c.id
          AND c.snatch_arena_code = arenaCode;
END;
$$ LANGUAGE plpgsql;`;

const dropTableTerritories = "DROP TABLE IF EXISTS territories;";

export const dbV1MigrationQueryStatements = [
  createTableDBVersion,
  dropPkSnatchArenaContenders,
  snatchArenaContendersAddColumnId,
  snatchArenaContendersAddTerritoryGeom,
  snatchArenaContendersAddConstraintPk,
  snatchArenaContendersAddConstraingUnique,
  updateSnatchArenaContenders,
  addColumnSnatchPatches,
  updateSnatchPatches,
  dropColumnUserIdSnatchPatches,
  dropColumnArenaCodeSnatchPatches,
  alterColumnSnatchPatches,
  createFunctionSubtractTerritory,
  dropTableTerritories,
];
