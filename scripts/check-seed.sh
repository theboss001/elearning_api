#!/bin/bash

echo "Checking database seed..."
echo "================================================"

# Check if PostgreSQL is running
if ! docker-compose ps postgres | grep -q "Up"; then
    echo "PostgreSQL is not running"
    echo "Start it with: docker-compose up -d postgres"
    exit 1
fi

echo "PostgreSQL is running"

# Check connection to the database
echo ""
echo "Testing connection to the database..."
if docker-compose exec postgres pg_isready -U elearning_user -d elearning_db > /dev/null 2>&1; then
    echo "Successfully connected to the database"
else
    echo "Unable to connect to the database"
    exit 1
fi

# Count countries
echo ""
echo "Seeded data statistics:"
echo "-----------------------------------"

COUNTRIES=$(docker-compose exec postgres psql -U elearning_user -d elearning_db -t -c "SELECT COUNT(*) FROM country;" 2>/dev/null | tr -d ' ')
echo "Number of countries: $COUNTRIES"

LANGUAGES=$(docker-compose exec postgres psql -U elearning_user -d elearning_db -t -c "SELECT COUNT(*) FROM supported_language;" 2>/dev/null | tr -d ' ')
echo "Number of languages: $LANGUAGES"

RELATIONS=$(docker-compose exec postgres psql -U elearning_user -d elearning_db -t -c "SELECT COUNT(*) FROM country_supported_language;" 2>/dev/null | tr -d ' ')
echo "Country-language relations: $RELATIONS"

# Check if data exists
if [ "$COUNTRIES" -gt 0 ]; then
    echo ""
    echo "Seed succeeded! Data has been inserted."
    
    echo ""
    echo "Sample countries:"
    docker-compose exec postgres psql -U elearning_user -d elearning_db -c "SELECT name, code, continent FROM country LIMIT 5;"
    
    echo ""
    echo "Countries by continent:"
    docker-compose exec postgres psql -U elearning_user -d elearning_db -c "SELECT continent, COUNT(*) as count FROM country GROUP BY continent ORDER BY count DESC LIMIT 5;"
    
else
    echo ""
    echo "No data found. The seed did not work."
    echo "Check the logs: docker-compose logs seeder"
fi

echo ""
echo "Check completed!"
echo "🔍 Vérification terminée !"