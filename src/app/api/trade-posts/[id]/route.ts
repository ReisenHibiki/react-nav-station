import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

import { createClient } from "@/lib/supabase/server";
import { db } from "@/db";
import { tradePosts } from "@/db/schema";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function DELETE(
  request: Request,
  { params }: RouteParams
) {
  try {

    const supabase = await createClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "未登录" },
        { status: 401 }
      );
    }

// 删除前检查权限
    const { id } = await params;
    const postId = Number(id);

    const post = await db
      .select(
        {userId: tradePosts.userId}
      )
      .from(tradePosts)
      .where(eq(tradePosts.id, postId));

    if (post.length === 0) {
      return NextResponse.json(
        { error: "帖子不存在" },
        { status: 404 }
      );
    }

    if (post[0].userId !== user.id) {
      return NextResponse.json(
        { error: "没有权限删除" },
        { status: 403 }
      );
    }

    /**
     * 删除
     */
    await db
      .delete(tradePosts)
      .where(eq(tradePosts.id, postId));

    return NextResponse.json(
      { message: "删除成功" }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "服务器错误" },
      { status: 500 }
    );
  }
}