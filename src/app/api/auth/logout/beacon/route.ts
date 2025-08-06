import { NextRequest, NextResponse } from "next/server";
import { withSimpleAuditLog } from "@/utils/withAuditLog";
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

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const clientInfo = getClientInfo(req);
    
    // Extract JWT token from Authorization header or request body
    let token: string | null = null;
    
    // Try to get token from Authorization header first
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else {
      // Try to get token from request body (for beacon requests)
      try {
        const body = await req.text();
        if (body) {
          const data = JSON.parse(body);
          token = data.token || null;
        }
      } catch (bodyError) {
        // Body parsing failed, continue without token
      }
    }

    if (!token) {
      // Audit log: Missing token for tab close
      await withSimpleAuditLog(
        async () => ({ error: "Missing token for tab close" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "TAB_CLOSE_NO_TOKEN",
        "user_session",
        { clientInfo }
      );

      return NextResponse.json(
        { error: "Token required for tab close tracking" },
        { status: 401 }
      );
    }

    // Verify JWT token and extract user information
    let userPayload;
    try {
      userPayload = verifyToken(token);
      console.log('Tab close detected for user:', userPayload.email);
    } catch (tokenError) {
      // Audit log: Invalid JWT token for tab close
      await withSimpleAuditLog(
        async () => ({ error: "Invalid JWT token for tab close" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "TAB_CLOSE_INVALID_TOKEN",
        "user_session",
        { clientInfo }
      );

      return NextResponse.json(
        { error: "Invalid authorization token" },
        { status: 401 }
      );
    }

    // Audit log: Successful tab close
    await withSimpleAuditLog(
      async () => ({ success: true }),
      { 
        id: userPayload.userId, 
        email: userPayload.email, 
        roles: userPayload.roles 
      },
      "TAB_CLOSE",
      "user_session",
      { 
        sessionId: userPayload.sessionId,
        loginTime: userPayload.loginTime,
        lastActivity: userPayload.lastActivity,
        rememberMe: userPayload.rememberMe,
        clientInfo 
      }
    );

    console.log('Tab close audit log created for user:', userPayload.email);

    return NextResponse.json({ 
      message: "Tab close logged successfully",
      sessionId: userPayload.sessionId
    });

  } catch (error) {
    console.error("Tab close logging failed:", error);
    
    // Audit log: System error during tab close logging
    try {
      await withSimpleAuditLog(
        async () => ({ error: "System error during tab close logging" }),
        { id: 'anonymous', email: 'anonymous@system', roles: ['anonymous'] },
        "TAB_CLOSE_SYSTEM_ERROR",
        "user_session",
        { 
          error: error instanceof Error ? error.message : 'Unknown error',
          clientInfo: getClientInfo(req)
        }
      );
    } catch (auditError) {
      console.error("Failed to log tab close audit event:", auditError);
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 