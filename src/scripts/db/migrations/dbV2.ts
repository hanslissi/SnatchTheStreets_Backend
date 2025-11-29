const createTableTerritories = `
CREATE TABLE IF NOT EXISTS territories (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    snatch_arena_code CHAR(6) REFERENCES snatch_arenas (arena_code) ON DELETE CASCADE,
    territory_geometry geometry,
    UNIQUE (id, snatch_arena_code) -- needed for territory_owner to ensure data integrity
);`;

const snatchArenaContendersUniqueKey = `
ALTER TABLE snatch_arena_contenders
ADD CONSTRAINT snatch_arena_contenders_id_snatch_arena_code_key UNIQUE (id, snatch_arena_code);`;

const createTableTerritoryOwners = `
CREATE TABLE IF NOT EXISTS territory_owners (
    territory_id INTEGER NOT NULL,
    contender_id INTEGER NOT NULL,
    snatch_arena_code CHAR(6) NOT NULL,
    PRIMARY KEY (territory_id, contender_id),
    FOREIGN KEY (
        territory_id,
        snatch_arena_code
    ) REFERENCES territories (id, snatch_arena_code) ON DELETE CASCADE, -- ensure contender and territory are actually in this arena
    FOREIGN KEY (
        contender_id,
        snatch_arena_code
    ) REFERENCES snatch_arena_contenders (id, snatch_arena_code) ON DELETE CASCADE -- ensure contender and territory are actually in this arena
);`;

const renameContenderIdSnatchPatches = `
ALTER TABLE snatch_patches
RENAME COLUMN contender_id TO added_by_contender_id;`;

const snatchPatchesAddTerritoryId = `
ALTER TABLE snatch_patches 
ADD COLUMN territory_id INTEGER;`;

const snatchPatchesAddSnatchArenaCode = `
ALTER TABLE snatch_patches 
ADD COLUMN snatch_arena_code CHAR(6);`;

const createTempFunctionMigrateTerritoriesData = `
CREATE OR REPLACE FUNCTION migrate_territories_data()
RETURNS VOID AS $$
DECLARE
  contender_rec snatch_arena_contenders%ROWTYPE;
  new_territory_id INTEGER;
BEGIN
  RAISE NOTICE 'Starting migrate_territories_data function';

  -- Go through all contenders
  FOR contender_rec IN 
    SELECT *
    FROM snatch_arena_contenders
  LOOP
    RAISE NOTICE 'Starting migration of contender: %', contender_rec.id;

    IF contender_rec.territory_geometry IS NOT NULL THEN
      -- for every contender insert a new territory only if it's not null
      INSERT INTO territories (snatch_arena_code, territory_geometry)
      VALUES (contender_rec.snatch_arena_code, ST_MakeValid(contender_rec.territory_geometry, 'method=structure'))
      RETURNING id INTO new_territory_id;

      -- insert contender as owner in territory_owners
      INSERT INTO territory_owners (territory_id, contender_id, snatch_arena_code)
      VALUES (new_territory_id, contender_rec.id, contender_rec.snatch_arena_code);

      -- convert every snatch patch of contender to new column structure
      UPDATE snatch_patches
      SET territory_id = new_territory_id, snatch_arena_code = contender_rec.snatch_arena_code
      WHERE added_by_contender_id = contender_rec.id;
    END IF;

    RAISE NOTICE 'Finished migration of contender: %', contender_rec.id;
  END LOOP;

  RAISE NOTICE 'migrate_territories_data function completed woohoo!';
  RETURN;
END;
$$ LANGUAGE plpgsql;`;

const executeFunctionMigrateTerritoriesData = "SELECT migrate_territories_data ();";

const dropFunctionMigrateTerritoriesData = "DROP FUNCTION migrate_territories_data;";

const snatchPatchesSetTerritoriesIdNotNull = `
ALTER TABLE snatch_patches 
ALTER COLUMN territory_id 
SET NOT NULL;`;

const snatchPatchesSetSnatchArenaCodeNotNull = `
ALTER TABLE snatch_patches
ALTER COLUMN snatch_arena_code
SET NOT NULL;`;

const snatchPatchesSnatchArenaContendersFK = `
ALTER TABLE snatch_patches
ADD CONSTRAINT snatch_patches_snatch_arena_contenders_id_arena_code_fk FOREIGN KEY (
    added_by_contender_id,
    snatch_arena_code
) REFERENCES snatch_arena_contenders (id, snatch_arena_code);`;

const snatchPatchesTerritoriesFK = `
ALTER TABLE snatch_patches
ADD CONSTRAINT snatch_patches_territories_id_arena_code_fk FOREIGN KEY (
    territory_id,
    snatch_arena_code
) REFERENCES territories (id, snatch_arena_code);`;

const snatchArenaContendersDropColumnTerritoryGeometry = `
ALTER TABLE snatch_arena_contenders
DROP COLUMN territory_geometry;`;

const dropSubstractTerritoryFunction = "DROP FUNCTION subtract_territory;";

export const dbV2MigrationQueryStatements = [
  createTableTerritories,
  snatchArenaContendersUniqueKey,
  createTableTerritoryOwners,
  renameContenderIdSnatchPatches,
  snatchPatchesAddTerritoryId,
  snatchPatchesAddSnatchArenaCode,
  createTempFunctionMigrateTerritoriesData,
  executeFunctionMigrateTerritoriesData,
  dropFunctionMigrateTerritoriesData,
  snatchPatchesSetTerritoriesIdNotNull,
  snatchPatchesSetSnatchArenaCodeNotNull,
  snatchPatchesSnatchArenaContendersFK,
  snatchPatchesTerritoriesFK,
  snatchArenaContendersDropColumnTerritoryGeometry,
  dropSubstractTerritoryFunction,
];
