const GHL = "https://services.leadconnectorhq.com";
const DAYS_OUT = 14;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 30;
const requestCounts = new Map();

function json(body, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

// One slot per half hour, 9:00 AM to 4:30 PM start times (calls run 30 min, ending by 5:00 PM), no 12:00-1:00 PM.
function allowedTime(date, tz) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === "hour").value);
  const minute = Number(parts.find((p) => p.type === "minute").value);
  if (minute !== 0 && minute !== 30) return false;
  if (hour < 9 || hour >= 17) return false;
  if (hour === 12) return false;
  return true;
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
          if (Number.isNaN(t.getTime()) || t.getTime() < now || !allowedTime(t, tz)) continue;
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
