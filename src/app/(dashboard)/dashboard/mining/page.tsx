"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type PointerEvent, type ReactNode } from "react";
import PauseRounded from "@mui/icons-material/PauseRounded";
import PlayArrowRounded from "@mui/icons-material/PlayArrowRounded";
import CheckRounded from "@mui/icons-material/CheckRounded";
import HelpOutlineRounded from "@mui/icons-material/HelpOutlineRounded";
import AccountBalanceWalletOutlined from "@mui/icons-material/AccountBalanceWalletOutlined";
import NorthEastRounded from "@mui/icons-material/NorthEastRounded";
import { useMining } from "@/hooks/useMining";
import { DAILY_MINING } from "@/lib/mining/protocol";
import { formatCoins } from "@/lib/wallet/wallet.utils";

const idleMiner = "/mining/shark-miner-idle.png";
const activeMiner = "/mining/shark-miner-mining.gif";

function AlgorithmHelp() {
  const [open, setOpen] = useState(false);
  return (
    <span
      className="relative inline-flex"
      onPointerEnter={event => { if (event.pointerType === "mouse") setOpen(true); }}
      onPointerLeave={event => { if (event.pointerType === "mouse") setOpen(false); }}
    >
      <button
        type="button"
        className="grid size-[max(32px,1.7em)] -my-1.5 cursor-help place-items-center rounded-full
          text-[length:max(16px,0.95em)] text-[#9cacc3] hover:text-white focus-visible:text-white"
        aria-label="为什么使用 SHA-256？"
        aria-describedby={open ? "algorithm-help" : undefined}
        onFocus={event => { if (event.currentTarget.matches(":focus-visible")) setOpen(true); }}
        onBlur={() => setOpen(false)}
        onKeyDown={event => { if (event.key === "Escape") setOpen(false); }}
        onClick={event => {
          event.currentTarget.focus();
          setOpen(value => !value);
        }}
      >
        <HelpOutlineRounded fontSize="inherit" />
      </button>
      {open && (
        <span
          role="tooltip"
          id="algorithm-help"
          className="absolute bottom-full left-1/2 z-10 w-[min(290px,78cqi)] -translate-x-1/2
            rounded-[14px] border border-white/15 bg-[#132641f2] px-4 py-3.5 text-left text-sm
            leading-[1.6] text-[#d6e3f3] shadow-[0_10px_30px_#0005] backdrop-blur-[14px]"
        >
          <strong className="mb-1 block text-white">为什么使用 SHA-256？</strong>
          SHA-256 计算快、占用内存少，适合电脑和手机浏览器。矿场分批计算，适时休息，减轻设备负担。
        </span>
      )}
    </span>
  );
}

function MiningStat({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="border-l border-[#e0edff38] pl-[6.4cqi] first:border-0 first:pl-0 @max-[571px]:pl-[4cqi]">
      <dt className="flex items-center text-[length:clamp(13px,1.85cqi,22px)] leading-[1.4] text-[#becce1]">
        {label}
      </dt>
      <dd className="mt-[0.2em] text-[length:clamp(14px,2.5cqi,31px)] leading-tight font-semibold
        whitespace-nowrap tabular-nums @max-[571px]:text-[length:clamp(13px,4cqi,17px)]">
        {children}
      </dd>
    </div>
  );
}

function moveHighlight(event: PointerEvent<HTMLButtonElement>) {
  if (event.pointerType !== "mouse") return;
  const button = event.currentTarget;
  const bounds = button.getBoundingClientRect();
  button.style.setProperty("--x", `${event.clientX - bounds.left}px`);
  button.style.setProperty("--y", `${event.clientY - bounds.top}px`);
}

export default function MiningPage() {
  const { status, phase, rate, pending, error, start, pause } = useMining();
  const { targetProofs, reward, difficulty } = status ?? DAILY_MINING;
  const accepted = status?.acceptedProofs ?? 0;
  const claimed = status?.claimed;
  const running = phase === "running";
  const busy = phase === "loading" || phase === "starting" || phase === "saving";
  const label = claimed ? "今日已领取" : busy ? (phase === "saving" ? "正在保存" : "正在连接")
    : running ? "暂停挖矿" : error ? "重试" : status?.sessionId ? "继续挖矿" : "开始挖矿";

  return (
    <main className="@container mx-auto max-w-[1320px] p-[clamp(16px,2.5vw,40px)]
      [font-family:var(--font-geist-sans),'PingFang_SC','Microsoft_YaHei',sans-serif]">
      <header className="mb-[clamp(16px,2.4cqi,30px)] flex items-center justify-between
        text-[length:clamp(23px,3.25cqi,40px)] leading-tight">
        <h1 className="font-bold tracking-tight text-slate-900">鲨鱼矿场</h1>
        <Link
          href="/dashboard/wallet"
          className="flex items-center gap-[0.4em] text-[length:clamp(14px,1.75cqi,21px)]
            font-semibold text-[#155bea] transition-colors duration-180 hover:text-[#003cbf]"
          title={status && `余额 ${formatCoins(status.balance)} 鱼鱼币`}
        >
          <span className="flex text-[1.35em]"><AccountBalanceWalletOutlined fontSize="inherit" /></span>
          鲨鱼钱包
          <NorthEastRounded fontSize="inherit" />
        </Link>
      </header>

      <section
        aria-label="每日挖矿"
        className="rounded-[clamp(20px,2.6cqi,32px)] px-[5.5cqi] pt-[clamp(16px,2.3cqi,30px)]
          pb-[clamp(16px,2.4cqi,30px)] text-[#f8fbff]
          bg-[radial-gradient(ellipse_95%_95%_at_90%_8%,#1b3d69,#0b1c38_55%,#03091b)]
          shadow-[0_16px_36px_-18px_#142d534d,0_4px_10px_-4px_#142d5326]
          transition-[box-shadow,translate] duration-260
          hover:shadow-[0_22px_48px_-18px_#142d5366,0_6px_14px_-5px_#142d532b]
          motion-safe:hover:-translate-y-0.5"
      >
        <div className="flex items-center justify-between text-[length:clamp(13px,2cqi,24px)]
          @max-[571px]:flex-col @max-[571px]:pt-1.5 @max-[571px]:text-center @max-[571px]:text-[14px]">
          <div>
            <h2 className="font-medium text-cyan-200">每日Mint奖励</h2>
            <p className="my-[0.4em] flex items-baseline gap-[0.45em] text-[length:clamp(16px,2.45cqi,30px)]
              font-semibold @max-[571px]:justify-center">
              <strong className="text-[length:clamp(38px,5.9cqi,74px)] leading-[1.15] font-bold
                tracking-[-0.035em] @max-[571px]:text-[42px]">
                +{formatCoins(reward)}
              </strong>
              鱼鱼币
            </p>
            <p className="text-slate-300">集齐 {targetProofs} 个 Proof 自动到账</p>
          </div>
          <picture className="pointer-events-none mr-[2cqi] w-[38cqi] flex-none select-none
            @max-[571px]:mt-2 @max-[571px]:mr-0 @max-[571px]:w-[min(62cqi,230px)]">
            <source media="(prefers-reduced-motion: reduce)" srcSet={idleMiner} />
            <Image
              src={running ? activeMiner : idleMiner}
              alt=""
              width={720}
              height={480}
              className="h-auto w-full"
              loading="eager"
              unoptimized
            />
          </picture>
        </div>

        <div className="mt-[clamp(15px,1.2cqi,20px)] flex items-center justify-between
          text-[length:clamp(16px,2.28cqi,28px)] font-semibold @max-[571px]:mt-2">
          <h2>Mint进度</h2>
          <span className="flex items-center gap-3 tabular-nums [&_small]:text-[0.74em]
            [&_small]:font-normal [&_small]:text-cyan-200" aria-live="polite">
            {claimed ? <small>今日奖励已到账</small> : pending > 0 && <small>待验证 {pending} 个</small>}
            {accepted} / {targetProofs}
          </span>
        </div>
        <div
          className="mt-[clamp(12px,1.8cqi,22px)] mb-[clamp(20px,3cqi,38px)] flex gap-[0.75cqi]"
          role="progressbar"
          aria-label="已验证证明"
          aria-valuenow={accepted}
          aria-valuemin={0}
          aria-valuemax={targetProofs}
        >
          {Array.from({ length: targetProofs }, (_, i) => (
            <span
              key={i}
              className={`h-[clamp(10px,1.55cqi,19px)] flex-1 rounded-[clamp(3px,0.45cqi,6px)]
                transition-colors duration-280 ease-[ease] ${
                  i < accepted ? "bg-[#83f5fc]" : i < accepted + pending ? "bg-[#8598ff]" : "bg-[#718cb575]"
                }`}
            />
          ))}
        </div>

        <dl className="mb-[clamp(22px,3.4cqi,42px)] grid grid-cols-[31%_36%_33%] border-t
          border-[#e0edff38] pt-[clamp(18px,2.4cqi,30px)] @max-[571px]:grid-cols-[36%_34%_30%]">
          <MiningStat label="实时算力">{(rate / 1000).toFixed(1)} KH/s</MiningStat>
          <MiningStat label={<>算法<AlgorithmHelp /></>}>SHA-256</MiningStat>
          <MiningStat label="当前难度">{difficulty} bits</MiningStat>
        </dl>

        <button
          type="button"
          disabled={busy || claimed}
          onClick={running ? pause : start}
          onPointerMove={moveHighlight}
          className="relative isolate flex min-h-[clamp(50px,6.7cqi,82px)] w-full cursor-pointer
            items-center justify-center gap-[0.4em] overflow-hidden rounded-[clamp(12px,1.6cqi,20px)]
            bg-[#95f1fc] text-[length:clamp(17px,2.3cqi,28px)] font-semibold text-[#061632]
            transition-[scale,box-shadow] duration-200 motion-safe:enabled:active:scale-[0.98]
            enabled:hover:shadow-[0_5px_18px_#74edff24] disabled:cursor-default disabled:bg-[#ffffff1f]
            disabled:text-blue-100 before:pointer-events-none before:absolute before:inset-0 before:-z-10
            before:bg-white/65 before:opacity-0 before:backdrop-blur-[10px] before:transition-opacity
            before:duration-240 enabled:hover:before:opacity-100
            before:[mask-image:radial-gradient(ellipse_170px_90px_at_var(--x,50%)_var(--y,50%),black,transparent)]"
        >
          {!busy && (
            <span className="flex text-[1.35em]">
              {claimed ? <CheckRounded fontSize="inherit" /> : running ? <PauseRounded fontSize="inherit" /> : <PlayArrowRounded fontSize="inherit" />}
            </span>
          )}
          {label}
        </button>
        {error && <p role="alert" className="mt-3 text-center text-sm text-rose-200">{error}</p>}
        <p className="mt-[clamp(14px,2cqi,24px)] text-center text-[length:clamp(13px,1.8cqi,22px)] text-[#bac9de]">
          每天<time className="mx-1">00:00</time>重置
        </p>
      </section>

      {!claimed && (
        <p className="mt-[clamp(14px,2cqi,24px)] text-center text-[13px] leading-[1.7] text-pretty
          text-[#56667c] @max-[571px]:text-left">
          此功能可能会稍微使用处理器性能和电量
        </p>
      )}
    </main>
  );
}
