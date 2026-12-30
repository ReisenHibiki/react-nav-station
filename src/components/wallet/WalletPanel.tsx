"use client";

import { useState } from "react";
import Skeleton from "@/components/Skeleton";
import { useWallet } from "@/hooks/useWallet";
import ContentCopyRounded from "@mui/icons-material/ContentCopyRounded";
import { formatCoins } from "@/lib/wallet/wallet.utils";
import Link from "next/link";
import { DAILY_MINING } from "@/lib/mining/protocol";
import Image from "next/image";
import NorthEastRounded from "@mui/icons-material/NorthEastRounded";
import AccountBalanceWalletOutlined from "@mui/icons-material/AccountBalanceWalletOutlined";

// 交易市场传入 mini，钱包页默认展示完整信息
interface WalletPanelProps {
  mini?: boolean;
}


// 显示钱包余额、收款 UUID 和挖矿奖励
export default function WalletPanel({
  mini = false
}: WalletPanelProps) {
  // 读取共享余额和钱包加载状态
  const { wallet, isPending, error, refreshWallet } = useWallet();

  // 复制后短暂显示操作结果
  const [copyText, setCopyText] = useState("复制收款 UUID");


  if (isPending) return <Skeleton />;

  if (!wallet) {
    if (mini) return <p className="m-4 rounded-2xl bg-white p-6 text-center text-gray-500">钱包不存在</p>;

    return (
      <div className="rounded-2xl bg-white p-6 text-center text-slate-500">
        {error?.message ?? "钱包不存在，请重新登录"}
        <button onClick={refreshWallet} className="ml-3 text-violet-700">重试</button>
      </div>
    );
  }


  // 展示和复制时使用同一个收款 UUID
  const userId = wallet.userId;

  // 将当前用户的 UUID 复制到剪贴板
  async function handleCopyId() {
    try {
      await navigator.clipboard.writeText(userId);
      setCopyText("已复制");
    } catch {
      setCopyText("请手动复制");
    }
    setTimeout(() => setCopyText("复制收款 UUID"), 2000);
  }


  return (
    <div className="select-none">
      {/* 卡片容器 */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-px shadow-2xl">
        {/* 内部卡片 - 毛玻璃效果 */}
        <div className="relative rounded-3xl bg-white/10 backdrop-blur-xl p-5 sm:p-8">
          {/* 装饰光晕 */}
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-linear-to-br from-purple-500/30 to-blue-500/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-linear-to-tr from-pink-500/20 to-orange-500/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-linear-to-r from-purple-400/10 to-blue-400/10 rounded-full blur-2xl"></div>

          {/* 内容 */}
          <div className="relative z-10">
            {/* Header */}
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">

              {!mini && (
                <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
                  <AccountBalanceWalletOutlined className="text-white" />
                </div>
              )}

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
                <NorthEastRounded fontSize="small" />
              </Link>
            </div>

            {/* 余额 */}
            {!mini && (<div className="mt-8 p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
              <p className="text-sm font-medium text-white/50 tracking-wider">
                Balance - 鱼鱼币余额
              </p>
              <div className="flex items-end gap-3 mt-2">
                <span className="text-3xl sm:text-5xl break-all font-bold text-white">
                  {formatCoins(wallet.balance)}
                </span>
                <span className="text-xl font-semibold text-white/40 mb-1">
                  Y
                </span>
              </div>

              <Image
                src="/wallet/shark-wallet.webp"
                alt=""
                width={560}
                height={500}
                unoptimized
                className="pointer-events-none absolute bottom-1 right-[3%] h-auto w-[32%] max-w-32 sm:right-[6%] sm:max-w-41"
              />
            </div>)}

            {!mini && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-white/75">
                <code className="select-text break-all">{userId}</code>
                <button onClick={handleCopyId} className="inline-flex items-center gap-1 py-1 text-white hover:underline">
                  <ContentCopyRounded fontSize="inherit" /> {copyText}
                </button>
              </div>
            )}

            {/* 统计 */}
            {!mini && (<div className="mt-6 grid grid-cols-2 gap-3">
              <div className="group relative overflow-hidden rounded-2xl bg-white/5 backdrop-blur-sm p-4 border border-white/10 hover:bg-white/10 transition-all duration-300">
                <p className="text-xs font-medium text-white/40 tracking-wider">
                  历史总收益
                </p>
                <p className="text-xl font-bold text-white mt-1">
                  {formatCoins(wallet.totalEarned)}
                  <span className="text-sm font-normal text-white/30 ml-1">Y</span>
                </p>
              </div>

              <div className="group relative overflow-hidden rounded-2xl bg-white/5 backdrop-blur-sm p-4 border border-white/10 hover:bg-white/10 transition-all duration-300">
                <p className="text-xs font-medium text-white/40 tracking-wider">
                  今日Mint奖励
                </p>
                <p className="text-xl text-white font-bold mt-1">
                  +{formatCoins(DAILY_MINING.reward)} 
                  <span className="text-sm font-normal text-white/30 ml-1">Y</span>
                </p>
              </div>
            </div>)}

            {/* 底部信息 */}
            <p className="mt-6 border-t border-white/10 pt-4 text-xs text-white/70">
              鱼鱼币
              <Link href="/about/wallet" className="mt-6 border-t border-white/10 pt-4 text-xs text-white/70 hover:underline">
              经济模型 ↗
              </Link>
            </p>
          </div>

          {mini && (<div className="flex items-end gap-3 absolute bottom-4 right-4">
            <span className="text-xl sm:text-xl font-bold text-white">
              {formatCoins(wallet.balance)}
            </span>
            <span className="text-xl font-semibold text-white/40">
              Y
            </span>
          </div>)}
        </div>
      </div>
    </div>
  );
}