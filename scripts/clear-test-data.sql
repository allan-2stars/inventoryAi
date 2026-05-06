-- Inventory AI Clear Test Data
-- Run: docker compose exec -T db psql -U postgres -d inventory < scripts/clear-test-data.sql
-- This removes ALL items and their associated images

TRUNCATE items CASCADE;
