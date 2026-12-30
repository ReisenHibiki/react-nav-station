import TradeList from "@/components/trade/TradeList";
import TradeActions from "@/components/trade/TradeActions";
import TradeSearch from "@/components/trade/TradeSearch";
import TradeTabs from "@/components/trade/TradeTabs";
import { createClient } from "@/lib/supabase/server";
import { getTradePosts } from "@/lib/queries/trades";
import WalletPanel from "@/components/wallet/WalletPanel";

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
      <div className="mb-6">
        <WalletPanel mini/>        
      </div>
      <div className="flex justify-between items-center mb-6">
        <div className="w-54">
        <TradeSearch />
        </div>
        
        {user ? <TradeActions /> 
        : <div className="          
          px-3
          lg:px-10
          py-2
          bg-green-300
          text-white
          text-sm
          font-medium
          rounded-lg
          select-none">登录发布</div>}

      </div>
      <div className="my-3 w-full">
        <TradeTabs />
      </div>

      <TradeList posts={posts} userId={user?.id} />
    </main>
  );
}