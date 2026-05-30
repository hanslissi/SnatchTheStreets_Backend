# SnatchTheStreets Backend

## Project Structure
```sh
## Project Structure directories
.
├── @types
├── db                          # postgres db initializer config
│ ├── /init                     # initdb scripts that run when container is completely fresh
│ └── Dockerfile
├── src
│ ├── /constants
│ ├── /db                       # db queries
│ │ ├── /{ENTITY}
│ │ │ ├── {ENTITY}.queries.ts   # db query functions for that entity
│ │ └─└── {ENTITY}.types.ts     # type definitions for query in-/output
│ ├── /helpers
│ ├── /integrations             # 3rd party integrations like Google
│ │ └── /{INTEGRATION}          
│ ├── /middlewares
│ ├── /routes
│ │ ├── /{ROUTE}
│ │ │ ├── {ROUTE}.controller.ts # handler with middlewares and calling BL
│ │ │ ├── {ROUTE}.routes.ts     # express path definitions
│ │ │ ├── {ROUTE}.schemas.ts    # schema definitions for route payloads
│ │ └─└── {ROUTE}.service.ts    # business logic
│ ├── /scripts                  # standalone scripts
│ ├── /types                    # global types and schemas
│ ├── /util
│ ├── envConfig.ts              # env config schema validation
│ ├── index.ts
│ └── server.ts
├── .env                        # environmental vars
├── .nvmrc                      # used node version
├── docker-compose.yaml         # docker compose file for database + app
├── README.md
├── ecosystem.config.js         # pm2 config
├── nodemon.json                # nodemon config
├── package-lock.json
├── package.json
└── tsconfig.json
```

## Required Environmental Variables

```sh
## Node
NODE_ENV= #"development" | "production"

## App
APP_PORT= #port
BACKEND_BASE_URL= #url to backend
UPLOADS_PATH= #file path to uploads folder (for files)

## Frontend
FRONTEND_BASE_URL= #url to frontend

## Strava
STRAVA_CLIENT_ID= # client id
STRAVA_CLIENT_SECRET= # client secret

## Google
GOOGLE_CLIENT_ID= # i mean cmon yk what this means
GOOGLE_CLIENT_SECRET= # this as well

## JWT
JWT_SECRET= # you should know that

## Postgres in app
POSTGRES_DB_APP_USER= # db app user (DML only)
POSTGRES_DB_APP_PASSWORD= # db app user password
POSTGRES_DB_APP_HOST= # db hostname
POSTGRES_DB_APP_PORT= # db port
POSTGRES_DB_APP_DB_NAME= # db name

## Postgres migrator (for migration scripts before startup)
POSTGRES_DB_APP_MIGRATOR_USER= # db migration user for migration (DML + DDL)
POSTGRES_DB_APP_MIGRATOR_PASSWORD= # db migration user password

## Postgres for db only
POSTGRES_DB_SUPERUSER_PASSWORD= # db password for postgres only used for init of db

```

## Docker setup 🐋

### Postgres + PostGIS container

I'm using the [postgis/postgis docker image](https://hub.docker.com/r/postgis/postgis/) that is
based on the [postgres docker image](https://hub.docker.com/_/postgres). Why not `postgres`? Because
it doesn't have the PostGIS extension installed which I need for storing geographical data and then
this would fail:
```sql
CREATE EXTENSION IF NOT EXISTS postgis;
``` 

The `postgres` image (and therefore `postgis/postgis`) have a special folder at
`/docker-entrypoint-initdb.d` where they execute any `*.sh`/`*.sql` scripts when the container
starts with empty data (with a completely fresh volume f.e.). They execute in sorted name order.
[More info in docs](https://hub.docker.com/_/postgres#initialization-scripts)

I chose to have `.sh` scripts that call a respective `.sql` script, which uses environment
variables. The `.sh` script first substitutes the env variables using `envsubst` and then proceeds
to execute it on the db using the correct user.

## DB Schemas

The database went through multiple versions, but I documented everything here visually:

- [Snatch the Streets DB v0](https://dbdiagram.io/d/68b8b52461a46d388e53ae78)
- [Snatch the Streets DB v1](https://dbdiagram.io/d/68b8b48a61a46d388e53a1b7)
- [Snatch the Streets DB v2](https://dbdiagram.io/d/68ffcca3357668b732dcc838)

No matter on which version the db starts there is a migration script to the newest version that runs
on startup.