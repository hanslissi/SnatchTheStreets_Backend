FROM postgis/postgis:18-3.6-alpine

# add gettext so commands like envsubst are available
RUN apk add --no-cache gettext

# Copy init scripts to special init directory
# these scripts are executed in order of filenames and
# only if nothing is in the volume yet, only on first ever startup
COPY ./init/docker-entrypoint-initdb.d/** /docker-entrypoint-initdb.d/

# As I have *.sh scripts, I copy my corresponding *.sql
# files to a different location so they don't get executed automatically
# docker-entrypoint-sql is just a name I chose
COPY ./init/docker-entrypoint-sql/** /docker-entrypoint-sql/