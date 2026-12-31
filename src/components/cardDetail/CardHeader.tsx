'use client'
import { Card } from "@/types/card";
import Image from "next/image";
import { useState } from "react";
import Avatar from '@/components/Avatar'

type Props = {
  card: Card;
  children?: React.ReactNode
};

const DEFAULT_ICON =
  "https://xvbzfiqmzmhyzpmmpybh.supabase.co/storage/v1/object/public/iconBucket/missingIcon.webp";

export default function CardHeader({ card, children }: Props) {
  const [imgSrc, setImgSrc] = useState(card.icon || DEFAULT_ICON);

  return (
    <div>
      <div className="bg-white rounded-2xl shadow-md p-8">
        <div className="flex items-center gap-5">
          
          {/* 替换为avatar组件提高组件复用率 */}
          {card.type === "settlement" ? (
          <Avatar
            avatar={imgSrc}
            username={card.name}
            className="w-16 h-16 rounded-full"
          />) : (
            <Image
              src={imgSrc}
              alt="card icon"
              width={64}
              height={64}
              unoptimized
              loading="eager"
              onError={() => setImgSrc(DEFAULT_ICON)}
            />
          )}

          <div className="flex-1">
            <h1 className="text-3xl font-bold">{card.name}</h1>

            <p className="text-gray-500 mt-1">{card.link}</p>
          </div>
        </div>

        <p className="text-gray-500 leading-8 mt-4">
          {card.description}
        </p>
        
        <div className="space-y-3">
            {children}
        </div>
        
      </div>
    </div>
  );
}