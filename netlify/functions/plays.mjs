// 오락실 플레이 수 카운터 (Netlify Functions + Netlify Blobs)
import { getStore } from "@netlify/blobs";
const GAMES = ["house", "yacha", "jazz", "subway", "hanzuk", "cafe", "elev"];
export default async (req) => {
  const store = getStore({ name: "plays", consistency: "strong" });
  const url = new URL(req.url);
  if (req.method === "POST") {
    const g = url.searchParams.get("g");
    if (!GAMES.includes(g)) return new Response("unknown game", { status: 400 });
    const cur = parseInt((await store.get(g)) || "0", 10) || 0;
    await store.set(g, String(cur + 1));
    return Response.json({ g, n: cur + 1 });
  }
  const out = {};
  await Promise.all(GAMES.map(async (g) => { out[g] = parseInt((await store.get(g)) || "0", 10) || 0; }));
  return Response.json(out, { headers: { "Cache-Control": "public, max-age=20" } });
};
export const config = { path: "/api/plays" };
