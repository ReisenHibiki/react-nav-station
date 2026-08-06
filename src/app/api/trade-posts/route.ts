import { NextResponse } from "next/server";
import { eq, sql, and, gt, desc, count } from "drizzle-orm";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/db";

import {
  wallets,
  walletTransactions,
  tradePosts,
  profiles,
} from "@/db/schema";

// 发布价格规则
const TRADE_POST_COST = {
  6: 200,
  14: 400,
  30: 700,
};

// 发帖子接口   POST
export async function POST(request: Request) {
  try {
    /**
     * 获取当前用户
     */
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "未登录" },
        { status: 401 }
      );
    }

    /**
     * 获取请求参数
     */
    const body = await request.json();
    const {
      title,
      description,
      type,
      price,
      duration,
    } = body;

    /**
     * 基础验证
     */
    if (!title || typeof title !== "string") {
      return NextResponse.json(
        { error: "标题不能为空" },
        { status: 400 }
      );
    }

    const allowTypes = [
      "BUY",
      "SELL",
      "OFFER_SERVICE",
      "REQUEST_SERVICE",
    ];

    if (!allowTypes.includes(type)) {
      return NextResponse.json(
        { error: "交易类型错误" },
        { status: 400 }
      );
    }

    if (!TRADE_POST_COST[duration as keyof typeof TRADE_POST_COST]) {
      return NextResponse.json(
        { error: "发布时长错误" },
        { status: 400 }
      );
    }

  //  一小时最多发布3个帖子
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    const [postCount] = await db
      .select({
        count: count(),
      })
      .from(tradePosts)
      .where(
        and(
          eq(tradePosts.userId, user.id),
          gt(tradePosts.createdAt, oneHourAgo)
        )
      );

    if (postCount.count >= 3) {
      return NextResponse.json(
        {
          error: "一小时内最多发布3个交易",
        },
        {
          status: 429,
        }
      );
    }

    const publishCost = TRADE_POST_COST[duration as keyof typeof TRADE_POST_COST];

    /**
     * 计算过期时间
     */
    const expireAt = new Date(
      Date.now() + duration * 24 * 60 * 60 * 1000
    );

    /**
     * 数据库事务
     */
    const result = await db.transaction(async (tx) => {
      /**
       * 获取用户钱包并锁定
       */
      const userWallet = await tx
        .select()
        .from(wallets)
        .where(eq(wallets.userId, user.id))
        .for("update");

      if (userWallet.length === 0) {
        throw new Error("钱包异常");
      }

      const wallet = userWallet[0];

      /**
       * 检查余额
       */
      if (wallet.balance < publishCost) {
        throw new Error("余额不足");
      }

      /**
       * 扣除用户余额
       */
      await tx
        .update(wallets)
        .set({
          balance: sql`${wallets.balance} - ${publishCost}`,
          updatedAt: new Date(),
        })
        .where(eq(wallets.id, wallet.id));

      /**
       * 增加系统钱包余额
       */
      await tx
        .update(wallets)
        .set({
          balance: sql`${wallets.balance} + ${publishCost}`,
          updatedAt: new Date(),
        })
        .where(eq(wallets.id, 99999));

      /**
       * 创建钱包交易记录
       */
      await tx
        .insert(walletTransactions)
        .values({
          fromWalletId: wallet.id,
          toWalletId: 99999,
          amount: publishCost,
          type: "TRADE_POST_CREATE",
          description: `发布交易广告 ${duration}天`,
        });

      /**
       * 创建交易帖子
       */
      const [post] = await tx
        .insert(tradePosts)
        .values({
          userId: user.id,
          title,
          description: description || null,
          type,
          price: price ?? null,
          expireAt,
        })
        .returning();

      return post;
    });

    return NextResponse.json(
      {
        message: "发布成功",
        post: result,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "服务器错误",
      },
      { status: 500 }
    );
  }
}


// 获取有效交易帖接口   GET
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const search = searchParams.get("search");

    /**
     * 基础条件
     *
     * expireAt > 当前时间
     */
    const conditions = [
      gt(tradePosts.expireAt, new Date())
    ];

    /**
     * 类型过滤
     */
    if (type) {
      const allowTypes = [
        "BUY",
        "SELL",
        "OFFER_SERVICE",
        "REQUEST_SERVICE",
      ];

      if (!allowTypes.includes(type)) {
        return NextResponse.json(
          { error: "类型错误" },
          { status: 400 }
        );
      }

      conditions.push(eq(tradePosts.type, type));
    }

    /**
     * 搜索过滤
     *
     * 在 title 和 description 中搜索
     */
    if (search && search.trim()) {
      const searchTerm = `%${search.trim()}%`;
      conditions.push(
        sql`${tradePosts.title} ILIKE ${searchTerm} OR ${tradePosts.description} ILIKE ${searchTerm}`
      );
    }

    /**
     * 查询帖子
     *
     * join 用户信息
     */
    const posts = await db
      .select({
        id: tradePosts.id,
        title: tradePosts.title,
        description: tradePosts.description,
        type: tradePosts.type,
        price: tradePosts.price,
        expireAt: tradePosts.expireAt,
        createdAt: tradePosts.createdAt,
        user: {
          id: profiles.id,
          username: profiles.username,
          avatar: profiles.avatar,
        }
      })
      .from(tradePosts)
      .innerJoin(
        profiles,
        eq(tradePosts.userId, profiles.id)
      )
      .where(and(...conditions))
      .orderBy(desc(tradePosts.createdAt));

    return NextResponse.json({ posts });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "服务器错误" },
      { status: 500 }
    );
  }
}