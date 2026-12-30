"use client";

import { useState } from "react";
import Avatar from "@/components/Avatar";
import { useRecipient, useTransfer, useWallet } from "@/hooks/useWallet";
import SwapHorizRounded from "@mui/icons-material/SwapHorizRounded";
import LocalFireDepartmentOutlined from "@mui/icons-material/LocalFireDepartmentOutlined";
import { MIN_TRANSFER, MIN_TRANSFER_FEE, TRANSFER_FEE_DIVISOR } from "@/lib/wallet/wallet.constants";
import type { TransferRecipient, TransferRequest } from "@/lib/wallet/wallet.types";
import { formatCoins, isUuid, calculateMaxTransfer, parseAmount, calculateTransferFee } from "@/lib/wallet/wallet.utils";


// 核对时显示收款人资料，提交时只发送 request
type TransferReview = {
  recipient: TransferRecipient;
  request: TransferRequest;
};


// 收款人和金额输入框的样式
const inputStyle =
  "mt-2 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base font-normal outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100";

// 核对和确认转账按钮的样式
const buttonStyle =
  "rounded-xl bg-violet-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:bg-slate-300";


// 核对收款人和金额，确认后提交转账
export default function TransferPanel() {
  // 与钱包信息面板共用余额缓存，查询失败时可在这里重试
  const { wallet, isPending, error: walletError, refreshWallet } = useWallet();

  // 转账请求、提交状态和回执由同一个 Hook 管理
  const transferMutation = useTransfer();

  // 收款人输入框中的原始 UUID
  const [recipientInput, setRecipientInput] = useState("");

  // 保留输入中的小数点和末尾的零
  const [amountInput, setAmountInput] = useState("");

  // 进入核对阶段时保存收款人、金额和交易编号
  const [review, setReview] = useState<TransferReview | null>(null);

  // 去掉 UUID 两端的空格并统一大小写
  const recipientId = recipientInput.trim().toLowerCase();

  // 钱包加载完成且 UUID 有效后才查询收款人
  const recipientQuery = useRecipient(wallet?.userId, recipientId, !!review);


  if (isPending) {
    return <p role="status" className="p-5 text-slate-500">正在加载转账信息…</p>;
  }

  if (!wallet) {
    return (
      <div role="alert" className="rounded-3xl border border-slate-200 bg-white p-5 text-slate-600">
        {walletError?.message ?? "钱包不存在，暂时无法转账"}
        <button onClick={refreshWallet} className="ml-3 text-violet-700">重试</button>
      </div>
    );
  }


  // 提交期间禁用按钮，防止重复点击
  const pending = transferMutation.isPending;

  // 成功后显示本次转账回执
  const receipt = transferMutation.data;

  // 网络异常或响应无法解析时，提示用户先核对交易记录
  const error =
    transferMutation.error instanceof TypeError || transferMutation.error instanceof SyntaxError
      ? "未收到转账结果"
      : transferMutation.error?.message;


  // 核对期间固定显示进入核对页时保存的收款人资料
  const recipient = review?.recipient ?? recipientQuery.data;

  // 先检查输入格式和本人账号，再显示接口返回的错误
  const recipientError =
    !recipientId ? ""
    : !isUuid(recipientId) ? "请输入完整的用户 UUID"
    : recipientId === wallet.userId ? "不能转账给自己"
    : recipientQuery.error?.message;


  // 将转账金额转换为最小单位，1.00 Y 对应 100
  const amount = parseAmount(amountInput);

  // 达到最低转账金额后才计算手续费
  const fee = amount && amount >= MIN_TRANSFER
    ? calculateTransferFee(amount)
    : 0;

  // 实际扣款金额
  const total = (amount ?? 0) + fee;

  // 校验金额格式、最低转账金额和可用余额
  const amountError =
    !amountInput ? ""
    : amount === null ? "请输入有效金额，最多两位小数"
    : amount < MIN_TRANSFER ? `最低转账金额为 ${formatCoins(MIN_TRANSFER)} Y`
    : total > wallet.balance ? "余额不足，请预留手续费"
    : "";

  // 收款人查询完成且金额有效时，允许核对转账
  const canReview =
    recipient?.username &&
    !recipientError &&
    !recipientQuery.isFetching &&
    amount &&
    !amountError;


  // 提交已核对的转账
  function handleSubmit() {
    if (!review || pending) return;

    transferMutation.mutate(review.request, {
      // 只有成功后才清空表单，失败时保留原交易编号用于重试
      onSuccess: () => {
        setRecipientInput("");
        setAmountInput("");
        setReview(null);
      },
    });
  }


  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 text-slate-800 shadow-sm sm:p-8">
      <h2 className="flex items-center gap-3 text-xl font-bold">
        <span className="grid size-10 place-items-center rounded-xl bg-violet-100 text-violet-700">
          <SwapHorizRounded />
        </span>
        {review ? "确认转账" : "鱼鱼币转账"}
      </h2>

      {/* 转账成功回执 */}
      {receipt && (
        <div role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
          转账成功，到账 {formatCoins(receipt.amount)} Y，已销毁 {formatCoins(receipt.fee)} Y
          <p className="mt-1 break-all font-mono text-xs">交易编号 {receipt.transferId}</p>
        </div>
      )}

      {/* 收款人和转账金额 */}
      <div className="mt-6 grid gap-5 text-sm font-medium lg:grid-cols-[3fr_2fr]">

        {/* 核对时将 UUID 输入框切换为只读文本 */}
        <div className="min-w-0">
          {!review && (
            <label className="block">
              收款用户 UUID
              <input
                className={inputStyle}
                autoComplete="off"
                spellCheck={false}
                placeholder="粘贴对方的用户 UUID"
                value={recipientInput}
                onChange={e => {
                  setRecipientInput(e.target.value);
                  if (receipt) transferMutation.reset();
                }}
              />
            </label>
          )}

          {review && (
            <p className="break-all font-mono text-xs text-slate-500">
              {recipientId}
            </p>
          )}

          {/* 收款人查询结果 */}
          <div aria-live="polite" className="mt-2 text-sm">
            {recipientError && !review ? (
              <span className="text-rose-600">{recipientError}</span>
            ) : recipient?.username ? (
              <div className="flex items-center gap-2 break-all text-violet-800">
                <Avatar
                  key={recipient.avatar ?? recipientId}
                  avatar={recipient.avatar}
                  username={recipient.username}
                  className="size-7! shrink-0 rounded-lg! bg-violet-100! font-bold text-violet-800!"
                />
                {recipient.username}
              </div>
            ) : recipientQuery.isFetching && "正在核对收款人…"}
          </div>
        </div>

        {/* 核对时显示对方实际到账的金额 */}
        {review ? (
          <p className="text-base font-bold lg:text-right">
            对方到账 {formatCoins(review.request.amount)} Y
          </p>
        ) : (
          <div className="min-w-0">
            <div className="flex flex-wrap justify-between gap-1">
              <label htmlFor="transfer-amount">转账金额</label>
              <span className="text-slate-500">可用 {formatCoins(wallet.balance)} Y</span>
            </div>

            <div className="relative">
              <input
                id="transfer-amount"
                className={inputStyle + " pr-24"}
                inputMode="decimal"
                placeholder="0.00"
                value={amountInput}
                autoComplete="off"
                onChange={e => {
                  setAmountInput(e.target.value);
                  if (receipt) transferMutation.reset();
                }}
              />

              {/* 点击「全部」时预留手续费 */}
              <button
                className="absolute right-4 top-2 bottom-0 font-semibold text-violet-700"
                onClick={() => {
                  setAmountInput(formatCoins(calculateMaxTransfer(wallet.balance)));
                  if (receipt) transferMutation.reset();
                }}
              >
                <span className="mr-3 font-normal text-slate-500">Y</span>全部
              </button>
            </div>

            {amountError && <p className="mt-2 text-rose-600">{amountError}</p>}
          </div>
        )}
      </div>

      {/* 手续费和实际扣款金额 */}
      <div className="mt-5 space-y-3 rounded-2xl bg-slate-50 p-4 text-sm tabular-nums">
        <div className="flex justify-between gap-2 text-slate-600">
          <span className="flex items-center gap-1">
            <LocalFireDepartmentOutlined fontSize="small" className="text-orange-500" />
            手续费
          </span>
          <span>{fee ? formatCoins(fee) : "—"} Y</span>
        </div>

        <p className="text-xs leading-5 text-slate-500">
          每笔至少转 {formatCoins(MIN_TRANSFER)} Y。手续费按 {100 / TRANSFER_FEE_DIVISOR}% 收取，
          向上取整至 {formatCoins(1)} Y，最低 {formatCoins(MIN_TRANSFER_FEE)} Y，全部销毁。
        </p>

        <div className="flex justify-between border-t border-slate-200 pt-3 font-semibold">
          <span>实际扣除</span>
          <span className="text-violet-700">{fee ? formatCoins(total) : "—"} Y</span>
        </div>
      </div>

      {/* 确认提示和转账错误信息 */}
      {review && (
        <p className="mt-4 text-sm text-slate-600">
          转账后无法撤回，请核对收款人和金额。
        </p>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-rose-600">
          {error}。请先核对交易记录，原单重试不会重复扣款。
        </p>
      )}

      {/* 首次点击只核对信息，点击「确认转账」才发送转账请求 */}
      <div className="mt-5 flex justify-end gap-3">
        {review ? (
          <>
            <button
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm"
              disabled={pending}
              onClick={() => {
                setReview(null);
                transferMutation.reset();
              }}
            >
              返回修改
            </button>

            <button className={buttonStyle} disabled={pending} onClick={handleSubmit}>
              {pending ? "转账中…" : error ? "原单重试" : "确认转账"}
            </button>
          </>
        ) : (
          <button
            className={buttonStyle + " w-full sm:w-auto"}
            disabled={!canReview}
            onClick={() => {
              // 每次进入核对阶段时生成新的交易编号
              if (canReview && recipient && amount) setReview({
                recipient,
                request: {
                  senderId: wallet.userId,
                  recipientId,
                  amount,
                  transferId: crypto.randomUUID(),
                },
              });
            }}
          >
            核对转账
          </button>
        )}
      </div>
    </section>
  );
}
