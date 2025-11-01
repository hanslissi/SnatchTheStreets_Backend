const createFunctionGenerateUUIDCode = `
CREATE OR REPLACE FUNCTION generate_uuid_code()
RETURNS CHAR(6) AS $$
DECLARE
  new_code CHAR(6);
BEGIN
  LOOP
    -- Take first 6 chars of UUID, force uppercase
    new_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

    -- Check for collision with existing codes
    PERFORM 1 FROM snatch_arenas WHERE arena_code = new_code;
    IF NOT FOUND THEN
      RETURN new_code;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql;`;

const createTableDBVersion = `
CREATE TABLE IF NOT EXISTS db_version (
  version INTEGER PRIMARY KEY,
  upgraded_at TIMESTAMP DEFAULT current_timestamp
);`;

const createTableUsers = `
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    google_id VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) NOT NULL,
    username VARCHAR(255) UNIQUE NOT NULL CHECK (username <> ''),
    profile_picture_url VARCHAR(255),
    created_at TIMESTAMP NOT NULL,
    last_active_at TIMESTAMP NOT NULL
);`;

const createTableSnatchArenas = `
CREATE TABLE IF NOT EXISTS snatch_arenas (
    arena_code CHAR(6) PRIMARY KEY DEFAULT generate_uuid_code (),
    title VARCHAR(255) NOT NULL CHECK (title <> ''),
    created_by_user_id INTEGER REFERENCES users (id) NOT NULL,
    created_at TIMESTAMP NOT NULL,
    started_at TIMESTAMP,
    ended_at TIMESTAMP
);`;

const createTableSnatchArenaContenders = `
CREATE TABLE IF NOT EXISTS snatch_arena_contenders (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user_id INTEGER REFERENCES users (id),
    snatch_arena_code CHAR(6) REFERENCES snatch_arenas (arena_code) ON DELETE CASCADE,
    color CHAR(6) NOT NULL,
    joined_at TIMESTAMP NOT NULL,
    left_at TIMESTAMP,
    territory_geometry geometry,
    UNIQUE (snatch_arena_code, user_id)
);`;

const createTableSnatchPatches = `
CREATE TABLE IF NOT EXISTS snatch_patches (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    contender_id INTEGER NOT NULL REFERENCES snatch_arena_contenders (id) ON DELETE CASCADE,
    snatch_time TIMESTAMP NOT NULL,
    patch_geometry geometry NOT NULL
);`;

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

export const dbV1MigrationQueryStatements = [
  createFunctionGenerateUUIDCode,
  createTableDBVersion,
  createTableUsers,
  createTableSnatchArenas,
  createTableSnatchArenaContenders,
  createTableSnatchPatches,
  createFunctionSubtractTerritory,
];
