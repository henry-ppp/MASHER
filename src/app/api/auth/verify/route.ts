import { verifyUser } from "@/lib/auth/verify";

export async function POST(req: Request): Promise<Response> {
  return verifyUser(req);
}
