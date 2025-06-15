import { loginUser } from "@/lib/auth/login";

export async function POST(req: Request): Promise<Response> {
  return loginUser(req);
}
