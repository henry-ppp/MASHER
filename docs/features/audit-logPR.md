# 1. Clean the database
docker compose down db -v

# 2. Restart the database
docker compose up db -d

# 3. Run the updated migration
cd src/db
npx drizzle-kit migrate

# 4. Seed the database again