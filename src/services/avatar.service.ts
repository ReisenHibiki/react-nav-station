import { getMinecraftProfile } from "@/services/minecraft.service";
import { generateHeadshot } from "@/services/headshot.service";
import { uploadAvatar, getAvatarPublicUrl } from "@/services/storage.service";
import { getCachedAvatar, updateAvatarCache } from "@/services/avatar.repository";



/**
 * 获取 Minecraft 头像
 *
 * 有缓存:返回缓存
 *
 * 无有效缓存:重新生成
 */
export async function getMinecraftAvatar(username: string) {

//查询缓存

  const cached = await getCachedAvatar(username);

// 判断缓存是否有效
if (cached && cached.expiresAt > new Date()) {
    return {
        publicUrl: await getAvatarPublicUrl(cached.storagePath),
    };
}


// 缓存不存在或已经过期

  const profile = await getMinecraftProfile(username);

  if (!profile) {
    throw new Error("Minecraft user not found");
  }

// Sharp生成头像
  const buffer = await generateHeadshot(profile.skinUrl);
  if (!buffer) {
    throw new Error("buffer not found");
  }

// 上传Storage
  const storage = await uploadAvatar(profile.username, buffer);
  if (!storage) {
    throw new Error("storage error");
  }

// 更新数据库缓存
  await updateAvatarCache(profile.uuid, profile.username, storage.storagePath);

// 返回结果
  return {
    publicUrl: storage.publicUrl
  };
}