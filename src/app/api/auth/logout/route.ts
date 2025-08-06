// src/app/api/auth/logout/route.ts
import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { users } from "@/db/schema/users";
import { eq } from "drizzle-orm";
import { withSimpleAuditLog } from "@/utils/withAuditLog";
import { roles } from "@/db/schema/roles";
import { verifyToken } from "@/lib/auth/jwt";

// Helper function to extract client information from request
function getClientInfo(req: Request) {
  const userAgent = req.headers.get('user-agent') || 'Unknown';
  const forwardedFor = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  const ip = forwardedFor?.split(',')[0] || realIp || 'Unknown';
  
  return {
    userAgent,
    ip,
    timestamp: new Date().toISOString()
  };
}

export async function POST(req: Request): Promise<Response> {
  try {
    const clientInfo = getClientInfo(req);
    
    // Extract JWT token from Authorization header
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // Audit log: Missing or invalid authorization header
      await withSimpleAuditLog(
        async () => ({ error: "Missing or invalid authorization header" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "LOGOUT_FAILED_NO_TOKEN",
        "user_session",
        { clientInfo }
      );

      return NextResponse.json(
        { error: "Authorization token required" },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // Verify JWT token and extract user information
    let userPayload;
    try {
      userPayload = verifyToken(token);
      console.log('Logout attempt for user:', userPayload.email);
    } catch (tokenError) {
      // Audit log: Invalid JWT token
      await withSimpleAuditLog(
        async () => ({ error: "Invalid JWT token" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "LOGOUT_FAILED_INVALID_TOKEN",
        "user_session",
        { clientInfo }
      );

      return NextResponse.json(
        { error: "Invalid authorization token" },
        { status: 401 }
      );
    }
    
    // Find user in database to get current roles
    const user = await db.query.users.findFirst({
      where: eq(users.ubcEmail, userPayload.email)
    });

    if (!user) {
      // Audit log: User not found in database
      await withSimpleAuditLog(
        async () => ({ error: "User not found in database" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "LOGOUT_FAILED_USER_NOT_FOUND",
        "user_session",
        { attemptedEmail: userPayload.email, clientInfo }
      );

      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Get user roles for audit logging
    const userRoles = await db.query.roles.findMany({
      where: eq(roles.userId, user.id)
    });

    console.log('User found, logging logout for:', user.ubcEmail);
    
    // Audit log: Successful logout (log BEFORE the database update)
    await withSimpleAuditLog(
      async () => ({ success: true }),
      { id: user.id, email: user.ubcEmail, roles: userRoles.map(r => r.role) },
      "LOGOUT_SUCCESS",
      "user_session",
      { 
        logoutMethod: 'jwt_token_removal',
        userRoles: userRoles.map(r => r.role),
        sessionId: userPayload.sessionId,
        loginTime: userPayload.loginTime,
        lastActivity: userPayload.lastActivity,
        rememberMe: userPayload.rememberMe,
        clientInfo 
      }
    );
    
    console.log('Audit log created for logout');

    // For JWT-based auth, we don't need to modify database fields
    // The client should remove the JWT token from localStorage
    // We just audit the logout event
    console.log('JWT-based logout - client should remove token');

    return NextResponse.json({ 
      message: "Logged out successfully. Please remove the JWT token from client storage.",
      user: {
        id: user.id,
        email: user.ubcEmail,
        username: user.username
      },
      note: "For JWT-based authentication, the client should remove the token from localStorage"
    });

  } catch (error) {
    console.error("Logout failed:", error);
    
    // Audit log: System error during logout
    try {
      await withSimpleAuditLog(
        async () => ({ error: "System error" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "LOGOUT_FAILED_SYSTEM_ERROR",
        "user_session",
        { 
          error: error instanceof Error ? error.message : 'Unknown error',
          clientInfo: getClientInfo(req)
        }
      );
    } catch (auditError) {
      console.error("Failed to log audit event:", auditError);
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
