type AnalyticsConfig = {
  token: string;
  projectId: string;
  teamId?: string;
  teamSlug?: string;
};

/** Called only by the server route; account credentials never reach the badge. */
export async function getVercelVisitors(config: AnalyticsConfig, request: typeof fetch = fetch): Promise<number> {
  if (!config.token || !config.projectId) throw new Error("Visitor analytics is not configured");
  const url = new URL("https://api.vercel.com/v1/query/web-analytics/visits/count");
  url.searchParams.set("projectId", config.projectId);
  if (config.teamId) url.searchParams.set("teamId", config.teamId);
  else if (config.teamSlug) url.searchParams.set("slug", config.teamSlug);

  const options: RequestInit & { next: { revalidate: number } } = {
    headers: { Authorization: `Bearer ${config.token}` },
    signal: AbortSignal.timeout(5000),
    next: { revalidate: 300 },
  };
  const response = await request(url, options);
  if (!response.ok) throw new Error("Visitor analytics is unavailable");
  const result: unknown = await response.json();
  const visitors = (result as { data?: { visitors?: unknown } } | null)?.data?.visitors;
  if (typeof visitors !== "number" || !Number.isSafeInteger(visitors) || visitors < 0) {
    throw new Error("Invalid visitor count");
  }
  return visitors;
}
