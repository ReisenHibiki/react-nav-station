// 1.00 Y 对应数据库中的 100 个最小单位
export const COIN_SCALE = 100;

// 每笔至少转账 0.10 Y
export const MIN_TRANSFER = 10;

// 手续费率为 1/200（0.5%），转账金额除以这个数后向上取整
export const TRANSFER_FEE_DIVISOR = 200;

// 手续费最低收取 0.01 Y
export const MIN_TRANSFER_FEE = 1;

// 钱包余额使用 PostgreSQL integer 存储
export const MAX_BALANCE = 2_147_483_647;

// 收取交易广告费的系统钱包，不参与用户间转账
export const TREASURY_ID = 99999;

// 每页展示的交易流水条数
export const HISTORY_PAGE_SIZE = 10;
