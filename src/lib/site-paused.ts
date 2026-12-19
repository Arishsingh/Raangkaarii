/**
 * Site-wide pause switch, off by default. While on, the proxy answers every
 * page and API request with a 503 "Deployment paused" page and nothing else
 * is served.
 *
 * Set SITE_PAUSED=true in the host's environment and redeploy to pause the
 * site; remove it (or set it to anything else) to open it again.
 */
export const SITE_PAUSED = process.env.SITE_PAUSED === "true";

const PAUSED_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Deployment paused</title>
<style>
  html,body{height:100%;margin:0}
  body{display:flex;align-items:center;justify-content:center;
    font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
    background:#0a0a0a;color:#ededed;text-align:center;padding:24px;box-sizing:border-box}
  .dot{width:10px;height:10px;border-radius:50%;background:#f5a524;display:inline-block;margin-right:8px}
  h1{font-size:clamp(1.5rem,4vw,2.25rem);font-weight:600;margin:0 0 12px}
  p{margin:0;color:#a1a1a1;font-size:1rem;line-height:1.5}
</style>
</head>
<body>
  <main>
    <h1><span class="dot"></span>Deployment paused</h1>
    <p>This site is temporarily unavailable. Please check back later.</p>
  </main>
</body>
</html>`;

export function pausedResponse(): Response {
  return new Response(PAUSED_HTML, {
    status: 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Retry-After": "3600",
    },
  });
}
