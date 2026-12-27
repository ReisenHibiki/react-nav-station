import { MAX_HASH_RATE, meetsDifficulty, proofInput, type MiningJob, type MiningUpdate } from "../lib/mining/protocol";

const send = (update: MiningUpdate) => self.postMessage(update);

self.onmessage = async ({ data }: MessageEvent<MiningJob>) => {
  const { challenge, difficulty } = data;
  let remaining = data.remaining;
  const encoder = new TextEncoder();
  // Pick a fresh range on resume so other tabs/devices rarely repeat the same work.
  let nonce = crypto.getRandomValues(new Uint32Array(1))[0] * 65536;
  const chunkSize = 2048;
  let sampleStart = performance.now();
  let attempts = 0;

  try {
    while (remaining > 0) {
      const start = performance.now();
      for (let i = 0; i < chunkSize; i++) {
        const candidate = String(nonce++);
        const bytes = encoder.encode(proofInput(challenge, candidate));
        const digest = await crypto.subtle.digest("SHA-256", bytes);
        if (meetsDifficulty(new Uint8Array(digest), difficulty)) {
          send({ nonce: candidate });
          if (--remaining === 0) return;
        }
      }

      // Pace fast CPUs and give the device idle time between chunks.
      const idle = chunkSize * 1000 / MAX_HASH_RATE - (performance.now() - start);
      if (idle > 0) await new Promise(resolve => setTimeout(resolve, idle));
      attempts += chunkSize;
      const elapsed = performance.now() - sampleStart;
      if (elapsed >= 500) {
        send({ rate: attempts * 1000 / elapsed });
        sampleStart = performance.now();
        attempts = 0;
      }
    }
  } catch {
    send({ error: "浏览器无法执行 SHA-256，请使用支持 Web Crypto 的安全连接" });
  }
};
