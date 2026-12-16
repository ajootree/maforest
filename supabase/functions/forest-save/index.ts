import { createHandler } from "./handler.js";
const env = (k: string) => Deno.env.get(k) || "";
const origins = (env("FOREST_ORIGINS") || "https://sciforest2.ajtr.kr,https://maforest.ajtr.kr")
  .split(",")
  .map((x) => x.trim())
  .filter(Boolean);
const handle = createHandler({
  url: env("SUPABASE_URL"),
  anonKey: env("SUPABASE_ANON_KEY"),
  serviceKey: env("SUPABASE_SERVICE_ROLE_KEY"),
  registration: env("FOREST_REGISTER") === "on",
  origins,
});
Deno.serve((req) =>
  env("FOREST_PAUSED") === "on"
    ? new Response("Paused", { status: 503 })
    : handle(req),
);
