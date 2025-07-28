-- Fix audit_logs sequence issue
-- Run this in your PostgreSQL database

-- Check current sequence value
SELECT currval('audit_logs_id_seq');

-- Check max ID in audit_logs table
SELECT MAX(id) FROM audit_logs;

-- Reset sequence to max ID + 1
SELECT setval('audit_logs_id_seq', (SELECT COALESCE(MAX(id), 0) + 1 FROM audit_logs));

-- Verify the fix
SELECT currval('audit_logs_id_seq'); 