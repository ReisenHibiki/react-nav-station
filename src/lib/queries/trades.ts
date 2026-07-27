import { and, desc, eq, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { tradePosts, profiles } from "@/db/schema";
import { TradePost } from "@/types/trade";

export interface GetTradePostsOptions {
  type?: string;
  search?: string;
}

/**
 * 获取有效的交易帖子
 *
 * - 只返回未过期的帖子 (expireAt > NOW())
 * - 支持按类型过滤
 * - 支持标题/描述搜索
 * - 关联用户信息
 */
export async function getTradePosts(options: GetTradePostsOptions = {}): Promise<TradePost[]> {
  const { type, search } = options;

  const conditions = [
    gt(tradePosts.expireAt, new Date())
  ];

  // 类型过滤
  if (type) {
    const allowTypes = ["BUY", "SELL", "OFFER_SERVICE", "REQUEST_SERVICE"];
    if (allowTypes.includes(type)) {
      conditions.push(eq(tradePosts.type, type));
    }
  }

  // 搜索过滤
  if (search && search.trim()) {
    const searchTerm = `%${search.trim()}%`;
    conditions.push(
      sql`${tradePosts.title} ILIKE ${searchTerm} OR ${tradePosts.description} ILIKE ${searchTerm}`
    );
  }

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
    .innerJoin(profiles, eq(tradePosts.userId, profiles.id))
    .where(and(...conditions))
    .orderBy(desc(tradePosts.createdAt));

  // Convert Date fields to strings to match TradePost type
  return posts as TradePost[];
}