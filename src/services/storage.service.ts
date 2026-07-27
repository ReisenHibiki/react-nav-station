// 这里负责缓存失效或不存在新头像上传部分
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";


const BUCKET_NAME = "avatars";

export async function uploadAvatar(username: string, buffer: Buffer) {
    const filePath = `${username.toLowerCase()}.webp`;

    const adminSupabase = createAdminClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!
    );

  const { data, error } = await adminSupabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, buffer, {
      contentType: "image/webp",
      // 如果已经存在，覆盖
      upsert: true,
    });

  if (error) {
    console.error("Avatar upload failed:", error);
    throw new Error("Avatar upload failed");
  }

  const { data: publicData } = adminSupabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(data.path);

  return {
    storagePath: data.path,
    publicUrl: publicData.publicUrl,
  };
}


// 获取storage文件的public Url
export async function getAvatarPublicUrl(
    storagePath: string
) {
    const supabase = await createClient();

    const { data } = supabase
        .storage
        .from(BUCKET_NAME)
        .getPublicUrl(storagePath);

    return data.publicUrl;
}