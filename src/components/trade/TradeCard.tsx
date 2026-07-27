import Image from "next/image";

import {
  TradePost
} from "@/types/trade";


interface Props{

  post:TradePost;

}


export default function TradeCard({
  post
}:Props){


  return (

    <div
      className="
      w-full
      rounded-xl
      bg-white
      shadow
      p-4
      "
    >


      {/* 用户信息 */}
      <div
        className="
        flex
        items-center
        gap-3
        "
      >

        <img
          src={
            post.user.avatar
            ??
            "/default-avatar.png"
          }
          className="
          w-10
          h-10
          rounded-full
          "
        />


        <span>
          {
            post.user.username
            ??
            "未知玩家"
          }
        </span>

      </div>



      {/* 标题 */}
      <h3
        className="
        mt-3
        font-bold
        "
      >
        {post.title}
      </h3>



      {/* 描述 */}
      {
        post.description
        &&
        <p
          className="
          mt-2
          text-gray-500
          "
        >
          {post.description}
        </p>
      }



      {/* 价格 */}
      {
        post.price !== null
        ?
        <div
          className="
          mt-3
          "
        >
          💰 {post.price}
        </div> :         
        <div
          className="
          mt-3
          "
        >
          面议
        </div>
      }



      {/* 类型 */}

      <div
        className="
        mt-3
        text-sm
        "
      >

        {
          post.type
        }

      </div>


    </div>

  );

}