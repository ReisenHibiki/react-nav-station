import {
  COIN_SCALE,
  MAX_BALANCE,
  MIN_TRANSFER,
  MIN_TRANSFER_FEE,
  TRANSFER_FEE_DIVISOR,
} from "./wallet.constants";
import type { TransferRequest } from "./wallet.types";


// 将数据库金额转成保留两位小数的显示金额，例如 120 转成 "1.20"
export function formatCoins(value: number) {
  return (value / COIN_SCALE).toFixed(2);
}


// 将输入金额转换为最小单位，超过两位小数时拒绝输入，避免改变转账金额
export function parseAmount(input: string) {
  if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(input)) return null;

  // 拆开整数和小数部分，例如 "1.2" 拆成 "1" 和 "2"
  const [whole, fraction = ""] = input.split(".");

  // 小数部分向右补零，"1.2" 对应 100 + 20
  const amount = Number(whole) * COIN_SCALE + Number(fraction.padEnd(2, "0"));

  return amount <= MAX_BALANCE ? amount : null;
}


// 计算转账手续费，不足一个最小单位时向上取整
export function calculateTransferFee(amount: number) {
  // 按比例计算后再检查最低手续费
  const fee = Math.ceil(amount / TRANSFER_FEE_DIVISOR);

  return Math.max(MIN_TRANSFER_FEE, fee);
}


// 点击「全部」时预留手续费，转账金额 x 需要满足 x + x / 200 <= 余额
export function calculateMaxTransfer(balance: number) {
  // 按比例预留手续费后，向下取整得到可转出的最大整数金额
  const amount = Math.floor(balance * TRANSFER_FEE_DIVISOR / (TRANSFER_FEE_DIVISOR + 1));

  return Math.max(0, Math.min(amount, balance - MIN_TRANSFER_FEE));
}


// 只检查 UUID 格式，钱包是否存在由服务端查询
export function isUuid(value: unknown): value is string {
  return typeof value === "string"
    && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);
}


// 校验浏览器提交的转账参数，校验通过后可按 TransferRequest 使用
export function isTransferRequest(value: unknown): value is TransferRequest {
  if (!value || typeof value !== "object") return false;

  // 付款人、收款人和转账编号都必须是 UUID
  const { senderId, recipientId, transferId, amount } = value as Partial<TransferRequest>;

  return isUuid(senderId)
    && isUuid(recipientId)
    && isUuid(transferId)
    && typeof amount === "number"
    && Number.isInteger(amount)
    && amount >= MIN_TRANSFER
    && amount <= MAX_BALANCE;
}
