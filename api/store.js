export default async function handler(request, response) {
  response.setHeader("Content-Type", "application/json");
  response.setHeader("Cache-Control", "no-store");

  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return response.status(503).json({
      error:
        "Shared storage is not configured. Add KV_REST_API_URL and KV_REST_API_TOKEN in Vercel environment variables.",
    });
  }

  const redis = async (command, ...args) => {
    const encoded = args
      .map((value) => encodeURIComponent(String(value)))
      .join("/");
    const endpoint = encoded
      ? `${url}/${command}/${encoded}`
      : `${url}/${command}`;
    const result = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!result.ok) throw new Error(`Storage request failed: ${result.status}`);
    const body = await result.json();
    if (body.error) throw new Error(body.error);
    return body.result;
  };

  const key = "phonehub:shared:v1";

  try {
    if (request.method === "GET") {
      const raw = await redis("get", key);
      let state = { users: [], orders: [], activities: [] };
      if (raw) state = JSON.parse(raw);
      return response.status(200).json(state);
    }

    if (request.method === "POST") {
      const { action, payload } = request.body || {};
      const raw = await redis("get", key);
      const state = raw
        ? JSON.parse(raw)
        : { users: [], orders: [], activities: [] };

      if (action === "replace") {
        await redis("set", key, JSON.stringify(payload));
        return response.status(200).json(payload);
      }

      if (action === "order") {
        state.orders = [...(state.orders || []), payload].slice(-500);
      } else if (action === "user") {
        const users = state.users || [];
        const index = users.findIndex((user) => user.email === payload.email);
        if (index >= 0) users[index] = { ...users[index], ...payload };
        else users.push(payload);
        state.users = users;
      } else if (action === "activity") {
        state.activities = [...(state.activities || []), payload].slice(-200);
      } else {
        return response.status(400).json({ error: "Unknown storage action" });
      }

      await redis("set", key, JSON.stringify(state));
      return response.status(200).json(state);
    }

    return response.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    return response.status(500).json({ error: error.message });
  }
}
