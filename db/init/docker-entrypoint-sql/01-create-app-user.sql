-- ============================================================
-- 1. CREATE USERS
-- ============================================================
CREATE USER ${POSTGRES_DB_APP_MIGRATOR_USER} WITH PASSWORD '${POSTGRES_DB_APP_MIGRATOR_PASSWORD}';
CREATE USER ${POSTGRES_DB_APP_USER} WITH PASSWORD '${POSTGRES_DB_APP_PASSWORD}';


-- ============================================================
-- 2. GRANT CONNECTION
-- ============================================================
GRANT CONNECT ON DATABASE ${POSTGRES_DB_APP_DB_NAME} TO ${POSTGRES_DB_APP_MIGRATOR_USER};
GRANT CONNECT ON DATABASE ${POSTGRES_DB_APP_DB_NAME} TO ${POSTGRES_DB_APP_USER};


-- ============================================================
-- 3. SCHEMA USAGE
-- ============================================================
GRANT USAGE ON SCHEMA public TO ${POSTGRES_DB_APP_MIGRATOR_USER};
GRANT USAGE ON SCHEMA public TO ${POSTGRES_DB_APP_USER};


-- ============================================================
-- 4. app_migrator — full DDL + DML (owns the schema)
-- ============================================================
GRANT CREATE ON SCHEMA public TO ${POSTGRES_DB_APP_MIGRATOR_USER};

-- Existing tables & sequences
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public
TO ${POSTGRES_DB_APP_MIGRATOR_USER};

GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public
TO ${POSTGRES_DB_APP_MIGRATOR_USER};

-- Future tables & sequences
ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT ALL PRIVILEGES ON TABLES
TO ${POSTGRES_DB_APP_MIGRATOR_USER};

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT ALL PRIVILEGES ON SEQUENCES
TO ${POSTGRES_DB_APP_MIGRATOR_USER};


-- ============================================================
-- 5. app_user — DML only (no DDL)
-- ============================================================

-- Existing tables & sequences
GRANT SELECT, INSERT, UPDATE, DELETE 
ON ALL TABLES IN SCHEMA public
TO ${POSTGRES_DB_APP_USER};

GRANT USAGE, SELECT, UPDATE
ON ALL SEQUENCES IN SCHEMA public
TO ${POSTGRES_DB_APP_USER};

-- Future tables & sequences (created by migrator)
ALTER DEFAULT PRIVILEGES FOR ROLE ${POSTGRES_DB_APP_MIGRATOR_USER} IN SCHEMA public
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES
TO ${POSTGRES_DB_APP_USER};

ALTER DEFAULT PRIVILEGES FOR ROLE ${POSTGRES_DB_APP_MIGRATOR_USER} IN SCHEMA public
GRANT USAGE, SELECT, UPDATE ON SEQUENCES
TO ${POSTGRES_DB_APP_USER};