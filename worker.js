// Cloudflare Worker for the JY Campus site.
// Serves the static website, and handles the GitHub login used by /admin (/api/auth and /api/callback).
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/auth") return auth(url, env);
    if (url.pathname === "/api/callback") return callback(request, url, env);
    return env.ASSETS.fetch(request);
  }
};

function auth(url, env) {
  if (!env.GITHUB_CLIENT_ID) return new Response("GITHUB_CLIENT_ID is not set in Cloudflare.", { status: 500 });
  const state = crypto.randomUUID();
  const gh = new URL("https://github.com/login/oauth/authorize");
  gh.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  gh.searchParams.set("redirect_uri", url.origin + "/api/callback");
  gh.searchParams.set("scope", "repo,user");
  gh.searchParams.set("state", state);
  return new Response(null, {
    status: 302,
    headers: { Location: gh.toString(), "Set-Cookie": "oauth_state=" + state + "; HttpOnly; Secure; Path=/; SameSite=Lax; Max-Age=600" }
  });
}

async function callback(request, url, env) {
  const code = url.searchParams.get("code"), state = url.searchParams.get("state");
  const m = (request.headers.get("Cookie") || "").match(/oauth_state=([^;]+)/);
  if (!code || !state || !m || m[1] !== state) return reply("error", { message: "Login expired or invalid. Close this window and try again." });
  const r = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code })
  });
  const data = await r.json();
  if (!data.access_token) return reply("error", { message: data.error_description || "GitHub login failed." });
  return reply("success", { token: data.access_token, provider: "github" });
}

function reply(status, content) {
  const msg = "authorization:github:" + status + ":" + JSON.stringify(content);
  const html = "<!doctype html><html><body><script>(function(){function r(e){window.opener.postMessage(" + JSON.stringify(msg).replace(/</g, "\\u003c") + ",e.origin);window.removeEventListener('message',r,false)}window.addEventListener('message',r,false);window.opener.postMessage('authorizing:github','*')})();</script></body></html>";
  return new Response(html, { headers: { "Content-Type": "text/html;charset=UTF-8", "Set-Cookie": "oauth_state=; Max-Age=0; Path=/; Secure; HttpOnly" } });
}
