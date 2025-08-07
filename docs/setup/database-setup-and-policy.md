# Database Handling Guide

## ⚠️ Important Changes

**No longer use:**
- ❌ `npx drizzle-kit push`
- ❌ `npx drizzle-kit generate` to only use upon approval

**Only use:**
- ✅ `npx drizzle-kit migrate`

### 💡 If you wish to make schema changes

- **Must consult backend lead** before making schema changes
- **Follow team procedure** for consistency. For team procedure talk to backend lead.
- **Never `generate` without approval**

## 🚀 Quick Setup

```bash
# 1. Change directory
cd src/db

# 2. Start database
docker compose up db -d

# 3. Make sure you have the exact same migration files under src/db/migrations/ as dev branch 

# 4. Run migrations
npx drizzle-kit migrate

# 5. Seed the database on /seed page

# 6. Add test db for testing
docker compose exec db createdb -U postgres mydb_test
```

## 🔧 Troubleshooting

**When you encounter problems:**

```bash
# 1. Clean database
docker compose down db -v

# 2. Sync migration files (if needed)
git checkout dev -- src/db/migrations/

# 3. Restart the database and migrate
docker compose up db -d
npx drizzle-kit migrate

# 4. Seed the database on /seed page

# 5. Reset test db and then add it again

docker compose exec db psql -U postgres -c "DROP DATABASE IF EXISTS mydb_test;"

docker compose exec db createdb -U postgres mydb_test

```

# Updating schema
To update the schema. Write your changes to the desired table in src\db\schema. Then

```bash
npx drizzle-kit generate
npx drizzle-kit migrate
```


## ✅ Success Indicators
- No error messages in console
- Command completes without exceptions
- Database connects successfully

## 🚨 Common Issues

| Issue | Solution |
|-------|----------|
| "Table already exists" | `docker compose down db -v` then migrate |
| "Migration files not found" | `git checkout dev -- src/db/migration/` |
| "Connection refused" | Restart db container, wait 10s, then migrate |
| "Schema mismatch" | Clean db, sync files, migrate, seed |
| "drizzle.config.json file does not exist" | `npx drizzle-kit migrate --config=src/db/drizzle.config.ts` (use direct file path)|
| Cannot start service: Host version "0.25.6" does not match binary version "0.25.8" 1 error
The service was stopped | Delete node_modules in src and then npm install in src directory |


## 📋 Quick Checklist
- [ ] Migration files match dev branch
- [ ] Database running
- [ ] Migrations successful
- [ ] Data seeded
- [ ] No errors

---

**Note:** Always sync with dev branch migration files before database operations. 