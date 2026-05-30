#!/bin/bash
set -e
envsubst < /docker-entrypoint-sql/02-create-extensions.sql | \
  psql -v ON_ERROR_STOP=1 \
  --username "$POSTGRES_USER" \
  --db "$POSTGRES_DB"