import assert from "node:assert/strict";
import { test } from "node:test";
import { meetsDifficulty, proofInput } from "../src/lib/mining/protocol";
import { isSubmission, miningDay, validProof } from "../src/lib/mining/server";

test("Shanghai midnight starts a new daily reward period", () => {
  assert.deepEqual(miningDay(new Date("2026-12-31T15:59:59.999Z")), {
    date: "2026-12-31", resetInMs: 1,
  });
  assert.deepEqual(miningDay(new Date("2026-12-31T16:00:00Z")), {
    date: "2027-01-01", resetInMs: 86400000,
  });
});

test("difficulty checks leading bits including a partial byte", () => {
  const digest = Uint8Array.of(0, 0, 0x1f);
  assert.equal(meetsDifficulty(digest, 16), true);
  assert.equal(meetsDifficulty(digest, 19), true);
  assert.equal(meetsDifficulty(digest, 20), false);
  assert.equal(meetsDifficulty(Uint8Array.of(0x80, 0, 0), 19), false);
});

test("only one or two different canonical decimal nonces per batch", () => {
  const sessionId = crypto.randomUUID();
  assert.ok(isSubmission({ sessionId, nonces: ["0", "100"] }));
  for (const nonces of [[], [1], ["00"], ["-1"], ["1.5"], ["9007199254740992"],
    ["1", "1"], ["1", "2", "3"]]) {
    assert.equal(isSubmission({ sessionId, nonces }), false);
  }
});

test("browser Web Crypto and server verification agree", async () => {
  const challenge = "a".repeat(64);
  for (const nonce of ["0", "1", "98765432101234"]) {
    const input = new TextEncoder().encode(proofInput(challenge, nonce));
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", input));
    for (const difficulty of [1, 2, 3, 19]) {
      assert.equal(validProof(challenge, nonce, difficulty), meetsDifficulty(digest, difficulty));
    }
  }
});
