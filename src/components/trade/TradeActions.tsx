"use client";

import { useState } from "react";

import CreateTradeDialog from "@/components/trade/CreateTradeDialog";

export default function TradeActions() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="
          px-3
          lg:px-10
          py-2
          bg-green-500
          text-white
          text-sm
          font-medium
          rounded-lg
          hover:bg-green-600
          active:bg-green-700
          transition-all
          duration-200
          select-none
        "
      >
        发布交易
      </button>

      <CreateTradeDialog
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}