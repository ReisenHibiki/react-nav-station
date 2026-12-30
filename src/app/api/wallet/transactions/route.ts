import { handleWalletRequest } from "@/lib/wallet/wallet.handler";
import { getWalletHistory, WalletError } from "@/lib/wallet/wallet.service";

// GET 只查询当前登录用户的交易记录。
export function GET(request: Request) {
  return handleWalletRequest(async userId => {
    // 首次加载不传 before，点击「加载更多」时传入上一页最后一条流水的 ID。
    const before = new URL(request.url).searchParams.get("before");

    if (before !== null && (!Number.isSafeInteger(Number(before)) || Number(before) <= 0)) {
      throw new WalletError("无效的分页参数");
    }

    return getWalletHistory(userId, before === null ? undefined : Number(before));
  });
}
