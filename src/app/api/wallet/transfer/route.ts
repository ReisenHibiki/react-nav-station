import { handleWalletRequest } from "@/lib/wallet/wallet.handler";
import { getTransferRecipient, transferCoins, WalletError } from "@/lib/wallet/wallet.service";
import { isTransferRequest, isUuid } from "@/lib/wallet/wallet.utils";

// GET 根据收款人的 UUID 查询用户名和头像，供付款人核对。此时不会扣款。
export function GET(request: Request) {
  return handleWalletRequest(async userId => {
    // 从查询参数读取收款人的 UUID
    const id = new URL(request.url).searchParams.get("recipientId");

    if (!isUuid(id)) throw new WalletError("请输入有效的用户 UUID");
    return getTransferRecipient(userId, id.toLowerCase());
  });
}

// POST 用户确认转账后，先检查请求格式，再交给 transferCoins 执行转账。
export function POST(request: Request) {
  return handleWalletRequest(async userId => {
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
      throw new WalletError("请使用 JSON 格式", 415);
    }

    // 请求体通过校验后才能作为转账参数使用
    const input: unknown = await request.json().catch(() => null);

    if (!isTransferRequest(input)) throw new WalletError("转账信息或金额无效");

    // userId 来自登录会话，input 是浏览器提交的转账信息。
    return transferCoins(userId, input);
  });
}
