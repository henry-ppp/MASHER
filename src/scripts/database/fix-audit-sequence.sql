-- Fix audit_logs sequence issue
-- This script fixes PostgreSQL sequence issues that occur when:
-- 1. Data is inserted with hardcoded IDs (like seed data)
-- 2. Sequence gets out of sync with actual data
-- 3. Auto-generated IDs conflict with existing data
--
-- Run this in your PostgreSQL database when you get:
-- "duplicate key value violates unique constraint audit_logs_pkey"

-- Check current sequence value
SELECT currval('audit_logs_id_seq') as current_sequence_value;

-- Check max ID in audit_logs table
SELECT MAX(id) as max_id FROM audit_logs;

-- Reset sequence to max ID + 1 (this fixes the issue)
SELECT setval('audit_logs_id_seq', (SELECT COALESCE(MAX(id), 0) + 1 FROM audit_logs)) as new_sequence_value;

-- Verify the fix
SELECT currval('audit_logs_id_seq') as verified_sequence_value;

-- Test next insert (should work now)
-- INSERT INTO audit_logs (actor, action, table_name, target, role, timestamp) 
-- VALUES ('test@example.com', 'TEST', 'test_table', 'test_target', 'test_role', NOW()); 