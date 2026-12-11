const GHL = "https://services.leadconnectorhq.com";
const DAYS_OUT = 14;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 30;
const requestCounts = new Map();

function json(body, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export default {
  async fetch(request) {
    if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);

    const { GHL_API_KEY, GHL_CALENDAR_ID } = process.env;
    if (!GHL_API_KEY || !GHL_CALENDAR_ID) return json({ error: "booking_not_configured" }, 503);

    const now = Date.now();
    const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
    const recent = (requestCounts.get(ip) || []).filter((time) => now - time < WINDOW_MS);
    if (recent.length >= MAX_REQUESTS_PER_WINDOW) return json({ error: "rate_limited" }, 429);
    recent.push(now);
    requestCounts.set(ip, recent);

    const tz = process.env.GHL_TIMEZONE || "America/New_York";
    const end = now + DAYS_OUT * 24 * 60 * 60 * 1000;
    try {
      const res = await fetch(
        `${GHL}/calendars/${GHL_CALENDAR_ID}/free-slots?startDate=${now}&endDate=${end}&timezone=${encodeURIComponent(tz)}`,
        { headers: { Authorization: `Bearer ${GHL_API_KEY}`, Version: "2021-07-28" } },
      );
      if (!res.ok) return json({ error: "slots_unavailable" }, 502);
      const data = await res.json();
      const days = [];
      for (const [date, val] of Object.entries(data)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Array.isArray(val?.slots)) continue;
        const slots = [];
        for (const slot of val.slots) {
          const startTime = typeof slot === "object" ? slot.startTime : slot;
          const t = new Date(startTime);
          if (Number.isNaN(t.getTime()) || t.getTime() < now) continue;
          slots.push({
            startTime: t.toISOString(),
            label: t.toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }),
          });
        }
        if (slots.length) days.push({ date, slots });
      }
      days.sort((a, b) => a.date.localeCompare(b.date));
      return json({ tz, days });
    } catch {
      return json({ error: "slots_unavailable" }, 502);
    }
  },
};
