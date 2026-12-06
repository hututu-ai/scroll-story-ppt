#!/usr/bin/env node
/**
 * Deterministic real-world visual asset fetcher for scroll-story-ppt.
 * Zero external npm dependencies (native Node 22+ fetch + Chrome DevTools Protocol).
 *
 * Subcommands:
 *   node scripts/fetch_visuals.mjs logo --url <https://...> --out <path>
 *   node scripts/fetch_visuals.mjs screenshot --url <https://...> --out <path> [--width 1280] [--height 800] [--wait 1200]
 *   node scripts/fetch_visuals.mjs batch <manifest.json>
 *
 * Notes:
 * - Never bypasses logins, paywalls, or CAPTCHAs; detects gated pages and exits cleanly with a hint.
 * - Verifies image magic bytes so HTML error pages are never saved as fake .png/.svg files.
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
].filter(Boolean);

function findChrome() {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function parseFlags(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      positional.push(arg);
    }
  }
  return { flags, positional };
}

function detectImageType(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return "gif";
  if (
    buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
    buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
  ) return "webp";
  if (buf[0] === 0x00 && buf[1] === 0x00 && buf[2] === 0x01 && buf[3] === 0x00) return "ico";
  const head = buf.subarray(0, Math.min(512, buf.length)).toString("utf8").trimStart();
  if (/^(<\?xml[\s\S]*?)?<svg[\s>]/i.test(head)) return "svg";
  return null;
}

function scoreIconCandidate(c) {
  let score = 0;
  const rel = (c.rel || "").toLowerCase();
  const href = (c.href || "").toLowerCase();
  const sizes = (c.sizes || "").toLowerCase();
  if (rel.includes("apple-touch-icon")) score += 60;
  else if (rel.includes("icon")) score += 45;
  else if (rel === "img-logo") score += 50;
  else if (rel === "og:image") score += 15;
  else if (rel === "fallback") score += 10;

  if (href.endsWith(".svg") || (c.type || "").includes("svg")) score += 30;
  else if (href.endsWith(".png") || (c.type || "").includes("png")) score += 22;
  else if (href.endsWith(".webp")) score += 18;
  else if (href.endsWith(".ico")) score += 5;

  const m = sizes.match(/(\d+)\s*x\s*(\d+)/);
  if (m) {
    const dim = Math.max(Number(m[1]), Number(m[2]));
    if (dim >= 180) score += 28;
    else if (dim >= 120) score += 22;
    else if (dim >= 64) score += 14;
    else if (dim <= 16) score -= 12;
  }
  if (/logo|brand|icon|mark|avatar/i.test(href)) score += 10;
  return score;
}

function extractCandidatesFromHtml(html, baseUrl) {
  const candidates = [];
  const seen = new Set();
  const add = (href, rel, sizes = "", type = "") => {
    if (!href || href.startsWith("data:text")) return;
    try {
      const resolved = new URL(href.trim(), baseUrl).href;
      if (seen.has(resolved)) return;
      seen.add(resolved);
      candidates.push({ href: resolved, rel, sizes, type });
    } catch {}
  };

  // <link ...>
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of linkTags) {
    const rel = (tag.match(/\brel\s*=\s*["']([^"']+)["']/i) || [])[1] || "";
    if (!/icon/i.test(rel)) continue;
    const href = (tag.match(/\bhref\s*=\s*["']([^"']+)["']/i) || [])[1] || "";
    const sizes = (tag.match(/\bsizes\s*=\s*["']([^"']+)["']/i) || [])[1] || "";
    const type = (tag.match(/\btype\s*=\s*["']([^"']+)["']/i) || [])[1] || "";
    add(href, rel, sizes, type);
  }

  // <img ...> explicitly marked as logo in header/nav
  const imgTags = html.match(/<img\b[^>]*>/gi) || [];
  for (const tag of imgTags) {
    if (!/(logo|brand)/i.test(tag)) continue;
    const src = (tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1] || "";
    add(src, "img-logo");
  }

  // <meta property="og:image" ...>
  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of metaTags) {
    if (!/(og:image|twitter:image)/i.test(tag)) continue;
    const content = (tag.match(/\bcontent\s*=\s*["']([^"']+)["']/i) || [])[1] || "";
    add(content, "og:image");
  }

  // Standard site-root icon fallbacks
  try {
    const origin = new URL(baseUrl).origin;
    add(`${origin}/apple-touch-icon.png`, "apple-touch-icon");
    add(`${origin}/favicon.svg`, "icon", "", "image/svg+xml");
    add(`${origin}/favicon.png`, "icon", "", "image/png");
    add(`${origin}/favicon.ico`, "fallback");
  } catch {}

  candidates.sort((a, b) => scoreIconCandidate(b) - scoreIconCandidate(a));
  return candidates;
}

async function fetchBuffer(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "image/*,*/*;q=0.8" },
      redirect: "follow",
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const ab = await res.arrayBuffer();
    return { buf: Buffer.from(ab), finalUrl: res.url, contentType: res.headers.get("content-type") || "" };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchHtml(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/xhtml+xml,*/*;q=0.8" },
      redirect: "follow",
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return { html: await res.text(), finalUrl: res.url };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
    server.on("error", reject);
  });
}

async function waitForWsUrl(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error("Timed out waiting for Chrome DevTools endpoint");
}

async function withChrome(fn) {
  const chromePath = findChrome();
  if (!chromePath) {
    throw new Error("Chrome/Chromium/Edge not found. Set CHROME_PATH or install Chrome.");
  }
  const port = await getFreePort();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "scroll-story-fetch-"));
  const chrome = spawn(
    chromePath,
    [
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${userDataDir}`,
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "about:blank",
    ],
    { stdio: "ignore" }
  );
  let ws;
  try {
    const wsUrl = await waitForWsUrl(port);
    ws = new WebSocket(wsUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve, { once: true });
      ws.addEventListener("error", reject, { once: true });
    });
    let seq = 0;
    const pending = new Map();
    ws.addEventListener("message", (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++seq;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    const evalJs = async (expression) => {
      const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || "Runtime error");
      return r.result?.value;
    };
    await send("Page.enable");
    await send("Runtime.enable");
    return await fn({ send, evalJs });
  } finally {
    try { ws?.close(); } catch {}
    chrome.kill("SIGKILL");
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

function alignExtension(outPath, detectedFormat) {
  if (!detectedFormat) return outPath;
  const parsed = path.parse(outPath);
  const ext = parsed.ext.toLowerCase().replace(/^\./, "");
  // Crucial for file:// HTML rendering: SVG bytes MUST carry .svg extension (browsers do not sniff SVG under .png)
  if (detectedFormat === "svg" && ext !== "svg") {
    return path.join(parsed.dir, `${parsed.name}.svg`);
  }
  if (!ext) {
    return path.join(parsed.dir, `${parsed.name}.${detectedFormat}`);
  }
  return outPath;
}

async function fetchLogo({ url, out }) {
  const normalizedUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  let candidates = [];
  const page = await fetchHtml(normalizedUrl);
  if (page?.html) {
    candidates = extractCandidatesFromHtml(page.html, page.finalUrl || normalizedUrl);
  } else {
    candidates = extractCandidatesFromHtml("", normalizedUrl);
  }

  for (const c of candidates) {
    const got = await fetchBuffer(c.href);
    if (!got || got.buf.length < 150) continue;
    const kind = detectImageType(got.buf);
    if (!kind) continue;
    // Avoid saving tiny 1x1 tracking pixels or broken 16px favicons if better options exist
    if (c.rel === "fallback" && got.buf.length < 300) continue;
    const outPath = alignExtension(path.resolve(out), kind);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, got.buf);
    return {
      ok: true,
      type: "logo",
      url: normalizedUrl,
      source: c.href,
      format: kind,
      bytes: got.buf.length,
      out: outPath,
    };
  }

  // Fallback: inspect live DOM via headless Chrome for JS-rendered SPAs
  if (findChrome()) {
    try {
      const domCandidates = await withChrome(async ({ send, evalJs }) => {
        await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 2, mobile: false });
        await send("Page.navigate", { url: normalizedUrl });
        await new Promise((r) => setTimeout(r, 1500));
        return await evalJs(`(() => {
          const out = [];
          document.querySelectorAll('link[rel*="icon"]').forEach(el => {
            if (el.href) out.push({ href: el.href, rel: el.rel, sizes: el.getAttribute('sizes') || '', type: el.type || '' });
          });
          document.querySelectorAll('header img, nav img, img[alt*="logo" i], img[class*="logo" i]').forEach(img => {
            if (img.currentSrc && img.naturalWidth >= 24) out.push({ href: img.currentSrc, rel: 'img-logo', sizes: img.naturalWidth + 'x' + img.naturalHeight, type: '' });
          });
          return out;
        })()`);
      });
      const ranked = (domCandidates || []).sort((a, b) => scoreIconCandidate(b) - scoreIconCandidate(a));
      for (const c of ranked) {
        const got = await fetchBuffer(c.href);
        if (!got || got.buf.length < 150) continue;
        const kind = detectImageType(got.buf);
        if (!kind) continue;
        const outPath = alignExtension(path.resolve(out), kind);
        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, got.buf);
        return {
          ok: true,
          type: "logo",
          url: normalizedUrl,
          source: c.href,
          format: kind,
          bytes: got.buf.length,
          out: outPath,
        };
      }
    } catch {}
  }

  return {
    ok: false,
    type: "logo",
    url: normalizedUrl,
    error: "No valid official logo/icon could be downloaded directly (site may block bots or require login).",
  };
}

const GATE_PATTERN = /(verify you are human|just a moment|cf-turnstile|recaptcha|hcaptcha|captcha|access denied|403 forbidden)/i;

async function captureScreenshot({ url, out, width = 1280, height = 800, wait = 1400 }) {
  const normalizedUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  const outPath = path.resolve(out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  return await withChrome(async ({ send, evalJs }) => {
    await send("Emulation.setDeviceMetricsOverride", {
      width: Number(width) || 1280,
      height: Number(height) || 800,
      deviceScaleFactor: 2,
      mobile: false,
    });
    await send("Page.navigate", { url: normalizedUrl });
    await new Promise((r) => setTimeout(r, Number(wait) || 1400));
    await evalJs("document.fonts ? document.fonts.ready.then(() => true) : true");
    await new Promise((r) => setTimeout(r, 300));

    const meta = await evalJs(`(() => ({
      title: document.title || "",
      href: location.href,
      textSample: (document.body?.innerText || "").slice(0, 600),
      imgCount: document.querySelectorAll("img").length,
      bodyLen: (document.body?.innerText || "").trim().length
    }))()`);

    if (GATE_PATTERN.test(`${meta.title} ${meta.textSample}`)) {
      return {
        ok: false,
        type: "screenshot",
        url: normalizedUrl,
        gated: true,
        error: `Target page appears gated by anti-bot/CAPTCHA ("${meta.title}"). Do not bypass; use official logo or user-provided screenshot instead.`,
      };
    }
    if (meta.bodyLen < 20 && meta.imgCount === 0) {
      return {
        ok: false,
        type: "screenshot",
        url: normalizedUrl,
        error: `Captured page appears blank ("${meta.title}"). Verify URL or supply a local screenshot.`,
      };
    }

    const { data } = await send("Page.captureScreenshot", { format: "png" });
    const buf = Buffer.from(data, "base64");
    fs.writeFileSync(outPath, buf);
    return {
      ok: true,
      type: "screenshot",
      url: normalizedUrl,
      finalUrl: meta.href,
      title: meta.title,
      bytes: buf.length,
      out: outPath,
    };
  });
}

async function main() {
  const [sub, ...rest] = process.argv.slice(2);
  const { flags, positional } = parseFlags(rest);

  if (sub === "logo") {
    if (!flags.url || !flags.out) {
      console.error("Usage: node scripts/fetch_visuals.mjs logo --url <url> --out <file>");
      process.exit(1);
    }
    const res = await fetchLogo({ url: flags.url, out: flags.out });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  }

  if (sub === "screenshot") {
    if (!flags.url || !flags.out) {
      console.error("Usage: node scripts/fetch_visuals.mjs screenshot --url <url> --out <file> [--width 1280] [--height 800] [--wait 1400]");
      process.exit(1);
    }
    const res = await captureScreenshot({
      url: flags.url,
      out: flags.out,
      width: flags.width || 1280,
      height: flags.height || 800,
      wait: flags.wait || 1400,
    });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  }

  if (sub === "batch") {
    const manifestPath = positional[0];
    if (!manifestPath || !fs.existsSync(manifestPath)) {
      console.error("Usage: node scripts/fetch_visuals.mjs batch <manifest.json>");
      process.exit(1);
    }
    const manifestDir = path.dirname(path.resolve(manifestPath));
    const items = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (!Array.isArray(items)) {
      console.error("ERROR: manifest JSON must be an array of tasks");
      process.exit(1);
    }
    const results = [];
    for (const item of items) {
      const outPath = path.isAbsolute(item.out) ? item.out : path.resolve(manifestDir, item.out);
      try {
        const res =
          item.type === "screenshot"
            ? await captureScreenshot({
                url: item.url,
                out: outPath,
                width: item.width || 1280,
                height: item.height || 800,
                wait: item.wait || 1400,
              })
            : await fetchLogo({ url: item.url, out: outPath });
        results.push({ name: item.name || item.url, ...res });
      } catch (err) {
        results.push({ name: item.name || item.url, ok: false, type: item.type, url: item.url, error: err.message });
      }
    }
    console.log(JSON.stringify(results, null, 2));
    const failed = results.filter((r) => !r.ok);
    if (failed.length) {
      console.error(`BATCH COMPLETE WITH WARNINGS: ${results.length - failed.length}/${results.length} succeeded.`);
      process.exit(1);
    }
    console.log(`BATCH OK: ${results.length}/${results.length} visual assets fetched.`);
    process.exit(0);
  }

  console.error("Usage: node scripts/fetch_visuals.mjs <logo|screenshot|batch> ...");
  process.exit(1);
}

main().catch((err) => {
  console.error("FETCH ERROR:", err.message);
  process.exit(1);
});
