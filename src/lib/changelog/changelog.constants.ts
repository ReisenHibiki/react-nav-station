import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import HolidayVillageOutlinedIcon from "@mui/icons-material/HolidayVillageOutlined";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import StoreOutlinedIcon from "@mui/icons-material/StoreOutlined";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import LockResetRoundedIcon from "@mui/icons-material/LockResetRounded";


// 当前浏览器已读的最新日志版本，查看历史记录不会回退
export const CHANGELOG_STORAGE_KEY = "changelogVersion";

// 按发布时间倒序排列，发布时将新版本插入数组开头
// 0.0.1 至 0.0.4 是按提交历史分组的展示编号
export const CHANGELOG = [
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
export const LATEST_VERSION = CHANGELOG[0].version;
