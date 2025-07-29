# Audit Log Implementation Guide

## Overview

This guide explains how to safely implement audit logging across the application using the enhanced `withAuditLog` wrapper functions.

## Key Features

The enhanced audit log wrapper provides:

1. **Safe Error Handling**: Audit logging failures don't break main operations
2. **Flexible Configuration**: Options to control audit behavior
3. **Authentication Integration**: Easy integration with user context
4. **Gradual Migration**: Can be implemented incrementally
5. **Console-Based Logging**: Simple, effective logging for current scale (250-500 users)

## Logging Strategy

### Current Implementation: Console Logging

- **Why**: Sufficient for current scale and requirements
- **Benefits**: Simple, no dependencies, easy debugging
- **Scale**: Optimized for 250-500 peak users
- **Future**: Can upgrade to structured logging if performance becomes critical

### Why Not Pino?

- **Current scale**: 250-500 users doesn't require high-performance logging
- **Simplicity**: Console logs are easier to debug in development
- **No build issues**: Works immediately without dependency problems
- **Sufficient functionality**: All audit features work perfectly

## Implementation Strategies

### 1. Start with Critical Operations

Begin by implementing audit logging on the most critical operations:

- **User authentication changes** ✅ (Login implemented, Logout implemented)
- Course modifications
- TA assignments
- Grade changes
- Administrative actions

### 2. Use the `withApiAuditLog` Function

This is the recommended wrapper for API routes as it handles authentication context automatically:

```typescript
import { withApiAuditLog } from "@/utils/withAuditLog";

// Example: Updating a course
const updated = await withApiAuditLog(
  async () => {
    return await db
      .update(courses)
      .set({ title: newTitle })
      .where(eq(courses.id, courseId))
      .returning();
  },
  {
    id: user.id,
    email: user.email,
    roles: user.roles,
  },
  "UPDATE",
  `course:${courseId}`,
  { title: newTitle, courseId },
  {
    skipAuditOnError: true, // Don't fail if audit logging fails
    logErrors: true, // Log errors for debugging
  }
);
```

### 3. Safe Migration Steps

#### Step 1: Test in Development

- Implement on one endpoint first
- Test thoroughly with various scenarios
- Monitor logs for any issues

#### Step 2: Gradual Rollout

- Add to non-critical endpoints
- Monitor performance impact
- Ensure error handling works correctly

#### Step 3: Full Implementation

- Apply to all critical operations
- Monitor audit log storage
- Set up alerts for audit failures

## Configuration Options

### `skipAuditOnError` (default: true)

- When `true`: Main operation continues even if audit logging fails
- When `false`: Audit logging failures will break the main operation

### `logErrors` (default: false)

- When `true`: Logs handler errors for debugging
- When `false`: Silently re-throws errors

## Best Practices

### 1. Consistent Action Names

Use standardized action names:

- `CREATE` - Creating new records
- `UPDATE` - Modifying existing records
- `DELETE` - Removing records
- `ASSIGN` - Assigning resources
- `APPROVE` - Approving requests
- `REJECT` - Rejecting requests

### 2. Meaningful Target Identifiers

Use clear target identifiers:

- `course:123` - Specific course
- `user:456` - Specific user
- `ta-assignment:789` - TA assignment
- `application:101` - Application

### 3. Detailed Audit Information

Include relevant details in the audit log:

```typescript
{
  courseId: "123",
  oldTitle: "Introduction to Programming",
  newTitle: "Introduction to Computer Science",
  reason: "Updated course title for clarity"
}
```

### 4. Error Handling

Always use `skipAuditOnError: true` in production to ensure main operations don't fail due to audit logging issues.

## Example Implementations

### Course Creation

```typescript
const newCourse = await withApiAuditLog(
  async () => {
    return await db.insert(courses).values(courseData).returning();
  },
  user,
  "CREATE",
  "course",
  (result) => ({
    courseId: result[0].id,
    subject: result[0].subject,
    number: result[0].number,
    title: result[0].title,
  })
);
```

### TA Assignment

```typescript
const assignment = await withApiAuditLog(
  async () => {
    return await db.insert(taAssignments).values(assignmentData).returning();
  },
  user,
  "ASSIGN",
  `ta-assignment:${courseId}`,
  {
    courseId,
    taId: assignmentData.taId,
    hours: assignmentData.hours,
    term: assignmentData.term,
  }
);
```

### User Role Update

```typescript
const updatedUser = await withApiAuditLog(
  async () => {
    return await db
      .update(users)
      .set({ roles: newRoles })
      .where(eq(users.id, userId))
      .returning();
  },
  user,
  "UPDATE",
  `user:${userId}`,
  {
    userId,
    oldRoles: currentUser.roles,
    newRoles,
    reason: "Role update by administrator",
  }
);
```

## Monitoring and Maintenance

### 1. Audit Log Storage

- Monitor audit log table size
- Implement retention policies
- Set up archiving for old logs

### 2. Performance Monitoring

- Monitor query performance impact
- Set up alerts for slow audit operations
- Consider async audit logging for high-volume operations

### 3. Error Monitoring

- Set up alerts for audit logging failures
- Monitor audit log error rates
- Review failed audit attempts regularly

## Troubleshooting

### Common Issues

1. **Audit Logging Fails Silently**

   - Check database connectivity
   - Verify audit_logs table exists
   - Review database permissions

2. **Performance Impact**

   - Consider async audit logging
   - Optimize audit log queries
   - Implement audit log batching

3. **Missing User Context**

   - Ensure authentication middleware runs first
   - Verify user object structure
   - Check token validation

4. **Database Constraint Errors**

   - **Issue**: `duplicate key value violates unique constraint "audit_logs_pkey"`
   - **Cause**: Seed data with hardcoded IDs conflicts with auto-generated IDs
   - **Solution**: Remove hardcoded `id` fields from seed data, let database auto-generate
   - **Prevention**: Never use hardcoded IDs in audit log seed data
   - **Example Fix**:

     ```typescript
     // ❌ Wrong - hardcoded ID
     { id: 1, action: 'CREATE', ... }

     // ✅ Correct - auto-generated ID
     { action: 'CREATE', ... }
     ```

### Debug Mode

Enable debug logging by setting `logErrors: true`:

```typescript
{
  skipAuditOnError: true,
  logErrors: true // This will log all errors
}
```

## Migration Checklist

- [ ] Test audit wrapper in development environment
- [ ] Implement on one critical endpoint
- [ ] Verify error handling works correctly
- [ ] Monitor performance impact
- [ ] Gradually roll out to other endpoints
- [ ] Set up monitoring and alerts
- [ ] Document audit log schema and usage
- [ ] Train team on audit log best practices

## Security Considerations

1. **Sensitive Data**: Never log sensitive information like passwords or personal data
2. **Data Retention**: Implement appropriate retention policies for audit logs
3. **Access Control**: Restrict access to audit logs to authorized personnel only
4. **Data Integrity**: Ensure audit logs cannot be modified once created
