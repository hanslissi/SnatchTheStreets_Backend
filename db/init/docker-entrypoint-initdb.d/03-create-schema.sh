#!/bin/bash
set -e
envsubst < /docker-entrypoint-sql/03-create-schema.sql | \
  PGPASSWORD="$$POSTGRES_DB_APP_MIGRATOR_PASSWORD" \
  psql -v ON_ERROR_STOP=1 \
  --username "$POSTGRES_DB_APP_MIGRATOR_USER" \
  --db "$POSTGRES_DB"