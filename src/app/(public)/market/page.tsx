import TradeList from "@/components/trade/TradeList";
import TradeActions from "@/components/trade/TradeActions";
import TradeSearch from "@/components/trade/TradeSearch";
import TradeTabs from "@/components/trade/TradeTabs";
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
    <main className="p-6 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <div className="w-54">
        <TradeSearch />
        </div>
        {user && <TradeActions />}

      </div>
      <div className="my-3 w-full">
        <TradeTabs />
      </div>

      <TradeList posts={posts} userId={user?.id} />
    </main>
  );
}