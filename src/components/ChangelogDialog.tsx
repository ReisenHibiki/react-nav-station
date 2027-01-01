"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import HolidayVillageOutlinedIcon from "@mui/icons-material/HolidayVillageOutlined";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import StoreOutlinedIcon from "@mui/icons-material/StoreOutlined";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import LockResetRoundedIcon from "@mui/icons-material/LockResetRounded";
import { TITLE } from "@/types/title";


// 当前浏览器已读的最新日志版本，查看历史记录不会回退
const CHANGELOG_STORAGE_KEY = "changelogVersion";

// 按发布时间倒序排列，发布时将新版本插入数组开头
// 0.0.1 至 0.0.4 是按提交历史分组的展示编号
const CHANGELOG = [
  {
    version: "0.1.0",
    items: [
      {
        title: "鱼鱼币转账和交易记录上线",
        description: "用好友的收款 UUID 转账，在钱包的「交易记录」中查看收支和手续费。",
        icon: AccountBalanceWalletOutlinedIcon,
        color: "bg-violet-50 text-violet-600",
      },
      {
        title: "聚落新增「所在服务器」",
        description: "填写服务器名称后，玩家在首页卡片和聚落详情页都能看到。",
        icon: HolidayVillageOutlinedIcon,
        color: "bg-blue-50 text-blue-600",
      },
      {
        title: "修复图标显示异常",
        description: "聚落管理页的头像和资源详情页的图标恢复正常显示。",
        icon: ImageOutlinedIcon,
        color: "bg-emerald-50 text-emerald-600",
      },
    ],
  },
  {
    version: "0.0.4",
    items: [
      {
        title: "每日签到改为挖矿",
        description: "从钱包进入矿场，完成当天的挖矿任务即可获得鱼鱼币。",
        icon: AccountBalanceWalletOutlinedIcon,
        color: "bg-violet-50 text-violet-600",
      },
      {
        title: "AI 助理新增字数提示",
        description: "每次提问限 50 个字符，输入框会实时显示已用字数。",
        icon: AutoAwesomeRoundedIcon,
        color: "bg-blue-50 text-blue-600",
      },
            {
        title: "修复刷新后客户端报错",
        description: "卡片详情页刷新后不会再出现浏览器报错",
        icon: ImageOutlinedIcon,
        color: "bg-emerald-50 text-emerald-600",
      },
    ],
  },
  {
    version: "0.0.3",
    items: [
      {
        title: "AI 助理「小鱼」上线",
        description: "小鱼会参考社区资料，解答 Minecraft 玩法和站内功能相关的问题。",
        icon: AutoAwesomeRoundedIcon,
        color: "bg-violet-50 text-violet-600",
      },
      {
        title: "评论区头像恢复显示",
        description: "改用带缓存的头像服务，解决了部分玩家头像加载失败的问题。",
        icon: PersonOutlineRoundedIcon,
        color: "bg-blue-50 text-blue-600",
      },
      {
        title: "修复账号页面的背景显示",
        description: "登录和注册页面的背景图不再重复平铺。",
        icon: ImageOutlinedIcon,
        color: "bg-emerald-50 text-emerald-600",
      },
    ],
  },
  {
    version: "0.0.2",
    items: [
      {
        title: "小鱼交易所上线",
        description: "可以发布出售、求购和服务帖，也能按关键词搜索或按类型筛选。",
        icon: StoreOutlinedIcon,
        color: "bg-blue-50 text-blue-600",
      },
      {
        title: "延长交易帖展示时间",
        description: "发帖费用不变，发布时长延长至 6 天、14 天或 30 天。",
        icon: AccountBalanceWalletOutlinedIcon,
        color: "bg-violet-50 text-violet-600",
      },
      {
        title: "支持修改用户名和简介",
        description: "在「个人资料」中可以编辑简介，每 30 天还能修改一次用户名。",
        icon: PersonOutlineRoundedIcon,
        color: "bg-emerald-50 text-emerald-600",
      },
    ],
  },
  {
    version: "0.0.1",
    items: [
      {
        title: "聚落支持自定义横幅",
        description: "可以上传或更换聚落详情页的横幅，图片大小上限为 5 MB。",
        icon: ImageOutlinedIcon,
        color: "bg-violet-50 text-violet-600",
      },
      {
        title: "开放聚落加入申请",
        description: "玩家可以搜索聚落、提交或撤回申请。管理员可以在成员管理页审核申请。",
        icon: HolidayVillageOutlinedIcon,
        color: "bg-blue-50 text-blue-600",
      },
      {
        title: "支持通过邮箱重置密码",
        description: "在登录页点击「忘记密码」，通过邮件中的链接设置新密码。",
        icon: LockResetRoundedIcon,
        color: "bg-emerald-50 text-emerald-600",
      },
    ],
  },
];

// 默认展示和已读判断都使用首条日志
const LATEST_VERSION = CHANGELOG[0].version;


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
