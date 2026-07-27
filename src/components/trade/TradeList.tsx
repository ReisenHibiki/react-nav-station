import TradeCard from "./TradeCard";
import {
 TradePost
} from "@/types/trade";


interface Props{

 posts:TradePost[];

}



export default function TradeList({
 posts
}:Props){


return (

<div
className="
grid
grid-cols-1
md:grid-cols-2
gap-4
"
>


{
posts.map(post=>(

<TradeCard

key={post.id}

post={post}

/>

))
}


</div>


);


}