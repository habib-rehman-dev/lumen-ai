export const dynamic = "force-dynamic";

const HEALTH_CHECK_TIMEOUT_MS = 10_000;

export async function GET() {
  const backendUrl = process.env.BACKEND_URL;
  if (!backendUrl) {
    return Response.json({ status: "unavailable" }, { status: 503 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), HEALTH_CHECK_TIMEOUT_MS);

  try {
    const response = await fetch(`${backendUrl}/health`, {
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      return Response.json({ status: "unavailable" }, { status: 503 });
    }

    return Response.json({ status: "ok" });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503 });
  } finally {
    clearTimeout(timeout);
  }
}
