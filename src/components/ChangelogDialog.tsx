"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import {
  CHANGELOG,
  CHANGELOG_STORAGE_KEY,
  LATEST_VERSION,
} from "@/lib/changelog/changelog.constants";
import { TITLE } from "@/types/title";


// 新版本自动弹出，访客也可以从页脚重新打开并查看历史记录
export default function ChangelogDialog() {
  // 自动提醒和页脚入口共用同一个原生弹窗
  const dialogRef = useRef<HTMLDialogElement>(null);

  // 标签顺序与日志数组一致
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedRelease = CHANGELOG[selectedIndex];

  // 只在浏览器挂载后读取，避免服务端渲染时访问本地存储
  useEffect(() => {
    try {
      if (localStorage.getItem(CHANGELOG_STORAGE_KEY) === LATEST_VERSION) return;
    } catch {
      // 浏览器禁用本地存储时仍允许查看更新
    }

    dialogRef.current?.showModal();
  }, []);

  // 确认、点击遮罩或按 Esc 关闭后，统一记录已读版本
  function handleClose() {
    setSelectedIndex(0);

    try {
      localStorage.setItem(CHANGELOG_STORAGE_KEY, LATEST_VERSION);
    } catch {
      // 存储不可用时不影响关闭弹窗和继续浏览
    }
  }


  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="cursor-pointer transition hover:text-slate-900"
      >
        更新日志
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="changelog-title"
        closedby="any"
        onClose={handleClose}
        className="
          m-auto w-11/12 max-w-md max-h-[90dvh] overscroll-contain
          rounded-2xl bg-white text-base text-slate-800 shadow-2xl
          backdrop:bg-black/40 backdrop:backdrop-blur-sm
          [html:has(&[open])]:overflow-hidden
        "
      >
        <div className="flex max-h-[90dvh] flex-col">
          {/* 版本信息和矿场插图 */}
          <div
            className="
              relative shrink-0 overflow-hidden bg-linear-to-br from-sky-50 via-blue-50 to-indigo-100
              px-5 py-7 sm:px-6 sm:py-9
            "
          >
            <div className="flex items-center gap-2 text-sm font-medium text-blue-700">
              {selectedIndex === 0 ? "最新版本" : "历史版本"}
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs">
                v{selectedRelease.version}
              </span>
            </div>
            <h2 id="changelog-title" className="mt-2 font-bold min-[360px]:text-lg sm:text-xl">
              {TITLE}更新日志
            </h2>
            <Image
              src="/mining/shark-miner-idle.webp"
              alt=""
              width={192}
              height={128}
              className="absolute right-2 -bottom-1 w-[36%] max-w-36 sm:right-6 sm:max-w-none"
            />
          </div>

          {/* 版本超出可视宽度时，桌面端和移动端均显示滚动箭头 */}
          <Tabs
            aria-label="选择更新版本"
            value={selectedIndex}
            onChange={(_, index: number) => setSelectedIndex(index)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            className="shrink-0 border-b border-slate-100"
          >
            {CHANGELOG.map(({ version }) => (
              <Tab
                key={version}
                id={`changelog-tab-${version}`}
                aria-controls="changelog-panel"
                label={`v${version}`}
                sx={{ textTransform: "none" }}
              />
            ))}
          </Tabs>

          {/* 切换版本时从第一条更新开始阅读 */}
          <div
            key={selectedRelease.version}
            id="changelog-panel"
            role="tabpanel"
            aria-labelledby={`changelog-tab-${selectedRelease.version}`}
            tabIndex={0}
            className="overflow-y-auto px-5 pt-5 pb-2 sm:px-6 sm:pt-6"
          >
            <ul className="space-y-5">
              {selectedRelease.items.map(({ title, description, icon: Icon, color }) => (
                <li key={title} className="flex gap-3">
                  <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${color}`}>
                    <Icon fontSize="small" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-pretty text-slate-600">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* 确认已读 */}
          <div className="shrink-0 px-5 pt-3 pb-5 sm:px-6 sm:pt-4 sm:pb-6">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="
                w-full rounded-xl bg-blue-600 py-2.5 font-medium text-white
                shadow-md shadow-blue-500/20 transition hover:bg-blue-700 active:scale-[0.98] cursor-pointer
              "
            >
              我知道了
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
