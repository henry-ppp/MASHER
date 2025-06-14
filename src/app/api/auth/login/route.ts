import { loginUser } from "@/lib/auth/login.ts";

export async function POST(req: Request): Promise<Response> {
  return loginUser(req);
}
