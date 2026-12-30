import { and, asc, desc, eq, inArray, lt, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { profiles, wallets, walletTransactions as ledger } from "@/db/schema";
import { HISTORY_PAGE_SIZE, MAX_BALANCE, TREASURY_ID } from "./wallet.constants";
import type { TransferRecipient, TransferRequest, TransferReceipt } from "./wallet.types";
import { calculateTransferFee } from "./wallet.utils";


// 可以直接向用户展示的钱包业务错误
export class WalletError extends Error {
  // 未指定状态码时按请求参数错误处理
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}


// 获取收款人的公开用户名和头像
export async function getTransferRecipient(userId: string, recipientId: string): Promise<TransferRecipient> {
  if (recipientId === userId) throw new WalletError("不能转账给自己");

  // 只允许向已开通钱包的普通用户转账
  const [recipient] = await db
    .select({
      username: profiles.username,
      avatar: profiles.avatar,
    })
    .from(wallets)
    .innerJoin(profiles, eq(wallets.userId, profiles.id))
    .where(
      and(
        eq(wallets.userId, recipientId),
        ne(wallets.id, TREASURY_ID)
      )
    );

  if (!recipient) throw new WalletError("未找到可收款的钱包，请检查用户 UUID", 404);

  return recipient;
}


// 扣款、入账和写入流水在同一个事务中执行，任何一步失败都会回滚
export async function transferCoins(userId: string, request: TransferRequest): Promise<TransferReceipt> {
  // 核对付款人与当前登录用户是否一致，避免切换账号后误转账
  const { amount, transferId, senderId } = request;

  // 统一 UUID 大小写后再与登录账号比较
  const recipientId = request.recipientId.toLowerCase();

  if (senderId !== userId) throw new WalletError("登录账号已变更，请刷新页面", 403);
  if (recipientId === userId) throw new WalletError("不能转账给自己");

  return db.transaction(async tx => {
    // 按钱包 ID 升序加锁，避免双方同时互转时各锁住一个钱包再互相等待
    const participants = await tx
      .select()
      .from(wallets)
      .where(inArray(wallets.userId, [userId, recipientId]))
      .orderBy(asc(wallets.id))
      .for("update");

    // 当前登录用户的钱包
    const sender = participants.find(wallet => wallet.userId === userId);

    // 收款人的钱包
    const recipient = participants.find(wallet => wallet.userId === recipientId);

    if (!sender || !recipient || sender.id === TREASURY_ID || recipient.id === TREASURY_ID) {
      throw new WalletError("钱包不存在或不支持转账", 404);
    }

    // 加锁后先查原单再检查余额，已扣款的转账重试时直接返回回执
    const previous = await tx
      .select()
      .from(ledger)
      .where(
        and(
          eq(ledger.fromWalletId, sender.id),
          eq(ledger.transferId, transferId),
        )
      );

    if (previous.length) {
      // 核对原转账的收款人和金额
      const payment = previous.find(row => row.type === "TRANSFER");

      // 重试时返回原单实际销毁的手续费
      const burn = previous.find(row => row.type === "TRANSFER_FEE_BURN");

      if (!burn || payment?.toWalletId !== recipient.id || payment.amount !== amount) {
        throw new WalletError("转账编号已使用，请核对交易记录", 409);
      }
      return { transferId, amount, fee: burn.amount, balance: sender.balance };
    }

    // 服务端根据转账金额独立计算手续费
    const fee = calculateTransferFee(amount);

    // 付款人扣除转账金额和手续费后的余额
    const balance = sender.balance - amount - fee;

    if (balance < 0) throw new WalletError("余额不足，请预留手续费");
    if (recipient.balance + amount > MAX_BALANCE) throw new WalletError("收款钱包余额将超出上限");

    // 双方钱包使用同一更新时间，转账不增加累计挖矿奖励
    const updatedAt = new Date();

    await tx
      .update(wallets)
      .set({
        balance,
        updatedAt
      })
      .where(eq(wallets.id, sender.id));

    await tx
      .update(wallets)
      .set({
        balance: recipient.balance + amount,
        updatedAt
      })
      .where(eq(wallets.id, recipient.id));

    // 转账和销毁流水共用 transferId，手续费没有收款钱包
    await tx
      .insert(ledger)
      .values([
        {
          fromWalletId: sender.id,
          toWalletId: recipient.id,
          amount,
          type: "TRANSFER",
          transferId
        },
        {
          fromWalletId: sender.id,
          toWalletId: null,
          amount: fee,
          type: "TRANSFER_FEE_BURN",
          transferId
        },
      ]);

    return { transferId, amount, fee, balance };
  });
}


// 按流水 ID 从新到旧查询收支记录，before 用于加载更早的记录
export async function getWalletHistory(userId: string, before?: number) {
  // 使用登录用户的 UUID 查找对应的钱包 ID
  const [wallet] = await db
    .select({ id: wallets.id })
    .from(wallets)
    .where(eq(wallets.userId, userId));

  if (!wallet) throw new WalletError("钱包不存在", 404);

  // 当前钱包是收款方时记为收入。销毁记录的收款方为 NULL，应记为支出。
  const incoming = sql<boolean>`${ledger.toWalletId} is not distinct from ${wallet.id}`;

  // 收入查付款人，支出查收款人。使用左连接，保留没有交易对方的挖矿和销毁流水。
  const rows = await db
    .select({
      id: ledger.id,
      amount: ledger.amount,
      type: ledger.type,
      description: ledger.description,
      createdAt: ledger.createdAt,
      transferId: ledger.transferId,
      incoming,
      username: profiles.username,
    })
    .from(ledger)
    .leftJoin(
      wallets,
      eq(
        wallets.id,
        sql`case when ${incoming} then ${ledger.fromWalletId} else ${ledger.toWalletId} end`
      )
    )
    .leftJoin(profiles, eq(profiles.id, wallets.userId))
    .where(
      and(
        or(
          eq(ledger.fromWalletId, wallet.id),
          eq(ledger.toWalletId, wallet.id)
        ),
        before ? lt(ledger.id, before) : undefined,
      )
    )
    .orderBy(desc(ledger.id))
    .limit(HISTORY_PAGE_SIZE + 1);

  // 多查一条判断是否还有下一页，下一次从本页最后一条记录往前查
  return {
    entries: rows.slice(0, HISTORY_PAGE_SIZE),
    next: rows.length > HISTORY_PAGE_SIZE ? rows[HISTORY_PAGE_SIZE - 1].id : null,
  };
}
