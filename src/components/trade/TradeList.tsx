import TradeCard from "./TradeCard";
import { TradePost } from "@/types/trade";

interface Props {
  posts: TradePost[];
  userId: string | null | undefined;
}

export default function TradeList({ posts, userId }: Props) {
  if (posts.length === 0) {
    return (
      <div className="
        flex
        flex-col
        items-center
        justify-center
        py-16
        text-center
        text-gray-400
      ">
        <div className="text-6xl mb-4">
          🎣
        </div>
        <p className="text-lg font-medium">
          暂无交易帖子
        </p>
      </div>
    );
  }

  return (
    <div className="
      grid
      grid-cols-1
      md:grid-cols-2
      lg:grid-cols-4
      gap-4
      auto-rows-fr
    ">
      {posts.map((post) => (
        <TradeCard
          key={post.id}
          post={post}
          userId={userId ?? null}
        />
      ))}
    </div>
  );
}