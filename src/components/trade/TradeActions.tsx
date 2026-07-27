"use client";

import { useState } from "react";

import CreateTradeDialog from "@/components/trade/CreateTradeDialog";

export default function TradeActions() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="bg-blue-500 text-white px-4 py-2 rounded"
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