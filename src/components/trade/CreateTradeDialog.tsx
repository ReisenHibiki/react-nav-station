"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  open: boolean;
  onClose: () => void;
}

const durationOptions = [
  {
    days: 1,
    cost: 200,
  },
  {
    days: 3,
    cost: 500,
  },
  {
    days: 7,
    cost: 1200,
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
            title,
            description,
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
        fixed
        inset-0
        bg-black/40
        flex
        items-center
        justify-center
        z-50
      "
    >
      <div
        className="
          bg-white
          rounded-xl
          p-6
          w-96
        "
      >
        <h2 className="text-xl font-bold mb-4">
          发布交易
        </h2>

        <input
          className="border rounded w-full p-2 mb-3"
          placeholder="标题"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />

        <textarea
          className="border rounded w-full p-2 mb-3"
          placeholder="描述（可选）"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />

        <select
          className="border rounded w-full p-2 mb-3"
          value={type}
          onChange={e => setType(e.target.value)}
        >
          <option value="SELL">
            出售
          </option>
          <option value="BUY">
            求购
          </option>
          <option value="OFFER_SERVICE">
            提供服务
          </option>
          <option value="REQUEST_SERVICE">
            需要服务
          </option>
        </select>

        <input
          className="border rounded w-full p-2 mb-3"
          placeholder="价格（可选）"
          type="number"
          value={price}
          onChange={e => setPrice(e.target.value)}
        />

        <div className="mb-4">
          <p>发布时长</p>
          {durationOptions.map(item => (
            <label
              key={item.days}
              className="block"
            >
              <input
                type="radio"
                checked={duration === item.days}
                onChange={() => setDuration(item.days)}
              />
              {" "}
              {item.days}天
              （{item.cost}鱼鱼币）
            </label>
          ))}
        </div>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-3 py-2"
          >
            取消
          </button>

          <button
            disabled={loading}
            onClick={handleSubmit}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            {loading ? "发布中..." : "发布"}
          </button>
        </div>
      </div>
    </div>
  );
}