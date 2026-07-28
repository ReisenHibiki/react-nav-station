"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props {
  id: number;
}

export default function TradeDeleteButton({ id }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    const confirmDelete = confirm(
      "确定删除吗？消耗的鱼鱼币不会返还"
    );

    if (!confirmDelete) return;

    setLoading(true);

    try {
      const res = await fetch(
        `/api/trade-posts/${id}`,
        {
          method: "DELETE"
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error ?? "删除失败"
        );
      }

      router.refresh();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "删除失败"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="
        flex
        items-center
        gap-1.5
        px-3
        py-1.5
        text-sm
        text-red-600
        bg-red-50
        rounded-lg
        hover:bg-red-100
        hover:text-red-700
        active:bg-red-200
        transition-all
        duration-200
        disabled:opacity-50
        disabled:cursor-not-allowed
        disabled:hover:bg-red-50
        disabled:hover:text-red-600
      "
    >
      {loading ? "删除中..." : "删除"}
    </button>
  );
}