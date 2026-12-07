const siteOrigin = "https://aow3-datavault.github.io";

export default {
  fetch(request) {
    if (new URL(request.url).pathname !== "/video-region") return new Response(null, { status: 404 });
    if (request.method !== "GET") return new Response(null, { status: 405, headers: { Allow: "GET" } });
    if (request.headers.get("Origin") !== siteOrigin) return new Response(null, { status: 403 });
    return Response.json({ useRutube: request.cf?.country === "RU" }, {
      headers: { "Access-Control-Allow-Origin": siteOrigin, "Cache-Control": "no-store", Vary: "Origin" },
    });
  },
};
