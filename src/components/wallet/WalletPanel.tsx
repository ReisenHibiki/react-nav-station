"use client";

import { useEffect, useState } from "react";
import { Wallet, formatCoins } from "@/types/wallet";
import Link from "next/link";
import { DAILY_MINING } from "@/lib/mining/protocol";
import Skeleton from "@/components/Skeleton";

interface WalletPanelProps {
  mini?: boolean;
}

export default function WalletPanel({
  mini = false
}: WalletPanelProps) {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWallet() {
      try {
        const res = await fetch("/api/wallet");
        const data = await res.json();
        setWallet(data.wallet);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchWallet();
  }, []);

  if (loading) {
    return (
      <div className="m-4">
        <Skeleton />
      </div>
    );
  }

  if (!wallet) {
    return (
      <div className="m-4 rounded-2xl border border-gray-200 p-6 bg-white/80 backdrop-blur-sm">
        <p className="text-center text-gray-500">钱包不存在</p>
      </div>
    );
  }

  return (
    <div className="m-4 sm:m-6 md:m-8 select-none">
      {/* 卡片容器 */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-px shadow-2xl">
        {/* 内部卡片 - 毛玻璃效果 */}
        <div className="relative rounded-3xl bg-white/10 backdrop-blur-xl p-6 sm:p-8">
          {/* 装饰光晕 */}
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-linear-to-br from-purple-500/30 to-blue-500/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-linear-to-tr from-pink-500/20 to-orange-500/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-linear-to-r from-purple-400/10 to-blue-400/10 rounded-full blur-2xl"></div>

          {/* 内容 */}
          <div className="relative z-10">
            {/* Header */}
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">

                {!mini && 
                (<div className="w-12 h-12 rounded-2xl bg-linear-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v1m0 1v1m0 1v1m0 1v1m0 1v1" />
                  </svg>
                </div>)}

                <div>
                  <h1 className="text-xl font-bold text-white">
                    钱包
                  </h1>
                  <p className="text-xs text-white/50 font-medium tracking-widest">
                    WALLET
                  </p>
                </div>
              </div>

              <Link
                href="/dashboard/mining"
                className="rounded-2xl bg-linear-to-r from-purple-500 to-blue-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg transition hover:brightness-110"
              >
                前往矿场
              </Link>
            </div>

            {/* 余额 */}
            {!mini && (<div className="mt-8 p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
              <p className="text-sm font-medium text-white/50 tracking-wider">
                Balance - 鱼鱼币
              </p>
              <div className="flex items-end gap-3 mt-2">
                <span className="text-5xl font-bold text-white">
                  {formatCoins(wallet.balance)}
                </span>
                <span className="text-xl font-semibold text-white/40 mb-1">
                  Y
                </span>
              </div>
            </div>)}

            {/* 统计 */}
            {!mini && (<div className="mt-6 grid grid-cols-2 gap-3">
              <div className="group relative overflow-hidden rounded-2xl bg-white/5 backdrop-blur-sm p-4 border border-white/10 hover:bg-white/10 transition-all duration-300">
                <p className="text-xs font-medium text-white/40 tracking-wider">
                  总收益
                </p>
                <p className="text-xl font-bold text-white mt-1">
                  {formatCoins(wallet.totalEarned)}
                  <span className="text-sm font-normal text-white/30 ml-1">Y</span>
                </p>
              </div>

              <div className="group relative overflow-hidden rounded-2xl bg-white/5 backdrop-blur-sm p-4 border border-white/10 hover:bg-white/10 transition-all duration-300">
                <p className="text-xs font-medium text-white/40 tracking-wider">
                  每日挖矿奖励
                </p>
                <p className="text-xl text-white font-bold mt-1">
                  +{formatCoins(DAILY_MINING.reward)} Y
                </p>
              </div>
            </div>)}

            {/* 底部信息 */}
            <p className="mt-6 border-t border-white/10 pt-4 text-xs text-white/70">
              每天集齐 {DAILY_MINING.targetProofs} 个 Proof，自动获得 {formatCoins(DAILY_MINING.reward)} 鱼鱼币
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}