"use client";

import { useEffect, useRef, useState } from "react";
import { BATCH_SIZE, type MiningJob, type MiningStatus, type MiningUpdate } from "@/lib/mining/protocol";

type Phase = "loading" | "idle" | "starting" | "running" | "saving" | "paused";

class RejectedProofBatch extends Error {}

async function request(body?: "start" | { sessionId: string; nonces: string[] }): Promise<MiningStatus> {
  const response = await fetch("/api/wallet/mining", {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: !!body,
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  const data = await response.json();
  if (!response.ok) {
    const message = data.error || "矿场暂时不可用";
    if (response.status === 400 && typeof body === "object") throw new RejectedProofBatch(message);
    throw new Error(message);
  }
  return data;
}

// A batch ends on two proofs or an explicit pause, whichever comes first.
function collect(worker: Worker, job: MiningJob, signal: AbortSignal,
  onRate: (rate: number) => void, onFound: (count: number) => void) {
  return new Promise<string[]>((resolve, reject) => {
    const nonces: string[] = [];
    const finish = () => resolve(nonces);
    signal.addEventListener("abort", finish, { once: true });
    worker.onerror = () => reject(new Error("计算线程启动失败，请刷新后重试"));
    worker.onmessage = ({ data }: MessageEvent<MiningUpdate>) => {
      if ("error" in data) return reject(new Error(data.error));
      if ("rate" in data) return onRate(data.rate);
      nonces.push(data.nonce);
      onFound(nonces.length);
      if (nonces.length === job.remaining) {
        signal.removeEventListener("abort", finish);
        finish();
      }
    };
    worker.postMessage(job);
  });
}

export function useMining() {
  const [status, setStatus] = useState<MiningStatus>();
  const [phase, setPhase] = useState<Phase>("loading");
  const [rate, setRate] = useState(0);
  const [pending, setPending] = useState(0);
  const [error, setError] = useState("");
  const active = useRef<AbortController | null>(null);
  const unsaved = useRef<{ sessionId: string; nonces: string[] } | null>(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let live = true;
    request().then(result => {
      if (live) setStatus(result);
    }).catch(() => {
      if (live) setError("无法读取矿场进度，请刷新重试");
    }).finally(() => {
      if (live) setPhase("idle");
    });
    const pause = () => active.current?.abort();
    // Keep the worker running across tab switches. Stop when leaving the mine.
    window.addEventListener("pagehide", pause);
    return () => {
      live = false;
      pause();
      window.removeEventListener("pagehide", pause);
    };
  }, [refresh]);

  useEffect(() => {
    if (!status) return;
    const reset = window.setTimeout(() => {
      const previous = active.current;
      active.current = null;
      previous?.abort();
      setPending(0);
      setRate(0);
      unsaved.current = null;
      setError("");
      setStatus(undefined);
      setPhase("loading");
      setRefresh(v => v + 1);
    }, status.resetInMs + 100);
    return () => window.clearTimeout(reset);
  }, [status]);

  async function start() {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    setError("");
    setPhase("starting");
    let worker: Worker | undefined;
    try {
      let current = await request("start");
      if (signal.aborted) return;
      setStatus(current);
      if (current.sessionId !== unsaved.current?.sessionId || current.claimed) unsaved.current = null;
      if (current.claimed) return;
      worker = new Worker(new URL("../workers/mining.worker.ts", import.meta.url));
      signal.addEventListener("abort", () => worker?.terminate(), { once: true });
      while (!signal.aborted && !current.claimed && current.challenge && current.sessionId) {
        setPhase("running");
        if (!unsaved.current) {
          const nonces = await collect(worker, {
            challenge: current.challenge,
            difficulty: current.difficulty,
            targetProofs: current.targetProofs,
            remaining: Math.min(BATCH_SIZE, current.targetProofs - current.acceptedProofs),
          }, signal, setRate, setPending);
          if (!nonces.length || active.current !== controller) break;
          unsaved.current = { sessionId: current.sessionId, nonces };
        }
        if (signal.aborted) setPhase("saving");
        current = await request(unsaved.current);
        if (active.current !== controller) return;
        unsaved.current = null;
        setPending(0);
        setStatus(current);
      }
    } catch (err) {
      if (active.current === controller) {
        if (err instanceof RejectedProofBatch) unsaved.current = null;
        setError(err instanceof Error ? err.message : "连接中断，请重试");
      }
    } finally {
      worker?.terminate();
      if (active.current === controller) {
        active.current = null;
        setPending(0);
        setRate(0);
        setPhase("paused");
      }
    }
  }

  function pause() {
    setPhase("saving");
    active.current?.abort();
  }

  return { status, phase, rate, pending, error, start, pause };
}
