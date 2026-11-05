import { getVercelVisitors } from "@/lib/vercel-visitors.server";

export async function GET() {
  try {
    const visitors = await getVercelVisitors({
      token: process.env.VERCEL_ANALYTICS_TOKEN || "",
      projectId: process.env.VERCEL_ANALYTICS_PROJECT_ID || process.env.VERCEL_PROJECT_ID || "kame-house",
      teamId: process.env.VERCEL_ANALYTICS_TEAM_ID,
      teamSlug: process.env.VERCEL_ANALYTICS_TEAM_SLUG || "ani-mazings-projects",
    });
    return Response.json({ visitors }, {
      headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch {
    // Never expose upstream error bodies, tokens, or project configuration.
    return Response.json({ visitors: null }, {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }
}
