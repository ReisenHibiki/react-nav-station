import { getMinecraftProfile } from "@/services/minecraft.service";
import { generateHeadshot } from "@/services/headshot.service";
import { uploadAvatar, getAvatarPublicUrl } from "@/services/storage.service";
import {
  getCachedAvatar,
  updateAvatarCache,
  updateAvatarFailed
} from "@/services/avatar.repository";

import {
  getAvatarLock,
  setAvatarLock,
  removeAvatarLock
} from "@/services/avatar.lock";


/**
 * 获取 Minecraft 头像
 *
 * 有缓存:返回缓存
 *
 * 无有效缓存:重新生成
 */
export class MinecraftUserNotFound extends Error {}

export async function getMinecraftAvatar(username: string) {
  username = username.toLowerCase();

  const running = getAvatarLock(username);
  // 如果这个名字有正在获取头像的Promise正在进行，返回该Promise
  if (running) {
    return await running;
  }

  const task = generateAvatar(username);
  // 创建获取该名字的Promise
  setAvatarLock(username, task);

  try {
    // 等待获取该Promise完成的结果
    return await task;
  } finally {
    removeAvatarLock(username);
  }
}

async function generateAvatar(username: string) {
  const cached = await getCachedAvatar(username);

  // 正常缓存
  if (
    cached
    &&
    cached.status === "READY"
    &&
    cached.expiresAt > new Date()
  ) {
    return {
      publicUrl: await getAvatarPublicUrl(cached.storagePath)
    };
  }

  // 失败冷却
  if (
    cached
    &&
    cached.status === "FAILED"
    &&
    cached.retryAfter
    &&
    cached.retryAfter > new Date()
  ) {
    throw new MinecraftUserNotFound();
  }

  const profile = await getMinecraftProfile(username);

  if (!profile) {
    await updateAvatarFailed(username);
    throw new MinecraftUserNotFound();
  }

  const buffer = await generateHeadshot(profile.skinUrl);

  const storage = await uploadAvatar(
    profile.username,
    profile.uuid,
    buffer
  );

  await updateAvatarCache(
    profile.uuid,
    profile.username,
    storage.storagePath
  );

  return {
    publicUrl: storage.publicUrl
  };
}