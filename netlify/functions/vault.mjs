import { connectLambda, getStore } from "@netlify/blobs";

// Menyimpan vault TERENKRIPSI per user (kunci = ID user Netlify Identity).
export const handler = async (event, context) => {
  connectLambda(event);
  const user = context.clientContext && context.clientContext.user;
  if (!user) return { statusCode: 401, body: '{"error":"login required"}' };
  const store = getStore("vaults");
  const json = { "content-type": "application/json" };
  if (event.httpMethod === "GET") {
    const d = await store.get(user.sub);
    return d ? { statusCode: 200, headers: json, body: d } : { statusCode: 404, headers: json, body: "{}" };
  }
  if (event.httpMethod === "PUT") {
    if (!event.body || event.body.length > 4e6) return { statusCode: 413, body: '{"error":"too large"}' };
    try { JSON.parse(event.body); } catch { return { statusCode: 400, body: '{"error":"bad json"}' }; }
    await store.set(user.sub, event.body);
    return { statusCode: 200, headers: json, body: '{"ok":true}' };
  }
  return { statusCode: 405, body: "" };
};
