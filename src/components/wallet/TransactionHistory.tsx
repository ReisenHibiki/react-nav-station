"use client";

import { useWallet, useWalletTransactions } from "@/hooks/useWallet";
import HistoryRounded from "@mui/icons-material/HistoryRounded";
import NorthEastRounded from "@mui/icons-material/NorthEastRounded";
import SouthWestRounded from "@mui/icons-material/SouthWestRounded";
import LocalFireDepartmentOutlined from "@mui/icons-material/LocalFireDepartmentOutlined";
import RefreshRounded from "@mui/icons-material/RefreshRounded";
import { formatCoins } from "@/lib/wallet/wallet.utils";
import type { WalletTransaction } from "@/lib/wallet/wallet.types";


// 根据流水类型和收支方向生成交易标题
function getTransactionTitle(entry: WalletTransaction) {
  if (entry.type === "TRANSFER") {
    return (entry.incoming ? "收到转账 · " : "转账给 ") + (entry.username ?? "社区用户");
  }
  if (entry.type === "TRANSFER_FEE_BURN") return "转账GAS费 · 已销毁";
  return entry.description || (entry.incoming ? "钱包收入" : "钱包支出");
}


// 展示当前用户的收支记录，支持刷新和加载更多
export default function TransactionHistory() {
  // 从共享缓存获取当前钱包
  const { wallet, refreshWallet } = useWallet();

  // 分页查询当前用户的交易记录，historyQuery.data.pages 的类型为 HistoryPage[]
  const historyQuery = useWalletTransactions(wallet?.userId);

  if (!wallet) return null;

  // 把每页的 entries 合并为一个 WalletTransaction[]，供下方列表渲染
  const entries = historyQuery.data?.pages.flatMap(page => page.entries) ?? [];

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 text-slate-800 shadow-sm sm:p-8">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-3 text-xl font-bold">
          <span className="grid size-10 place-items-center rounded-xl bg-violet-100 text-violet-700">
            <HistoryRounded />
          </span>
          交易记录
        </h2>
        <button className="flex items-center gap-1 py-2 text-sm text-violet-700 disabled:opacity-50 cursor-pointer"
          disabled={historyQuery.isFetching} onClick={refreshWallet}>
          <RefreshRounded fontSize="small" className={historyQuery.isFetching ? "animate-spin" : ""} />
          刷新
        </button>
      </div>

      {/* 查询失败时保留已经加载的交易记录 */}
      {historyQuery.isError && (
        <p role="alert" className="mt-4 text-sm text-rose-600">
          {historyQuery.error.message}
        </p>
      )}

      {!entries.length && !historyQuery.isError && (
        <p className="py-8 text-center text-sm text-slate-500">
          {historyQuery.isPending ? "正在加载交易记录…" : "暂无交易记录"}
        </p>
      )}
      {/* 交易记录列表，转账金额与销毁的手续费分开显示 */}
      <ul className="mt-3 divide-y divide-slate-100">
        {entries.map(entry => {
          // 手续费销毁单独标识
          const burn = entry.type === "TRANSFER_FEE_BURN";

          // 销毁、收入和普通支出使用不同的颜色
          const color = burn ? "text-orange-600" : entry.incoming ? "text-emerald-700" : "text-slate-800";

          // 通过图标区分销毁和收支方向
          const Icon = burn ? LocalFireDepartmentOutlined : entry.incoming ? SouthWestRounded : NorthEastRounded;

          return (
            <li key={entry.id} className="flex items-start gap-3 py-4 text-sm">
              <span className={`hidden size-9 shrink-0 place-items-center rounded-full bg-slate-50 sm:grid ${color}`}>
                <Icon fontSize="small" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2 font-semibold">
                  <span className="break-all">{getTransactionTitle(entry)}</span>
                  <span className={`whitespace-nowrap tabular-nums sm:text-base ${color}`}>
                    {entry.incoming ? "+" : "−"}{formatCoins(entry.amount)} Y
                  </span>
                </div>
                <time dateTime={entry.createdAt} className="mt-1 block text-xs text-slate-500">
                  {new Date(entry.createdAt).toLocaleString("zh-CN", { hour12: false })}
                </time>
                {/* 同一笔转账和手续费的交易编号一致，方便核对 */}
                {entry.transferId && (
                  <details className="mt-1 text-xs text-slate-500">
                    <summary className="w-fit cursor-pointer hover:text-violet-700">交易编号</summary>
                    <code className="mt-1 block break-all">{entry.transferId}</code>
                  </details>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {/* 上一页返回 next 时才显示加载更多按钮 */}
      {historyQuery.hasNextPage && (
        <button
          className="mt-2 w-full rounded-xl bg-slate-50 py-3 text-sm font-medium text-violet-700 hover:bg-violet-50 cursor-pointer"
          disabled={historyQuery.isFetching}
          onClick={() => historyQuery.fetchNextPage()}
        >
          {historyQuery.isFetchingNextPage ? "加载中…" : "加载更多"}
        </button>
      )}
    </section>
  );
}
