export const DAILY_MINING = {
  difficulty: 19,
  targetProofs: 10,
  reward: 200,
};

// Client-side pacing per worker, in hashes per second.
export const MAX_HASH_RATE = 87_500;
export const BATCH_SIZE = 2;

export type MiningStatus = typeof DAILY_MINING & {
  sessionId: string | null;
  challenge: string | null;
  acceptedProofs: number;
  claimed: boolean;
  balance: number;
  resetInMs: number;
};

export type MiningJob = {
  challenge: string;
  difficulty: number;
  remaining: number;
  targetProofs: number;
};

export type MiningUpdate = { nonce: string } | { rate: number } | { error: string };

export function proofInput(challenge: string, nonce: string) {
  return `${challenge}:${nonce}`;
}

// Difficulty counts high bits, not hexadecimal characters.
export function meetsDifficulty(bytes: Uint8Array, bits: number) {
  const whole = Math.floor(bits / 8);
  for (let i = 0; i < whole; i++) {
    if (bytes[i] !== 0) return false;
  }
  return bits % 8 === 0 || bytes[whole] < 2 ** (8 - bits % 8);
}
