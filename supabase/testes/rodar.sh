#!/usr/bin/env bash
# Roda os testes do banco num PostgreSQL vazio:
#   1. imitação do Supabase  2. todas as migrations, em ordem  3. os testes.
# Uso: PGHOST=... PGPORT=... PGUSER=... PGDATABASE=... bash supabase/testes/rodar.sh
# (O GitHub roda isso sozinho a cada PR: .github/workflows/testes.yml)
set -euo pipefail
cd "$(dirname "$0")/.."

psql -v ON_ERROR_STOP=1 -q -f testes/0_imitacao_supabase.sql

for migration in migrations/*.sql; do
  echo "→ $migration"
  psql -v ON_ERROR_STOP=1 -q -f "$migration"
done

psql -v ON_ERROR_STOP=1 -q -f testes/1_fluxo.sql
