#!/usr/bin/env bash
# Builds a throwaway database from the migrations and checks the access rules.
# Needs a Postgres superuser connection in the usual PG* variables.
set -euo pipefail
cd "$(dirname "$0")/.."
db="bingoring_test"
run() { psql -X -q -v ON_ERROR_STOP=1 "$@"; }
cleanup() {
  run -d postgres -c "drop database if exists $db" -c "drop role if exists anon, authenticated, service_role"
}
export PGOPTIONS="${PGOPTIONS:-} -c client_min_messages=warning"
cleanup
trap cleanup EXIT
run -d postgres -c "create database $db"
run -d "$db" -f tests/supabase_stub.sql
for file in migrations/*.sql; do run -1 -d "$db" -f "$file"; done
run -d "$db" -f tests/access.test.sql -o /dev/null
