export const dynamic = "force-dynamic";
export const maxDuration = 60;

const HEALTH_CHECK_TIMEOUT_MS = 25_000;

export async function GET() {
  const backendUrl = process.env.BACKEND_URL?.trim().replace(/\/+$/, "");
  if (!backendUrl) {
    return Response.json(
      {
        status: "unavailable",
        reason: "missing_config",
        message: "BACKEND_URL is not configured.",
      },
      { status: 503 },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), HEALTH_CHECK_TIMEOUT_MS);

  try {
    const response = await fetch(`${backendUrl}/health`, {
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      return Response.json(
        {
          status: "unavailable",
          reason: "upstream_status",
          upstreamStatus: response.status,
        },
        { status: 503 },
      );
    }

    return Response.json({ status: "ok" });
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === "AbortError";
    return Response.json(
      {
        status: "unavailable",
        reason: isTimeout ? "timeout" : "unreachable",
      },
      { status: 503 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
