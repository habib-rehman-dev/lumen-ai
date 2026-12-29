"use client";

import { AlertTriangle, LoaderCircle, RefreshCw, Server } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@workspace/ui/components/button";

const POLL_INTERVAL_MS = 3_000;
const POLL_TIMEOUT_MS = 180_000;
const REQUEST_TIMEOUT_MS = 28_000;

type WakeStatus = "waking" | "ready" | "failed";

type HealthErrorPayload = {
  reason?: "missing_config" | "upstream_status" | "timeout" | "unreachable";
  upstreamStatus?: number;
  message?: string;
};

function getWakingMessage(elapsedSeconds: number): string {
  if (elapsedSeconds < 10) return "Sending wake-up signal to the backend server…";
  if (elapsedSeconds < 40) return "Starting the server from sleep (typically 30–60s)…";
  if (elapsedSeconds < 90) return "Still booting on low-resource demo hosting — almost ready…";
  return "Taking longer than usual, still checking in the background…";
}

function getReasonLabel(lastError: HealthErrorPayload | null): string | null {
  if (!lastError?.reason) return null;
  if (lastError.reason === "missing_config") return "Missing BACKEND_URL configuration";
  if (lastError.reason === "timeout") return "Still waiting for server response";
  if (lastError.reason === "upstream_status" && lastError.upstreamStatus) {
    return `Server starting (HTTP ${lastError.upstreamStatus})`;
  }
  if (lastError.reason === "unreachable") return "Server not reachable yet";
  return null;
}

export function BackendWakeup({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<WakeStatus>("waking");
  const [retry, setRetry] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [attempt, setAttempt] = useState(1);
  const [lastError, setLastError] = useState<HealthErrorPayload | null>(null);

  useEffect(() => {
    if (status !== "waking") return;
    const startedAt = Date.now();
    const timer = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [status, retry]);

  useEffect(() => {
    let cancelled = false;
    let pollTimer: ReturnType<typeof setTimeout> | undefined;
    let requestController: AbortController | undefined;
    const deadline = Date.now() + POLL_TIMEOUT_MS;

    const checkHealth = async () => {
      let currentAttempt = 0;

      while (!cancelled && Date.now() < deadline) {
        currentAttempt += 1;
        if (!cancelled) setAttempt(currentAttempt);

        requestController = new AbortController();
        const requestTimeout = setTimeout(
          () => requestController?.abort(),
          REQUEST_TIMEOUT_MS,
        );

        try {
          const response = await fetch("/api/health", {
            cache: "no-store",
            signal: requestController.signal,
          });
          if (response.ok) {
            if (!cancelled) setStatus("ready");
            return;
          }

          const payload = (await response.json().catch(() => null)) as HealthErrorPayload | null;
          if (!cancelled) setLastError(payload);

          if (payload?.reason === "missing_config") {
            if (!cancelled) setStatus("failed");
            return;
          }
        } catch {
          if (!cancelled) setLastError({ reason: "timeout" });
        } finally {
          clearTimeout(requestTimeout);
        }

        const remaining = deadline - Date.now();
        if (cancelled || remaining <= 0) break;

        await new Promise<void>((resolve) => {
          pollTimer = setTimeout(resolve, Math.min(POLL_INTERVAL_MS, remaining));
        });
      }

      if (!cancelled) setStatus("failed");
    };

    void checkHealth();

    return () => {
      cancelled = true;
      if (pollTimer) clearTimeout(pollTimer);
      requestController?.abort();
    };
  }, [retry]);

  if (status === "ready") return children;

  const isFailed = status === "failed";
  const reasonLabel = getReasonLabel(lastError);
  const progressPercent = Math.min(95, Math.round((elapsedSeconds / 60) * 100));

  const handleRetry = () => {
    setElapsedSeconds(0);
    setAttempt(1);
    setLastError(null);
    setStatus("waking");
    setRetry((current) => current + 1);
  };

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-6 text-foreground">
      <section
        aria-live="polite"
        className="flex w-full max-w-md flex-col items-center gap-5 rounded-xl border border-border/60 bg-card/50 p-7 text-center shadow-sm"
        role={isFailed ? "alert" : "status"}
      >
        <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
          <Server aria-hidden="true" className="size-3.5" />
          Demo environment · Free-tier hosting
        </div>

        {isFailed ? (
          <AlertTriangle aria-hidden="true" className="size-8 text-destructive" />
        ) : (
          <LoaderCircle aria-hidden="true" className="size-8 animate-spin text-primary" />
        )}

        <div className="space-y-2">
          <h1 className="font-serif text-xl">
            {isFailed ? "Couldn't wake the backend yet" : "Waking up the backend server"}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {isFailed
              ? lastError?.reason === "missing_config"
                ? "The backend URL isn't configured for this deployment."
                : "The demo backend is taking longer than expected to wake up from sleep. It runs on low-resource free hosting, so please try again."
              : "This is a live demo running on free, low-resource hosting (Render), so the backend sleeps after 15 minutes of inactivity. We're actively waking it up right now—your chats and documents will load automatically once it's online."}
          </p>
        </div>

        {!isFailed && (
          <div className="w-full space-y-2.5">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-1000 ease-out"
                style={{ width: `${Math.max(8, progressPercent)}%` }}
              />
            </div>
            <p className="text-xs font-medium text-foreground/80">
              {getWakingMessage(elapsedSeconds)}
            </p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {elapsedSeconds}s elapsed · Attempt {attempt}
              {reasonLabel ? ` · ${reasonLabel}` : ""}
            </p>
          </div>
        )}

        {(isFailed || elapsedSeconds >= 15) && (
          <Button
            variant={isFailed ? "default" : "outline"}
            size={isFailed ? "default" : "sm"}
            onClick={handleRetry}
          >
            <RefreshCw aria-hidden="true" className="mr-1.5 size-3.5" />
            {isFailed ? "Try again" : "Retry now"}
          </Button>
        )}
      </section>
    </main>
  );
}
