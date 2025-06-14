import { registerUser } from "@/lib/auth/register";

export async function POST(req: Request): Promise<Response> {
  return registerUser(req);
}
