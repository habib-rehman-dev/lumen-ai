"use client";

import { AlertTriangle, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@workspace/ui/components/button";

const POLL_INTERVAL_MS = 3_000;
const POLL_TIMEOUT_MS = 120_000;
const REQUEST_TIMEOUT_MS = 12_000;

type WakeStatus = "waking" | "ready" | "failed";

export function BackendWakeup({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<WakeStatus>("waking");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let pollTimer: ReturnType<typeof setTimeout> | undefined;
    let requestController: AbortController | undefined;
    const deadline = Date.now() + POLL_TIMEOUT_MS;

    const checkHealth = async () => {
      while (!cancelled && Date.now() < deadline) {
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
        } catch {
          // A sleeping backend or transient network failure will be checked again.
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

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-6 text-foreground">
      <section
        aria-live="polite"
        className="flex max-w-md flex-col items-center gap-4 text-center"
        role={status === "failed" ? "alert" : "status"}
      >
        {status === "waking" ? (
          <LoaderCircle aria-hidden="true" className="size-8 animate-spin text-primary" />
        ) : (
          <AlertTriangle aria-hidden="true" className="size-8 text-destructive" />
        )}
        <div className="space-y-2">
          <h1 className="font-serif text-xl">
            {status === "waking" ? "Waking up the app" : "The app is taking longer than expected"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {status === "waking"
              ? "The backend may be starting from sleep. This can take a little while; your chat and documents will be available as soon as it is ready."
              : "We couldn't reach the backend yet. Check your connection and try again."}
          </p>
        </div>
        {status === "failed" && (
          <Button
            onClick={() => {
              setStatus("waking");
              setRetry((current) => current + 1);
            }}
          >
            Try again
          </Button>
        )}
      </section>
    </main>
  );
}
