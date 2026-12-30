import { createClient } from "@/lib/supabase/server";
import { WalletError } from "./wallet.service";


// 钱包接口共用登录验证和错误处理，验证成功后才执行 action
export async function handleWalletRequest(action: (userId: string) => Promise<unknown>) {
  try {
    // 使用当前请求的登录凭据创建 Supabase 客户端
    const supabase = await createClient();

    // 从登录会话获取用户身份
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new WalletError("请先登录", 401);

    // 将 Supabase 确认的用户 ID 传给业务代码，钱包响应不允许缓存。
    return Response.json(await action(user.id), { headers: { "Cache-Control": "private, no-store" } });

  } catch (error) {
    // 余额不足等业务错误可以直接提示用户，其余错误只在服务端记录详情。
    if (error instanceof WalletError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error("Wallet operation failed", error);
    return Response.json({ error: "服务暂时不可用，请稍后重试" }, { status: 500 });
  }
}
