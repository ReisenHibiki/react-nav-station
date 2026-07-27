import { db } from "@/db";
import { minecraftAvatarCache } from "@/db/schema";
import { eq } from "drizzle-orm";

/**
 * 查询缓存头像
 */
export async function getCachedAvatar(username: string) {
console.time("drizzle");

const query = db
  .select()
  .from(minecraftAvatarCache)
  .where(eq(minecraftAvatarCache.username, username.toLowerCase()))
  .limit(1);

console.timeEnd("drizzle");

console.time("await");

const result = await query;

console.timeEnd("await");

  return result[0] ?? null;
}

/**
 * 更新头像缓存
 */
export async function updateAvatarCache(
  uuid: string,
  username: string,
  storagePath: string
) {
  const now = new Date();

  /**
   * 缓存有效时间
   *
   * 基础: 7天
   * 随机波动: ±12小时
   */
  const baseExpire = 7 * 24 * 60 * 60 * 1000; // 7天
  const randomOffset = (Math.random() * 24 - 12) * 60 * 60 * 1000; // ±12小时

  const expiresAt = new Date(now.getTime() + baseExpire + randomOffset);

  await db
    .insert(minecraftAvatarCache)
    .values({
      uuid,
      username: username.toLowerCase(),
      storagePath,
      status: "READY",
      expiresAt,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: minecraftAvatarCache.username,
      set: {
        uuid,
        storagePath,
        status: "READY",
        expiresAt,
        updatedAt: now,
      },
    });
}

