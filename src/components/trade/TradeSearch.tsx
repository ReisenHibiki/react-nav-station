"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";

export default function TradeSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [keyword, setKeyword] = useState(
    searchParams.get("search") ?? ""
  );

  useEffect(() => {
    setKeyword(
      searchParams.get("search") ?? ""
    );
  }, [searchParams]);

  function handleSearch() {
    const params = new URLSearchParams(
      searchParams.toString()
    );

    if (keyword.trim()) {
      params.set(
        "search",
        keyword.trim()
      );
    } else {
      params.delete("search");
    }

    router.push(
      `/market?${params.toString()}`
    );
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      handleSearch();
    }
  }

  function handleClear() {
    setKeyword("");
    const params = new URLSearchParams(
      searchParams.toString()
    );
    params.delete("search");
    router.push(`/market?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2 select-none w-full max-w-md">
      <div className="relative flex-1">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          🔍
        </span>
        
        <input
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="搜索交易..."
          className="
            w-full
            pl-8
            pr-8
            py-2
            border
            border-gray-200
            rounded-lg
            bg-gray-50
            text-sm
            placeholder:text-gray-400
            focus:outline-none
            focus:ring-2
            focus:ring-blue-500
            focus:border-transparent
            focus:bg-white
            transition-all
            duration-200
          "
        />

        {keyword && (
          <button
            onClick={handleClear}
            className="
              absolute
              right-3
              top-1/2
              -translate-y-1/2
              text-gray-400
              hover:text-gray-600
              transition-colors
            "
          >
            ✕
          </button>
        )}
      </div>

      <button
        onClick={handleSearch}
        className="
          px-4
          py-2
          bg-blue-500
          text-white
          text-sm
          font-medium
          rounded-md
          hover:bg-blue-600
          active:bg-blue-700
          transition-all
          duration-200
          whitespace-nowrap
          shadow-sm
          hover:shadow
        "
      >
        搜索
      </button>
    </div>
  );
}