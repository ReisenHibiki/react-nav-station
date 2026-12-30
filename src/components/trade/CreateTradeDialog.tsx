"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatCoins } from "@/lib/wallet/wallet.utils";
import Link from "next/link";

interface Props {
  open: boolean;
  onClose: () => void;
}

const durationOptions = [
  {
    days: 6,
    cost: 200,
  },
  {
    days: 14,
    cost: 400,
  },
  {
    days: 30,
    cost: 700,
  },
];

export default function CreateTradeDialog({
  open,
  onClose,
}: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("SELL");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState(1);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  if (!open) {
    return null;
  }

  async function handleSubmit() {
    if (!title.trim()) {
      alert("请输入标题");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        "/api/trade-posts",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim() || null,
            type,
            price: price ? Number(price) : null,
            duration,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error ?? "发布失败"
        );
      }

      onClose();
      router.refresh();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "错误"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="
        select-none
        fixed
        inset-0
        bg-black/50
        backdrop-blur-sm
        flex
        items-center
        justify-center
        z-50
      "
      onClick={onClose}
    >
      <div
        className="
          bg-white
          rounded-2xl
          p-6
          w-11/12
          max-w-md
          max-h-[90vh]
          overflow-y-auto
          shadow-2xl
        "
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold text-gray-800 mb-5">
        发布交易
        </h2>

        <div className="space-y-3.5">
          <input
            className="
              w-full
              px-4
              py-2.5
              border
              border-gray-200
              rounded-xl
              bg-gray-50
              focus:outline-none
              focus:ring-2
              focus:ring-blue-500
              focus:bg-white
              focus:border-transparent
              transition-all
              duration-200
            "
            placeholder="标题 *"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />

          <textarea
            className="
              w-full
              px-4
              py-2.5
              border
              border-gray-200
              rounded-xl
              bg-gray-50
              focus:outline-none
              focus:ring-2
              focus:ring-blue-500
              focus:bg-white
              focus:border-transparent
              transition-all
              duration-200
              resize-none
              min-h-20
            "
            placeholder="描述（可选）"
            value={description}
            onChange={e => setDescription(e.target.value)}
          />


          <label className="block text-sm font-medium text-gray-700 mb-1">
            交易类型
          </label>
          <div className="relative">
          <select
            className="
              w-full
              px-4
              py-2.5
              border
              border-gray-200
              rounded-xl
              bg-gray-50
              focus:outline-none
              focus:ring-2
              focus:ring-blue-500
              focus:bg-white
              focus:border-transparent
              transition-all
              duration-200
              appearance-none
              cursor-pointer
            "
            value={type}
            onChange={e => setType(e.target.value)}
          >
            <option value="SELL">💰 出售</option>
            <option value="BUY">🛒 求购</option>
            <option value="OFFER_SERVICE">✨ 提供服务</option>
            <option value="REQUEST_SERVICE">🔧 需要服务</option>
          </select>

          <svg
              className="
                absolute
                right-3
                top-1/2
                -translate-y-1/2
                w-5
                h-5
                text-gray-400
                pointer-events-none
              "
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          
          </div>

          <input
            className="
              w-full
              px-4
              py-2.5
              border
              border-gray-200
              rounded-xl
              bg-gray-50
              focus:outline-none
              focus:ring-2
              focus:ring-blue-500
              focus:bg-white
              focus:border-transparent
              transition-all
              duration-200
            "
            placeholder="价格（留空则为面议）"
            type="number"
            min="0"
            value={price}
            onChange={e => setPrice(e.target.value)}
          />

          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">
              发布时长
            </p>
            <div className="grid grid-cols-3 gap-2">
              {durationOptions.map(item => (
                <button
                  key={item.days}
                  onClick={() => setDuration(item.days)}
                  className={`
                    py-2.5
                    rounded-xl
                    border-2
                    text-sm
                    font-medium
                    transition-all
                    duration-200
                    text-center
                    ${duration === item.days
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-600'
                    }
                  `}
                >
                  {item.days}天
                  <span className="block text-xs opacity-70">
                    {formatCoins(item.cost)} 🐟
                  </span>
                </button>
              ))}
            </div>
          </div>

        </div>

        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">

        <Link
          href="/dashboard/wallet"
          className="
          mt-2
          flex
          flex-1
          font-extralight
          hover:underline
          "
        >
          我的钱包
        </Link>

          <button
            onClick={onClose}
            className="
              px-5
              py-2.5
              text-sm
              font-medium
              text-gray-500
              hover:text-gray-700
              hover:bg-gray-100
              rounded-xl
              transition-colors
            "
          >
            取消
          </button>

          <button
            disabled={loading || !title.trim()}
            onClick={handleSubmit}
            className="
              px-6
              py-2.5
              bg-green-500
              text-white
              text-sm
              font-medium
              rounded-xl
              hover:bg-green-600
              active:bg-green-700
              transition-all
              duration-200
              shadow-sm
              hover:shadow
              disabled:opacity-50
              disabled:cursor-not-allowed
              disabled:hover:bg-green-500
              disabled:hover:shadow-none
              min-w-22.5
              flex
              items-center
              justify-center
              gap-2
            "
          >
            {loading ? (
              <>
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                发布中
              </>
            ) : (
              '发布'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}