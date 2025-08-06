# Audit System TODO - JWT-Based Session Tracking

## Overview

Implement JWT-based session tracking to replace the current simple audit log counting for active users. This will provide more accurate active user counts by tracking actual session states rather than just counting unique actors from audit logs.

## Problem Statement

Current active users calculation only counts unique actors from audit logs, which doesn't account for:

- Users who close tabs without logging out
- Users who lose connection
- Users who are inactive but still have valid sessions
- Token timeouts and expiration

## Proposed Solution: JWT-Based Session Tracking

### 1. Enhanced JWT Tokens (`src/lib/auth/jwt.ts`)

**Status**: Needs implementation

Add session tracking fields to JWT payload:

```typescript
export interface TokenPayload {
  id: string;
  userId: string;
  email: string;
  username: string;
  roles: string[];
  sessionId: string; // Unique session identifier
  loginTime: number; // Unix timestamp when user logged in
  lastActivity: number; // Unix timestamp of last activity
  rememberMe: boolean; // Whether this is a "remember me" session
}
```

New utility functions needed:

- `updateTokenActivity(token: string): string` - Updates last activity time
- `isTokenExpired(token: string): boolean` - Checks if token has expired
- `getTokenAge(token: string): number` - Gets token age in seconds
- `getLastActivity(token: string): number` - Gets last activity timestamp

### 2. JWT-Based Session Service (`src/lib/session-service.ts`)

**Status**: Needs implementation

Replace database sessions with JWT-based tracking:

```typescript
export class SessionService {
  // Get active users count based on recent audit activity
  static async getActiveUsersCount(
    timeWindowMinutes: number = 30
  ): Promise<number>;

  // Get active users count within a specific time range
  static async getActiveUsersCountInRange(
    startDate: Date,
    endDate: Date
  ): Promise<number>;

  // Get active users count based on login/logout patterns
  static async getActiveUsersFromLoginPatterns(
    timeWindowMinutes: number = 30
  ): Promise<number>;

  // Validate if a JWT token represents an active session
  static isSessionActive(
    token: string,
    maxInactivityMinutes: number = 30
  ): boolean;

  // Get session information from JWT token
  static getSessionInfo(token: string);

  // Get active sessions count from audit logs with JWT validation
  static async getActiveUsersCountWithJWTValidation(
    timeWindowMinutes: number = 30
  ): Promise<number>;
}
```

### 3. Updated Audit Stats API (`src/app/api/audit/stats/route.ts`)

**Status**: Needs implementation

Update the active users calculation to use JWT-based session tracking:

- Import `SessionService`
- Replace current active users calculation with JWT-based methods
- Add support for filter time ranges
- Handle cases where no filters are applied (default to 30 minutes)

### 4. Tab Close Tracking (`src/app/api/auth/logout/beacon/route.ts`)

**Status**: Needs implementation

Create beacon endpoint for handling tab close events:

- Accept POST requests with JWT token
- Log `TAB_CLOSE` audit events
- Handle invalid tokens gracefully
- Extract client information (user agent, IP, timestamp)

### 5. Client-Side Session Tracker (`src/lib/session-tracker.ts`)

**Status**: Needs implementation

Create client-side utility for tracking session events:

```typescript
export class SessionTracker {
  private token: string | null = null;
  private beaconUrl: string = "/api/auth/logout/beacon";

  // Initialize session tracking with JWT token
  init(token: string): void;

  // Set up event listeners for various session events
  private setupEventListeners(): void;

  // Handle tab close and page unload
  private handleTabClose(event: Event): void;

  // Handle visibility change (tab switching)
  private handleVisibilityChange(): void;

  // Handle online/offline status
  private handleOnline(): void;
  private handleOffline(): void;

  // Fallback for browsers without sendBeacon support
  private sendFallbackRequest(data: string): void;

  // Clean up event listeners
  destroy(): void;

  // Update token when refreshed
  updateToken(token: string): void;
}
```

## Implementation Steps

### Phase 1: JWT Enhancement

1. Update `src/lib/auth/jwt.ts` with new TokenPayload interface
2. Add utility functions for token management
3. Update token generation to include session tracking fields

### Phase 2: Session Service

1. Create `src/lib/session-service.ts`
2. Implement all session tracking methods
3. Add JWT validation functions

### Phase 3: API Updates

1. Update `src/app/api/audit/stats/route.ts`
2. Import and use SessionService
3. Update active users calculation logic

### Phase 4: Tab Close Tracking

1. Create `src/app/api/auth/logout/beacon/route.ts`
2. Implement beacon endpoint for tab close events
3. Add audit logging for session termination

### Phase 5: Client Integration

1. Create `src/lib/session-tracker.ts`
2. Implement client-side session tracking
3. Add event listeners for various session events
4. Integrate with login/logout flows

## Benefits

### Performance

- No database queries for session validation
- JWT tokens are stateless and self-contained
- Beacon requests are non-blocking

### Accuracy

- Tracks actual user activity through audit logs
- Handles tab close, connection loss, and timeouts
- Respects filter time ranges for dynamic stats

### Scalability

- No database session table to maintain
- JWT tokens handle session state
- Beacon API for reliable tab close tracking

### Flexibility

- Multiple calculation methods for different use cases
- Easy to adjust time windows and activity thresholds
- Extensible for additional session events

## Session Termination Scenarios Handled

1. **Manual Logout** - User clicks logout button
2. **Tab Close** - User closes browser tab/window
3. **Connection Loss** - User loses internet connection
4. **Token Timeout** - JWT token expires
5. **User Inactivity** - User hasn't performed actions recently

## Files to Create/Modify

### New Files

- `src/lib/session-service.ts`
- `src/app/api/auth/logout/beacon/route.ts`
- `src/lib/session-tracker.ts`

### Modified Files

- `src/lib/auth/jwt.ts` - Add session tracking fields and utilities
- `src/app/api/audit/stats/route.ts` - Update active users calculation
- Login/logout components - Integrate session tracker

### Integration Points

- Login flow - Initialize session tracker
- Logout flow - Clean up session tracker
- Token refresh - Update session tracker token
- Audit stats - Use new session service methods

## Testing Considerations

1. **Unit Tests**

   - JWT utility functions
   - Session service methods
   - Session tracker functionality

2. **Integration Tests**

   - Beacon endpoint functionality
   - Audit stats API with new calculations
   - Client-side session tracking

3. **Manual Testing**
   - Tab close scenarios
   - Connection loss scenarios
   - Token expiration scenarios
   - Filter application with different time ranges

## Future Enhancements

1. **Session Analytics**

   - Session duration tracking
   - User behavior patterns
   - Peak usage analysis

2. **Advanced Session Management**

   - Multiple device sessions
   - Session conflict resolution
   - Forced logout capabilities

3. **Real-time Updates**
   - WebSocket integration for live session updates
   - Real-time active user count
   - Session state synchronization
