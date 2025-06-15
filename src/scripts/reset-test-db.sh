#!/usr/bin/env bash
set -e

# Load your .env.test
source "$(dirname "$0")/../../.env.test"

# Tell psql to use this password
export PGPASSWORD="$POSTGRES_PASSWORD"

echo "⏳ Dropping and recreating database: $POSTGRES_DB…"

# Now neither of these two psql calls will ask you for a password
psql -h "$DB_HOST" -U "$POSTGRES_USER" -p "$DB_PORT" -c "DROP DATABASE IF EXISTS \"$POSTGRES_DB\";"
psql -h "$DB_HOST" -U "$POSTGRES_USER" -p "$DB_PORT" -c "CREATE DATABASE \"$POSTGRES_DB\";"

echo "✅ Database $POSTGRES_DB has been reset."
