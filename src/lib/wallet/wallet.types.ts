// 当前用户的钱包信息，WalletPanel 用它展示余额，TransferPanel 用它检查余额是否足够
export type Wallet = {
  id: number;
  userId: string;
  // 钱包接口的金额都使用最小单位，100 代表 1.00 Y
  balance: number;
  totalEarned: number;
  lastCheckIn: string | null;
  updatedAt: string;
};

// GET /api/wallet 的成功响应，useWallet() 缓存这份数据，useTransfer() 在转账成功后更新缓存中的余额
export type WalletResponse = {
  wallet: Wallet | null; // 未查到钱包时，接口返回 { wallet: null }
};


// GET /api/wallet/transfer 返回的收款人资料，TransferPanel 通过 useRecipient() 获取并展示
export type TransferRecipient = {
  username: string;
  avatar: string | null;
};

// POST /api/wallet/transfer 的请求体，由 useTransfer() 提交，服务端 transferCoins() 用它执行转账
export type TransferRequest = {
  senderId: string;
  recipientId: string;
  transferId: string; // 原单重试时复用这个编号，避免重复扣款
  amount: number;
};

// POST /api/wallet/transfer 成功后返回的回执，TransferPanel 展示到账金额，useTransfer() 更新余额
export type TransferReceipt = {
  transferId: string;
  amount: number; // 收款人实际到账金额
  fee: number;
  balance: number; // 付款人当前余额
};


// 一条交易流水，TransactionHistory 用它展示交易对象、收支方向和金额
export type WalletTransaction = {
  id: number;
  type: string;
  description: string | null;
  transferId: string | null;
  amount: number;
  incoming: boolean; // 当前钱包是收款方时为 true
  username: string | null;
  createdAt: string;
};

// GET /api/wallet/transactions 返回的一页流水，useWalletTransactions() 用它加载交易记录
export type HistoryPage = {
  entries: WalletTransaction[];
  next: number | null; // 下一页的 before 参数，null 表示已到最后一页
};
