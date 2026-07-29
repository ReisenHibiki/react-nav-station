import Image from "next/image";
import TradeDeleteButton from "@/components/trade/TradeDeleteButton";
import { TradePost } from "@/types/trade";

interface Props {
  post: TradePost;
  userId: string | null | undefined;
}

const TYPE_CONFIG = {
  SELL: {
    label: "出售",
    bgColor: "bg-emerald-200",
    textColor: "text-emerald-700",
    borderColor: "border-emerald-200",
    ribbonColor: "from-emerald-300 to-emerald-500",
    icon: "💰",
  },
  BUY: {
    label: "求购",
    bgColor: "bg-blue-200",
    textColor: "text-blue-700",
    borderColor: "border-blue-200",
    ribbonColor: "from-blue-300 to-blue-500",
    icon: "🛒",
  },
  OFFER_SERVICE: {
    label: "提供服务",
    bgColor: "bg-purple-200",
    textColor: "text-purple-700",
    borderColor: "border-purple-200",
    ribbonColor: "from-purple-300 to-purple-500",
    icon: "✨",
  },
  REQUEST_SERVICE: {
    label: "需要服务",
    bgColor: "bg-orange-200",
    textColor: "text-orange-700",
    borderColor: "border-orange-200",
    ribbonColor: "from-orange-300 to-orange-500",
    icon: "🔧",
  },
};

export default function TradeCard({ post, userId }: Props) {
  const typeConfig = TYPE_CONFIG[post.type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.SELL;

  return (
    <div
      className="
        group
        relative
        w-full
        rounded-xl
        bg-white
        border
        border-gray-100
        shadow-sm
        hover:shadow-md
        hover:border-gray-200
        p-5
        transition-all
        duration-200
        select-none
        overflow-hidden
      "
    >
      {/* 顶部装饰条 */}
      <div
        className={`
          absolute
          top-0
          left-0
          right-0
          h-1
          ${typeConfig.bgColor}
          rounded-t-xl
        `}
      />

      {/* 右下角礼物包装斜线装饰 */}
      <div
        className={`
          absolute
          -bottom-19
          -right-19
          w-32
          h-32
          bg-linear-to-br
          ${typeConfig.ribbonColor}
          opacity-25
          rotate-45
          group-hover:opacity-20
          transition-opacity
          duration-300
        `}
      />
      <div
        className={`
          absolute
          -bottom-10
          -right-10
          w-20
          h-20
          bg-white
          ${typeConfig.ribbonColor}
          opacity-25
          rotate-45
          group-hover:opacity-25
          transition-opacity
          duration-300
          delay-75
        `}
      />

      {/* 用户信息 + 删除按钮 */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <Image
            src={`/api/avatar/${post.user.username}`}
            className="
              w-10
              h-10
              rounded-bl-4xl
              ring-2
              ring-gray-100
              object-cover
            "
            alt="头像"
            width={40}
            height={40}
            unoptimized
            loading="lazy"
          />
          <span className="font-medium text-gray-700">
            {post.user.username ?? "未知玩家"}
          </span>
        </div>

        {userId === post.user.id && (
          <TradeDeleteButton id={post.id} />
        )}
      </div>

      {/* 标题 */}
      <h3 className="mt-3 text-lg font-bold text-gray-800 line-clamp-1 relative z-10">
        {post.title}
      </h3>

      {/* 描述 */}
      {post.description ? (
        <p className="mt-2 text-sm text-gray-500 line-clamp-2 relative z-10">
          {post.description}
        </p>
      ) : <p className="mt-2 text-sm text-gray-500 line-clamp-2 relative z-10">
          {"\u00A0"}
        </p>
      }

      {/* 底部信息 */}
      <div className="mt-4 flex items-center justify-between relative z-10">
        {/* 价格 */}
        <div className="text-lg font-bold text-gray-800">
          {post.price !== null ? (
            <span>🪙 {post.price}</span>
          ) : (
            <span className="text-gray-400 font-normal">面议</span>
          )}
        </div>

        {/* 类型标签 */}
        <span
          className={`
            px-3
            py-1
            text-xs
            font-medium
            rounded-full
            ${typeConfig.bgColor}
            ${typeConfig.textColor}
            border
            ${typeConfig.borderColor}
            relative
            z-10
          `}
        >
          {typeConfig.icon} {typeConfig.label}
        </span>
      </div>

      {/* 发布时间 */}
      <div className="mt-3 text-xs text-gray-400 relative z-10">
        {post.createdAt ? new Date(post.createdAt).toLocaleDateString("zh-CN") : ""}
      </div>
    </div>
  );
}