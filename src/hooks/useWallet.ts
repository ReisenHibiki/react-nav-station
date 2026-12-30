"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isUuid } from "@/lib/wallet/wallet.utils";
import type {
  HistoryPage,
  TransferReceipt,
  TransferRecipient,
  TransferRequest,
  WalletResponse,
} from "@/lib/wallet/wallet.types";


// 余额和交易记录共用这个查询前缀，转账后可以一起刷新
const walletQueryKey = ["wallet"] as const;


// 统一解析钱包接口的 JSON 响应，T 表示调用方预期的返回类型
async function fetchWalletApi<T>(url: string, init?: RequestInit): Promise<T> {
  // 浏览器不缓存响应，由 TanStack Query 管理钱包数据
  const response = await fetch(url, { cache: "no-store", ...init });

  // 服务端返回的错误信息也在 JSON 中
  const data = await response.json();

  if (!response.ok) {
    throw new Error(response.status === 401 ? "请先登录" : data.error ?? "请求失败，请稍后重试");
  }

  return data;
}


// 查询当前用户的钱包，多个组件同时挂载时共享一次请求
export function useWallet() {
  // 获取当前页面使用的查询缓存
  const queryClient = useQueryClient();

  // 10 秒内新挂载的组件直接读缓存，最后一个组件卸载后不再保留余额
  const walletQuery = useQuery({
    queryKey: walletQueryKey,
    queryFn: () => fetchWalletApi<WalletResponse>("/api/wallet"),
    staleTime: 10_000,
    gcTime: 0,
    retry: false,
  });

  // 手动刷新余额和已加载的交易记录
  function refreshWallet() {
    return queryClient.invalidateQueries({ queryKey: walletQueryKey });
  }

  // 从 WalletResponse 中取出组件需要的钱包数据
  const wallet = walletQuery.data?.wallet;

  return {
    wallet,
    isPending: walletQuery.isPending,
    error: walletQuery.error,
    refreshWallet,
  };
}


// 查询收款人资料，供转账表单核对用户名和头像
export function useRecipient(userId: string | undefined, recipientId: string, reviewing: boolean) {
  // 等付款人钱包就绪后再查询，核对期间保留已确认的收款人资料
  const recipientQuery = useQuery({
    queryKey: ["recipient", userId, recipientId],
    queryFn: () => fetchWalletApi<TransferRecipient>(
      `/api/wallet/transfer?recipientId=${recipientId}`
    ),
    enabled: !!userId && isUuid(recipientId) && recipientId !== userId && !reviewing,
    retry: false,
    gcTime: 0,
  });

  return recipientQuery;
}


// 提交转账，失败后由用户决定是否使用原交易编号重试
export function useTransfer() {
  // 转账成功后需要更新钱包面板和转账面板共用的余额
  const queryClient = useQueryClient();

  // 转账操作的提交状态、错误和成功回执由 transferMutation 管理
  const transferMutation = useMutation({
    // 只提交转账参数，手续费由服务端计算
    mutationFn: (request: TransferRequest) =>
      fetchWalletApi<TransferReceipt>("/api/wallet/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      }),

    // 离线时直接报告请求失败，避免联网后自动补发转账
    networkMode: "always",
    retry: false,

    // 成功后同步余额并刷新交易记录
    onSuccess: (receipt, request) => {
      // 先用回执更新付款人的余额，避免覆盖切换账号后的钱包数据
      queryClient.setQueryData<WalletResponse>(walletQueryKey, current =>
        current?.wallet?.userId === request.senderId
          ? { wallet: { ...current.wallet, balance: receipt.balance } }
          : current
      );

      // 再向服务端核对余额并刷新交易记录
      void queryClient.invalidateQueries({ queryKey: walletQueryKey });
    },
  });

  return transferMutation;
}


// 获取一页交易记录，首次请求不传 before，之后传入上一页的 next
async function fetchHistoryPage(pageParam: number | null) {
  // before 指定从哪一条流水开始向前查询
  const params = pageParam === null ? "" : `?before=${pageParam}`;

  // 接口每次只返回一页 HistoryPage
  const page = await fetchWalletApi<HistoryPage>(`/api/wallet/transactions${params}`);

  return page;
}


// 按用户分页查询交易记录，钱包加载完成后才发送请求
export function useWalletTransactions(userId?: string) {
  // 每次请求返回的 HistoryPage 都会存入 historyQuery.data.pages
  const historyQuery = useInfiniteQuery({
    queryKey: [...walletQueryKey, userId, "transactions"],
    enabled: !!userId,

    // 第一页的 pageParam 是 null，后续由 getNextPageParam 提供流水 ID
    initialPageParam: null as number | null,
    queryFn: ({ pageParam }) => fetchHistoryPage(pageParam),
    getNextPageParam: page => page.next,

    retry: false,
    gcTime: 0,
  });

  return historyQuery;
}
