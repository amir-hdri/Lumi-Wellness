/**
 * Liveness probe for the container orchestrator (`apps/web/Dockerfile`).
 *
 * Deliberately answers without the API or the database: this checks that the
 * Next.js process can serve a request, while data readiness is the API's own
 * `/ready`. A database outage must not restart a frontend that is serving fine.
 */
export const dynamic = "force-static";

export function GET() {
  return new Response(JSON.stringify({ status: "ok" }), {
    status: 200,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });
}
