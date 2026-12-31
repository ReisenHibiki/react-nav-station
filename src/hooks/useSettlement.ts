// 聚落管理许多页面需要fetch数据，先自定义hook之后学TanstackQuery修改优化
"use client";
import { useEffect, useState } from "react";
import type { Settlement } from "@/lib/settlement/settlement.types";


type SettlementResponse = {
  settlement: Settlement | null;
  role?: "owner" | "member";
};


export function useSettlement(){

  const [data,setData] = useState<SettlementResponse | null>(null);
  const [loading,setLoading] = useState(true);


  async function fetchSettlement(){

    try{

      const res = await fetch("/api/settlement");

      if(!res.ok){
        throw new Error("Failed to fetch settlement");
      }

      await res.json().then((result) => {setData(result);});

    }catch(error){

      console.error(error);

    }finally{

      setLoading(false);

    }

  }

  useEffect(()=>{

    fetchSettlement();

  },[]);

  return {
    data,
    loading,
    refresh:fetchSettlement
  };

}