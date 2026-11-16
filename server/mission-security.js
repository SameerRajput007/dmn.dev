import { Redis } from "@upstash/redis";
import { createHash } from "node:crypto";

const policies = {
  chat: { minute: 5, day: 300 },
  speech: { minute: 10, day: 600 }
};

const script = `
  local visitor = tonumber(
    redis.call("GET", KEYS[1]) or "0"
  )
  local global = tonumber(
    redis.call("GET", KEYS[2]) or "0"
  )

  if visitor >= tonumber(ARGV[1]) then
    return 1
  end

  if global >= tonumber(ARGV[2]) then
    return 2
  end

  local a = redis.call("INCR", KEYS[1])
  if a == 1 then
    redis.call("EXPIRE", KEYS[1], ARGV[3])
  end

  local b = redis.call("INCR", KEYS[2])
  if b == 1 then
    redis.call("EXPIRE", KEYS[2], ARGV[4])
  end

  return 0
`;

export async function protectMission(req, res, type) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  const host = req.headers.host || "";

  const local =
    /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) &&
    process.env.VERCEL_ENV !== "production" &&
    process.env.VERCEL_ENV !== "preview";

  const origin = req.headers.origin;

  if (origin &&
      origin !== (local ? "http://" : "https://") + host) {
    res.status(403).json({
      error: "Origin not allowed"
    });
    return false;
  }

  const contentType = req.headers["content-type"] || "";

  if (!contentType.toLowerCase().startsWith(
    "application/json"
  )) {
    res.status(415).json({
      error: "JSON required"
    });
    return false;
  }

  const url =
    process.env.UPSTASH_REDIS_KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL;

  const token =
    process.env.UPSTASH_REDIS_KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN;

  // Local development can continue without Redis.
  // Hosted deployments must fail closed.
  if (!url || !token) {
    if (local) return true;

    res.status(503).json({
      error: "Mission security unavailable"
    });
    return false;
  }

  try {
    const redis = new Redis({ url, token });
    const policy = policies[type];

    const ip = String(
      req.headers["x-vercel-forwarded-for"] ||
      "unknown"
    ).split(",")[0].trim();

    const visitor = createHash("sha256")
      .update(ip)
      .digest("hex");

    const now = Math.floor(Date.now() / 1000);
    const minute = Math.floor(now / 60);
    const day = Math.floor(now / 86400);

    const minuteTTL = 60 - now % 60;
    const dayTTL = 86400 - now % 86400;

    const scope =
      process.env.VERCEL_ENV === "production"
        ? "production"
        : "testing";

    const prefix = `dmn:mission:${scope}:${type}`;

    const result = Number(await redis.eval(
      script,
      [
        `${prefix}:visitor:${visitor}:${minute}`,
        `${prefix}:global:${day}`
      ],
      [
        policy.minute,
        policy.day,
        minuteTTL + 2,
        dayTTL + 2
      ]
    ));

    if (result === 0) return true;

    res.setHeader(
      "Retry-After",
      String(result === 1 ? minuteTTL : dayTTL)
    );

    res.status(429).json({
      error: result === 1
        ? "Request limit reached. Please wait a minute."
        : "Daily mission capacity reached."
    });

    return false;

  } catch (error) {
    console.error(
      "Mission security unavailable:",
      error.name
    );

    res.status(503).json({
      error: "Mission security temporarily unavailable"
    });

    return false;
  }
}
