export type TradeType =
  | "BUY"
  | "SELL"
  | "OFFER_SERVICE"
  | "REQUEST_SERVICE";


export interface TradePost {

  id:number;

  title:string;

  description:string | null;

  type:TradeType;

  price:number | null;

  expireAt:Date;

  createdAt:Date;

  user:{
    id:string;

    username:string | null;

    avatar:string | null;
  };

}