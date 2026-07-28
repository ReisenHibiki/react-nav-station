"use client";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

const tabs = [
  {
    label: "最新",
    value: null,
  },
  {
    label: "出售",
    value: "SELL",
  },
  {
    label: "求购",
    value: "BUY",
  },
  {
    label: "提供服务",
    value: "OFFER_SERVICE",
  },
  {
    label: "需求服务",
    value: "REQUEST_SERVICE",
  },
];

export default function TradeTabs() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = searchParams.get("type");

  function changeType(value: string | null) {
    const params = new URLSearchParams(
      searchParams.toString()
    );

    if (value) {
      params.set("type", value);
    } else {
      params.delete("type");
    }

    router.push(`/market?${params.toString()}`);
  }

  return (
    <div className="flex flex-1 bg-gray-100 rounded-xl justify-between">
      {tabs.map((tab) => (
        <button
          key={tab.label}
          onClick={() => changeType(tab.value)}
          className={`
            px-2
            py-2
            text-sm
            font-medium
            rounded-lg
            whitespace-nowrap
            transition-all
            duration-200
            lg:px-12
            ${current === tab.value
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-500 hover:text-gray-700 hover:bg-white/50"
            }
          `}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}