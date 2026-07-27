import TradeList from "@/components/trade/TradeList";
import TradeActions from "@/components/trade/TradeActions";

import { createClient } from "@/lib/supabase/server";
import { getTradePosts } from "@/lib/queries/trades";

interface TradePageProps {
  searchParams: Promise<{
    type?: string;
    search?: string;
  }>;
}

async function getUser() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  return user;
}

export default async function TradePage({ searchParams }: TradePageProps) {
  const { type, search } = await searchParams;

  const [posts, user] = await Promise.all([
    getTradePosts({ type, search }),
    getUser()
  ]);

  return (
    <main className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          小鱼交易所
        </h1>
        {user && <TradeActions />}
      </div>

      <TradeList posts={posts} />
    </main>
  );
}