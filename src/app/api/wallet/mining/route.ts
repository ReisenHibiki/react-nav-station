import { createClient } from "@/lib/supabase/server";
import { miningForUser, MiningError } from "@/lib/mining/service";
import { isSubmission } from "@/lib/mining/server";

export const runtime = "nodejs";

async function handle(request?: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: "请先登录" }, { status: 401 });

    const action: unknown = request ? await request.json().catch(() => null) : "status";
    if (action !== "status" && action !== "start" && !isSubmission(action)) {
      return Response.json({ error: "挖矿请求格式错误" }, { status: 400 });
    }
    const result = await miningForUser(user.id, action);
    return Response.json(result, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof MiningError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error("Mining error:", error);
    return Response.json({ error: "矿场暂时不可用，请稍后重试" }, { status: 500 });
  }
}

export function GET() {
  return handle();
}

export function POST(request: Request) {
  return handle(request);
}
