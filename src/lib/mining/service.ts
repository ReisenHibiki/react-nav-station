import { randomBytes } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { miningProofs, miningSessions, wallets, walletTransactions } from "@/db/schema";
import { DAILY_MINING, type MiningStatus } from "./protocol";
import { miningDay, validProof, type Submission } from "./server";

export class MiningError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function miningForUser(
  userId: string,
  action: "status" | "start" | Submission,
): Promise<MiningStatus> {
  return db.transaction(async tx => {
    // Serialize daily rewards and market debits on the same wallet, including retries.
    const [wallet] = await tx.select().from(wallets)
      .where(eq(wallets.userId, userId)).for("update");
    if (!wallet) throw new MiningError("钱包不存在，请重新登录", 404);

    const now = new Date();
    const { date, resetInMs } = miningDay(now);
    const [existing] = await tx.select().from(miningSessions).where(and(
      eq(miningSessions.userId, userId), eq(miningSessions.miningDate, date),
    ));
    let session = existing;
    // An old check-in on launch day already consumed today's entitlement.
    const alreadyPaid = !!wallet.lastCheckIn && miningDay(wallet.lastCheckIn).date === date;
    if (action === "start" && !session && !alreadyPaid) {
      [session] = await tx.insert(miningSessions).values({
        ...DAILY_MINING, userId, miningDate: date,
        challenge: randomBytes(32).toString("hex"),
      }).returning();
    }

    const rules = session ?? DAILY_MINING;
    let claimed = alreadyPaid || !!session?.claimedAt;
    const proofs = session ? await tx.select({ nonce: miningProofs.nonce })
      .from(miningProofs).where(eq(miningProofs.sessionId, session.id)) : [];
    const saved = new Set(proofs.map(p => p.nonce));

    if (typeof action === "object") {
      if (!session || session.id !== action.sessionId) {
        throw new MiningError("任务已失效，请刷新今日矿场", 409);
      }
      if (!claimed) {
        const fresh = action.nonces.filter(n => !saved.has(n));
        if (!fresh.every(n => validProof(session.challenge, n, session.difficulty))) {
          throw new MiningError("证明无效，请重新开始挖矿", 400);
        }
        const accepted = fresh.slice(0, session.targetProofs - saved.size);
        if (accepted.length) {
          await tx.insert(miningProofs).values(accepted.map(nonce => ({
            sessionId: session.id, nonce,
          })));
          accepted.forEach(n => saved.add(n));
        }
        if (saved.size === session.targetProofs) {
          await tx.update(miningSessions).set({ claimedAt: now })
            .where(eq(miningSessions.id, session.id));
          await tx.insert(walletTransactions).values({
            fromWalletId: null, toWalletId: wallet.id, amount: session.reward,
            type: "MINING_REWARD", description: "每日挖矿奖励",
          });
          await tx.update(wallets).set({
            balance: sql`${wallets.balance} + ${session.reward}`,
            totalEarned: sql`${wallets.totalEarned} + ${session.reward}`,
            lastCheckIn: now, updatedAt: now,
          }).where(eq(wallets.id, wallet.id));
          wallet.balance += session.reward;
          claimed = true;
        }
      }
    }

    return {
      sessionId: session?.id ?? null,
      challenge: claimed ? null : session?.challenge ?? null,
      difficulty: rules.difficulty, targetProofs: rules.targetProofs, reward: rules.reward,
      acceptedProofs: saved.size, claimed, balance: wallet.balance, resetInMs,
    };
  });
}
