import assert from "node:assert/strict";
import { test } from "node:test";
import { DAILY_MINING } from "../src/lib/mining/protocol";
import { MAX_BALANCE, MIN_TRANSFER } from "../src/lib/wallet/wallet.constants";
import { formatCoins, isTransferRequest, calculateMaxTransfer, parseAmount, calculateTransferFee } from "../src/lib/wallet/wallet.utils";

// 钱包重构不应影响现有挖矿规则
test("new mining sessions use difficulty 18 and keep the reward and proof count", () => {
  assert.deepEqual(DAILY_MINING, { difficulty: 18, targetProofs: 10, reward: 200 });
});

// 校验显示金额和输入金额之间的转换，包含最小单位和余额上限
test("wallet amounts round trip through the display format", () => {
  assert.equal(formatCoins(1), "0.01");
  assert.equal(formatCoins(120), "1.20");
  for (const amount of [0, 1, 10, 101, 120, MAX_BALANCE]) {
    assert.equal(parseAmount(formatCoins(amount)), amount);
  }
});

// 金额测试使用最小单位。重点检查小数精度和数据库 integer 的上限。
test("decimal input is converted exactly or rejected without rounding", () => {
  assert.equal(parseAmount("0.10"), 10);
  assert.equal(parseAmount("1.1"), 110);
  assert.equal(parseAmount("10"), 1000);
  assert.equal(parseAmount("21474836.47"), MAX_BALANCE);
  for (const input of ["", " ", "1.001", "1.", "-1", "1e2", "21474836.48", "NaN"]) {
    assert.equal(parseAmount(input), null);
  }
});

// 2.00 Y 收取 0.01 Y，增加到 2.01 Y 时手续费向上取整为 0.02 Y。
test("fees are 0.5 percent rounded up to at least one hundredth", () => {
  for (const [amount, fee] of [[10, 1], [200, 1], [201, 2], [1000, 5], [1001, 6], [100000, 500]]) {
    assert.equal(calculateTransferFee(amount), fee);
  }
});

// 验证「全部」按钮算出的金额刚好可支付，再多转 0.01 Y 就会余额不足。
test("the maximum reserves the fee and cannot be increased by a cent", () => {
  for (const balance of [11, 200, 201, 202, 203, 1005, MAX_BALANCE]) {
    const amount = calculateMaxTransfer(balance);
    assert.ok(amount + calculateTransferFee(amount) <= balance);
    assert.ok(amount + 1 + calculateTransferFee(amount + 1) > balance);
  }
});

// 转账请求中的编号和金额都需要校验
test("API accepts only UUIDs and integer amounts within transfer limits", () => {
  // 用合法请求作为基准，逐项替换为错误输入
  const valid = {
    senderId: crypto.randomUUID(), recipientId: crypto.randomUUID(),
    transferId: crypto.randomUUID(), amount: MIN_TRANSFER,
  };
  assert.ok(isTransferRequest(valid));
  for (const amount of [0, -1, 9, 10.1, "10", Infinity, MAX_BALANCE + 1]) {
    assert.equal(isTransferRequest({ ...valid, amount }), false);
  }
  for (const field of ["senderId", "recipientId", "transferId"]) {
    assert.equal(isTransferRequest({ ...valid, [field]: "invalid" }), false);
  }
});
