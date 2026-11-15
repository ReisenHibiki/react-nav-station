'use client'
import React from "react";
import Image from "next/image";
import { useState } from "react";

type Props = {
  avatar: string | null;
  username: string;
  className?: string;
};

const DEFAULT_ICON =
  "https://xvbzfiqmzmhyzpmmpybh.supabase.co/storage/v1/object/public/iconBucket/missingIcon.webp";

const Avatar = ({
  avatar,
  username,
  className = "",
}: Props) => {
  if (avatar) {

    // 临时修复卡片头像，获取id调用自己的获取头像缓存api
    const imgSrcId = new URL(avatar || DEFAULT_ICON).pathname.split("/").filter(Boolean).pop();
    // console.log(imgSrcId);
    const imgSrcLink = imgSrcId ? `/api/avatar/${imgSrcId}` : DEFAULT_ICON;

    const [imgSrc, setImgSrc] = useState(imgSrcLink || DEFAULT_ICON);


    return (
      <Image
        src={imgSrc}
        alt="avatar"
        className={`w-9 h-9 object-cover cursor-default ${className}`}
        width={9}
        height={9}
        unoptimized
        onError={() => {
          if(imgSrc !== DEFAULT_ICON){
            setImgSrc(DEFAULT_ICON);
          }
        }}
      />
    );
  }

  return (
    <div
      className={`w-9 h-9 rounded-full bg-sky-500 text-white cursor-default flex items-center justify-center font-semibold ${className}`}
    >
      {username[0].toUpperCase()}
    </div>
  );
};

export default Avatar;