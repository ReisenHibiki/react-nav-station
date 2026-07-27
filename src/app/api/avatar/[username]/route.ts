import { getMinecraftAvatar } from "@/services/avatar.service";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  {
    params,
  }: {
    params: Promise<{ username: string }>;
  }
) {
  try {
    const { username } = await params;

    const result = await getMinecraftAvatar(username);

    return NextResponse.redirect(result.publicUrl);
  } catch (error) {
    console.error(error);
    // 失败或用户头像获取失败时返回默认图标
    return NextResponse.redirect("https://xvbzfiqmzmhyzpmmpybh.supabase.co/storage/v1/object/public/avatars/default.webp");
  }
}