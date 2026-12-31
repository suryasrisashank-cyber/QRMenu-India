/**
 * QRMenu India — Safe Live Production Smoke Test
 * Usage: npm run smoke-test -- https://your-app.workers.dev
 * Read-only: does NOT mutate any database records.
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/+$/, "");

let failures = 0;
function pass(msg) {
  console.log(`PASS  ${msg}`);
}
function fail(msg) {
  failures++;
  console.error(`FAIL  ${msg}`);
}

async function run() {
  console.log(`\nRunning QRMenu India smoke test against: ${baseUrl}\n`);

  // 1. /api/health
  try {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.text();
    if (res.status === 200) {
      pass(`GET /api/health -> HTTP 200`);
    } else {
      fail(`GET /api/health -> expected 200, got ${res.status}`);
    }
    if (/SERVICE_ROLE|BEGIN PRIVATE KEY|stack/i.test(body)) {
      fail(`GET /api/health leaked sensitive info or stack trace`);
    } else {
      pass(`GET /api/health contains no secret or stack-trace leaks`);
    }

    // Security headers check
    for (const h of [
      "x-content-type-options",
      "x-frame-options",
      "referrer-policy",
      "content-security-policy",
    ]) {
      if (res.headers.get(h)) {
        pass(`Header present: ${h}`);
      } else {
        fail(`Missing security header: ${h}`);
      }
    }
  } catch (err) {
    fail(`GET /api/health failed: ${err.message}`);
  }

  // 2. Public routes return 200 + <title>
  const publicRoutes = [
    "/",
    "/features",
    "/pricing",
    "/how-it-works",
    "/demo",
    "/menu/demo",
    "/privacy",
    "/terms",
    "/contact",
  ];
  for (const route of publicRoutes) {
    try {
      const res = await fetch(`${baseUrl}${route}`);
      const html = await res.text();
      if (res.status === 200 && /<title>[^<]+<\/title>/i.test(html)) {
        pass(`GET ${route} -> HTTP 200 with <title>`);
      } else {
        fail(`GET ${route} -> HTTP ${res.status} (title present: ${/<title>/i.test(html)})`);
      }
      if (route === "/demo" || route === "/menu/demo") {
        if (/name="robots"[^>]*noindex/i.test(html)) {
          pass(`GET ${route} emits noindex robots meta`);
        } else {
          fail(`GET ${route} missing noindex robots meta`);
        }
      }
    } catch (err) {
      fail(`GET ${route} failed: ${err.message}`);
    }
  }

  // 3. /robots.txt & /sitemap.xml
  try {
    const robotsRes = await fetch(`${baseUrl}/robots.txt`);
    const robotsTxt = await robotsRes.text();
    if (robotsRes.status === 200 && robotsTxt.includes("Disallow: /dashboard")) {
      pass(`GET /robots.txt -> HTTP 200 and disallows /dashboard`);
    } else {
      fail(`GET /robots.txt -> invalid response (HTTP ${robotsRes.status})`);
    }
  } catch (err) {
    fail(`GET /robots.txt failed: ${err.message}`);
  }

  try {
    const smRes = await fetch(`${baseUrl}/sitemap.xml`);
    const smTxt = await smRes.text();
    const ok =
      smRes.status === 200 &&
      smTxt.includes("<urlset") &&
      !smTxt.includes("/dashboard") &&
      !smTxt.includes("/admin");
    if (ok) {
      pass(`GET /sitemap.xml -> HTTP 200 valid XML without /dashboard or /admin`);
    } else {
      fail(`GET /sitemap.xml -> invalid response (HTTP ${smRes.status})`);
    }
  } catch (err) {
    fail(`GET /sitemap.xml failed: ${err.message}`);
  }

  // 4. Protected routes redirect/block when unauthenticated
  for (const route of ["/dashboard", "/admin"]) {
    try {
      const res = await fetch(`${baseUrl}${route}`, { redirect: "manual" });
      if ([301, 302, 303, 307, 308, 401, 403].includes(res.status)) {
        pass(`Unauthenticated GET ${route} -> HTTP ${res.status} (redirected/blocked)`);
      } else {
        fail(`Unauthenticated GET ${route} -> expected redirect/block, got ${res.status}`);
      }
    } catch (err) {
      fail(`GET ${route} failed: ${err.message}`);
    }
  }

  console.log(`\nSmoke test complete: ${failures === 0 ? "ALL PASSED" : `${failures} FAILED`}\n`);
  process.exit(failures === 0 ? 0 : 1);
}

run();
