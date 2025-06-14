import { logoutUser } from "@/lib/auth/logout";

export async function POST(req: Request): Promise<Response> {
  return logoutUser(req);
}
