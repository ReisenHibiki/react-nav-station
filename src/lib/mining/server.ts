import { createHash } from "node:crypto";
import { BATCH_SIZE, meetsDifficulty, proofInput } from "./protocol";

const CHINA_OFFSET = 8 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export function miningDay(now: Date) {
  const localTime = now.getTime() + CHINA_OFFSET;
  return {
    date: new Date(localTime).toISOString().slice(0, 10),
    resetInMs: DAY - localTime % DAY,
  };
}

export type Submission = { sessionId: string; nonces: string[] };

export function isSubmission(value: unknown): value is Submission {
  if (!value || typeof value !== "object") return false;
  const { sessionId, nonces } = value as Partial<Submission>;
  return typeof sessionId === "string" && sessionId.length === 36
    && Array.isArray(nonces) && nonces.length > 0 && nonces.length <= BATCH_SIZE
    && nonces.every(n => typeof n === "string" && /^(0|[1-9]\d{0,15})$/.test(n)
      && Number.isSafeInteger(Number(n)))
    && new Set(nonces).size === nonces.length;
}

export function validProof(challenge: string, nonce: string, difficulty: number) {
  const digest = createHash("sha256").update(proofInput(challenge, nonce)).digest();
  return meetsDifficulty(digest, difficulty);
}
