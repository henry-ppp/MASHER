import { loginUser } from "@/lib/auth/login";

export async function POST(req: Request) {
  return loginUser(req);
}
