#!/bin/bash
# Run this from the project root to seed test data
# Usage: ./scripts/seed.sh

set -e

echo "Seeding test data into inventory database..."

# Get the container name - try docker compose first, then fallback to docker ps
CONTAINER=$(docker compose ps -q db 2>/dev/null || docker ps --filter "name=inventory-db" --format "{{.Names}}" | head -1)

if [ -z "$CONTAINER" ]; then
    echo "Error: Database container not found. Is Docker running?"
    exit 1
fi

echo "Container: $CONTAINER"
echo "Seeding data..."

docker exec -i "$CONTAINER" psql -U postgres -d inventory < "$(dirname "$0")/seed-test-data.sql"

echo "Done! 20 test items inserted."
