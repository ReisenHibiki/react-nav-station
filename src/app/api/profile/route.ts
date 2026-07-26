import { NextResponse } from "next/server";
import { db } from "@/db";
import { createClient } from "@/lib/supabase/server";
import { profiles, usernameHistory } from "@/db/schema";
import { eq, desc } from "drizzle-orm";


const USERNAME_CHANGE_COOLDOWN = 30 * 24 * 60 * 60 * 1000;
const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;


export async function GET(){
const supabase = await createClient();
const { data: { user },}  = await supabase.auth.getUser();

    if (!user) {
        return NextResponse.json(
            {
                isLogin: false
            }, {status: 401}
        )
    } else {
        // 已登录
        const result = await db
        .select()
        .from(profiles)
        .where(eq(profiles.id, user.id))
        const profile = {...result[0]}

        return NextResponse.json(profile, {status:200})
    }
}


// 修改用户名&头像-接口   PATCH
export async function PATCH(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      {
        error: "未登录状态",
      },
      {
        status: 401,
      }
    );
  }

  const body = await request.json();

  const { username, bio } = body;

  // 查询当前 profile
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, user.id));

  if (!profile) {
    return NextResponse.json(
      {
        error: "没有找到Profile",
      },
      {
        status: 404,
      }
    );
  }

  /*
   * 修改 Username
   */
  if (username !== undefined) {
    // 类型防御
    if (typeof username !== "string") {
        return NextResponse.json(
            {
            error: "用户名格式错误",
            },
            {
            status: 400,
            }
        );
    }

    const newUsername = username.trim();

    // 长度检查
    if (newUsername.length < 3 || newUsername.length > 30) {
      return NextResponse.json(
        {
          error: "新用户名必须在3~30个字符大小内",
        },
        {
          status: 400,
        }
      );
    }

    // 只能字母、数字、下划线检查

    if (!USERNAME_REGEX.test(newUsername)) {
    return NextResponse.json(
        {
        error: "用户名只能包含英文字母、数字和下划线(_)",
        },
        {
        status: 400,
        }
    );
    }

    // 是否和当前一样
    if (newUsername === profile.username) {
      return NextResponse.json(
        {
          error: "用户名没有改变",
        },
        {
          status: 400,
        }
      );
    }

    // 查询最近一次修改记录
    const [lastHistory] = await db
      .select()
      .from(usernameHistory)
      .where(eq(usernameHistory.userId, user.id))
      .orderBy(desc(usernameHistory.createdAt))
      .limit(1);


    if (lastHistory) {
      const diff =
        Date.now() -
        lastHistory.createdAt.getTime();

      if (diff < USERNAME_CHANGE_COOLDOWN) {
        return NextResponse.json(
          {
            error:
              "每30天只能修改一次用户名",
          },
          {
            status: 400,
          }
        );
      }
    }
    
    const now = new Date();
    await db.transaction(async (tx) => {
      await tx
        .update(profiles)
        .set({
          username: newUsername,
          avatar: `https://api.rms.net.cn/head/${newUsername}`,
          updatedAt: now,
        })
        .where(eq(profiles.id, user.id));

      await tx.insert(usernameHistory).values({
        userId: user.id,
        oldUsername: profile.username,
        newUsername: newUsername,
        createdAt: now,
      });
    });

    return NextResponse.json(
      {
        success:true,
        username:newUsername,
      },
      {
        status: 200,
      }
    );
  }

  /*
   * 修改 Bio
   */
  if (bio !== undefined) {
    // 类型防御
    if (typeof bio !== "string") {
        return NextResponse.json(
            {
            error: "简介格式错误",
            },
            {
            status: 400,
            }
        );
    }

    const newBio = bio.trim();

    if(newBio.length>300){
        return NextResponse.json(
          {
            error:
              "简介内容不能大于300字",
          },
          {
            status: 400,
          }
        )
    }

    await db
      .update(profiles)
      .set({
        bio: newBio || null,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, user.id));

    return NextResponse.json(
      {
        success: true,
      },
      {
        status: 200,
      }
    );
  }

  return NextResponse.json(
    {
      error: "没有内容需要更新",
    },
    {
      status: 400,
    }
  );
}