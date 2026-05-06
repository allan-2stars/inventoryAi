#!/bin/bash
# Run this from the project root to clear all test data
# Usage: ./scripts/clear.sh

set -e

echo "Clearing test data..."

# Get the container name - try docker compose first, then fallback to docker ps
CONTAINER=$(docker compose ps -q db 2>/dev/null || docker ps --filter "name=inventory-db" --format "{{.Names}}" | head -1)

if [ -z "$CONTAINER" ]; then
    echo "Error: Database container not found. Is Docker running?"
    exit 1
fi

echo "Container: $CONTAINER"
echo "Truncating items and images..."

docker exec -i "$CONTAINER" psql -U postgres -d inventory <<< "TRUNCATE items CASCADE;"

echo "Done. All items + images cleared."
