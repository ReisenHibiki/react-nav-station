import { db } from "@/db";
import { minecraftAvatarCache } from "@/db/schema";
import { eq } from "drizzle-orm";

/**
 * 查询缓存头像
 */
export async function getCachedAvatar(username: string) {

const query = db
  .select()
  .from(minecraftAvatarCache)
  .where(eq(minecraftAvatarCache.username, username.toLowerCase()))
  .limit(1);

const result = await query;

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
   * 基础: 17天
   * 随机波动: 3天
   */
  const baseExpire = 17 * 24 * 60 * 60 * 1000; // 17天
  const randomOffset = (Math.random() * 6 - 3) * 24 * 60 * 60 * 1000; // ±3天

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

/**
 * 记录失败
 * 五分钟内不要再次请求 Mojang
 */
export async function updateAvatarFailed(
  username: string
) {
  const retryAfter = new Date(Date.now() + 1000 * 60 * 5);

  return db.insert(minecraftAvatarCache)
    .values({
      uuid: null,
      username,
      // storagePath字段不能为空
      storagePath: "",
      status: "FAILED",
      expiresAt: new Date(),
      retryAfter,
    })
    .onConflictDoUpdate({
      target: minecraftAvatarCache.username,
      set: {
        status: "FAILED",
        retryAfter,
        updatedAt: new Date()
      }
    });
}