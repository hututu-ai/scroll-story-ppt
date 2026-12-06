#!/usr/bin/env node
/**
 * Deterministic headless-Chrome QA gate for scroll-story-ppt.
 * Zero external npm dependencies (uses Chrome DevTools Protocol over native Node WebSocket).
 *
 * Audits:
 *   1. Document horizontal overflow AND element bounding-box viewport clipping
 *   2. Broken / unloaded images
 *   3. Headline .title-line clipping
 *   4. Hero copy/media intersection
 *   5. Dark-surface (.is-dark) text contrast sanity (prevents dark-on-dark bugs)
 *   6. Mode-specific chrome visibility & 16:9 stage vertical overflow (slides + tab-deck)
 *   7. Multi-viewport coverage (1440, 1366, 1080, 390 + collapsed rail state)
 *
 * Usage:
 *   node scripts/verify_render.mjs /path/to/output/index.html [--screenshots /path/to/dir]
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  // macOS
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  // Linux
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  // Windows
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
].filter(Boolean);

function findChrome() {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error(
    "Chrome/Chromium/Edge executable not found. Install Google Chrome/Chromium or set CHROME_PATH=/path/to/chrome."
  );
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

async function waitForWsUrl(port, timeoutMs = 30000) {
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

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
    this.consoleErrors = [];
    this.pageErrors = [];
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method === "Runtime.exceptionThrown") {
        const text =
          msg.params?.exceptionDetails?.exception?.description ||
          msg.params?.exceptionDetails?.text ||
          "Runtime exception";
        this.pageErrors.push(text);
      } else if (msg.method === "Runtime.consoleAPICalled" && msg.params?.type === "error") {
        const args = (msg.params.args || []).map((a) => a.value || a.description || "").join(" ");
        this.consoleErrors.push(args);
      }
    });
    await this.send("Page.enable");
    await this.send("Runtime.enable");
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async navigate(url) {
    this.consoleErrors = [];
    this.pageErrors = [];
    await this.send("Page.navigate", { url });
    await new Promise((r) => setTimeout(r, 650));
    await this.eval("document.fonts ? document.fonts.ready.then(() => true) : true");
    await new Promise((r) => setTimeout(r, 220));
  }

  async setViewport(width, height) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 2,
      mobile: width <= 500,
    });
    await new Promise((r) => setTimeout(r, 200));
  }

  async eval(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
    }
    return res.result?.value;
  }

  async screenshot(filePath) {
    const { data } = await this.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(filePath, Buffer.from(data, "base64"));
  }

  close() {
    try { this.ws?.close(); } catch {}
  }
}

const AUDIT_JS = `(() => {
  const mode = document.documentElement.dataset.mode;
  const theme = document.documentElement.dataset.theme;
  const docEl = document.documentElement;
  const issues = [];

  // 1a. Document-level horizontal overflow
  if (docEl.scrollWidth > docEl.clientWidth + 2) {
    issues.push(\`Horizontal overflow: scrollWidth=\${docEl.scrollWidth} > clientWidth=\${docEl.clientWidth}\`);
  }

  // 1b. Bounding-box viewport clipping check (catches overflow masked by overflow-x: hidden)
  const checkSelectors = mode === "tab-deck"
    ? [".td-folder", ".td-body", ".td-cover-copy", ".td-cover-lede", ".td-cover-art", ".td-left", ".td-right", ".td-quote-box"]
    : mode === "slides"
      ? [".slide-stage"]
      : ["#app", ".story-hero", ".section-wb-shell", ".statement-stage", ".hero-copy", ".hero-media-frame"];
  for (const sel of checkSelectors) {
    for (const el of document.querySelectorAll(sel)) {
      if (el.offsetParent === null) continue;
      if (mode === "slides" && el.closest(".story-hero, .story-section, .story-ending")) {
        const slideRect = el.getBoundingClientRect();
        // Only check the active slide currently inside the horizontal viewport
        if (slideRect.right <= 0 || slideRect.left >= window.innerWidth) continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && (rect.right > window.innerWidth + 4 || rect.left < -4)) {
        issues.push(\`Viewport clip on \${sel}: left=\${Math.round(rect.left)}, right=\${Math.round(rect.right)}, vw=\${window.innerWidth}\`);
        break;
      }
    }
  }

  // 2. Broken images
  const imgs = [...document.querySelectorAll("img")].filter(i => !i.hidden && i.offsetParent !== null);
  for (const img of imgs) {
    if (!img.complete || img.naturalWidth === 0) {
      issues.push(\`Broken image: \${img.getAttribute("src")}\`);
    }
  }

  // 3. Headline clipping (.title-line wider than heading)
  for (const line of document.querySelectorAll(".title-line")) {
    if (line.offsetParent === null) continue;
    const parent = line.parentElement;
    if (parent && line.scrollWidth > parent.clientWidth + 4) {
      issues.push(\`Clipped title-line: "\${line.textContent.trim()}" (\${line.scrollWidth}px > \${parent.clientWidth}px)\`);
    }
  }

  // 4. Hero copy/media overlap
  const copy = document.querySelector(".hero-copy, .td-cover-copy");
  const media = document.querySelector(".hero-media-frame, .td-cover-art");
  if (copy && media && copy.offsetParent && media.offsetParent) {
    const a = copy.getBoundingClientRect();
    const b = media.getBoundingClientRect();
    const overlapX = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
    const overlapY = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    if (overlapX > 2 && overlapY > 2) {
      issues.push(\`Hero copy/media overlap: \${Math.round(overlapX)}x\${Math.round(overlapY)}px\`);
    }
  }

  // 5. Dark-surface (.is-dark) contrast sanity check (catches dark text on dark #141414 surface)
  const parseRgb = str => {
    const m = String(str || "").match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/);
    return m ? [+m[1], +m[2], +m[3]] : null;
  };
  const luma = rgb => rgb ? (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255 : 1;
  for (const darkBox of document.querySelectorAll(".is-dark")) {
    if (darkBox.offsetParent === null) continue;
    for (const node of darkBox.querySelectorAll("h2, h3, .statement-stat, .bento-poster-num, .td-card-num, p")) {
      if (node.offsetParent === null || !node.textContent.trim()) continue;
      // Skip if node sits on its own light badge background
      const bg = parseRgb(getComputedStyle(node).backgroundColor);
      if (bg && luma(bg) > 0.45 && !getComputedStyle(node).backgroundColor.endsWith(", 0)")) continue;
      const fg = parseRgb(getComputedStyle(node).color);
      if (fg && luma(fg) < 0.28) {
        issues.push(\`Low-contrast dark text inside .is-dark: "\${node.textContent.trim().slice(0, 24)}" color=\${getComputedStyle(node).color}\`);
      }
    }
  }

  // 6. Mode-specific chrome & stage overflow checks
  const topbar = document.getElementById("scTopbar");
  const rail = document.getElementById("chapterNav");
  if (window.innerWidth > 1100 && topbar && getComputedStyle(topbar).display !== "none") {
    issues.push("Mobile topbar (.sc-topbar) must be hidden on desktop (>1100px)");
  }
  if ((mode === "slides" || mode === "tab-deck" || window.innerWidth <= 1100) && rail && getComputedStyle(rail).display !== "none") {
    issues.push("Desktop chapter rail (.sc-chapter-nav) must be hidden in slides/tab-deck or <=1100px");
  }
  if (mode === "slides" && window.innerWidth > 760) {
    const stages = [...document.querySelectorAll(".slide-stage")];
    stages.forEach((stage, i) => {
      if (stage.scrollHeight > stage.clientHeight + 4) {
        issues.push(\`Slide \${i + 1} vertical overflow: \${stage.scrollHeight}px > \${stage.clientHeight}px\`);
      }
    });
  }
  if (mode === "tab-deck" && window.innerWidth > 820) {
    const stage = document.querySelector(".td-stage");
    if (stage && stage.scrollHeight > stage.clientHeight + 4) {
      issues.push(\`Tab-deck stage vertical overflow: \${stage.scrollHeight}px > \${stage.clientHeight}px\`);
    }
  }

  const keyScrollTargets = [];
  for (const cls of [".layout-statement", ".layout-bento", ".layout-timeline"]) {
    const el = document.querySelector(cls);
    if (el) keyScrollTargets.push({ name: cls.replace(".layout-", ""), top: Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - 40)) });
  }

  return {
    mode,
    theme,
    slideCount: document.querySelectorAll(".slide-stage").length,
    tabCount: document.querySelectorAll(".td-tab").length,
    scrollHeight: docEl.scrollHeight,
    keyScrollTargets,
    issues,
  };
})()`;

async function main() {
  const args = process.argv.slice(2);
  if (!args.length) {
    console.error("Usage: node scripts/verify_render.mjs /path/to/index.html [--screenshots /dir]");
    process.exit(1);
  }
  let htmlPath = path.resolve(args[0]);
  if (fs.existsSync(htmlPath) && fs.statSync(htmlPath).isDirectory()) {
    htmlPath = path.join(htmlPath, "index.html");
  }
  if (!fs.existsSync(htmlPath)) {
    console.error(`ERROR: File not found: ${htmlPath}`);
    process.exit(1);
  }
  const ssIdx = args.indexOf("--screenshots");
  const screenshotDir =
    ssIdx >= 0 && args[ssIdx + 1]
      ? path.resolve(args[ssIdx + 1])
      : path.join(path.dirname(htmlPath), "_verify");
  fs.mkdirSync(screenshotDir, { recursive: true });

  const chromePath = findChrome();
  const port = await getFreePort();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "scroll-story-verify-"));
  const chrome = spawn(
    chromePath,
    [
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${userDataDir}`,
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--disable-extensions",
      "--no-first-run",
      "--no-default-browser-check",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  let client;
  const failures = [];
  const fileUrl = pathToFileURL(htmlPath).href;

  try {
    const wsUrl = await waitForWsUrl(port);
    client = new CDPClient(wsUrl);
    await client.connect();
    await client.setViewport(1440, 900);
    await client.navigate(fileUrl);

    const probe = await client.eval(AUDIT_JS);
    console.log(`Detected mode=${probe.mode}, theme=${probe.theme}`);

    if (probe.mode === "tab-deck") {
      const tabCount = probe.tabCount;
      for (const [w, h, tag] of [
        [1440, 900, "desktop-1440"],
        [1366, 768, "desktop-1366"],
      ]) {
        await client.setViewport(w, h);
        for (let t = 0; t < tabCount; t++) {
          await client.navigate(`${fileUrl}?tab=${t}&step=all`);
          const res = await client.eval(AUDIT_JS);
          if (client.consoleErrors.length || client.pageErrors.length) {
            failures.push(`[${tag} tab ${t + 1}] JS/console error: ${[...client.consoleErrors, ...client.pageErrors].join("; ")}`);
          }
          res.issues.forEach((msg) => failures.push(`[${tag} tab ${t + 1}] ${msg}`));
          if (tag === "desktop-1440") {
            await client.screenshot(path.join(screenshotDir, `tab-${String(t + 1).padStart(2, "0")}.png`));
          }
        }
      }
      // Step-1 incremental state on tab 2 (index 1)
      if (tabCount > 1) {
        await client.setViewport(1440, 900);
        await client.navigate(`${fileUrl}?tab=1`);
        await client.screenshot(path.join(screenshotDir, "tab-02-step1.png"));
      }
      // Mobile 390 check across cover, inner content tab, and ending tab
      await client.setViewport(390, 844);
      const mobileTabs = [...new Set([0, Math.min(1, tabCount - 1), tabCount - 1])];
      for (const t of mobileTabs) {
        await client.navigate(`${fileUrl}?tab=${t}&step=all`);
        const mob = await client.eval(AUDIT_JS);
        mob.issues.forEach((msg) => failures.push(`[mobile-390 tab ${t + 1}] ${msg}`));
        if (t === 0) await client.screenshot(path.join(screenshotDir, "mobile-390.png"));
      }
    } else if (probe.mode === "slides") {
      const slideCount = probe.slideCount;
      for (const [w, h, tag] of [
        [1440, 900, "desktop-1440"],
        [1366, 768, "desktop-1366"],
      ]) {
        await client.setViewport(w, h);
        for (let s = 0; s < slideCount; s++) {
          await client.navigate(`${fileUrl}?slide=${s}`);
          const res = await client.eval(AUDIT_JS);
          if (client.consoleErrors.length || client.pageErrors.length) {
            failures.push(`[${tag} slide ${s + 1}] JS/console error: ${[...client.consoleErrors, ...client.pageErrors].join("; ")}`);
          }
          res.issues.forEach((msg) => failures.push(`[${tag} slide ${s + 1}] ${msg}`));
          if (tag === "desktop-1440") {
            await client.screenshot(path.join(screenshotDir, `slide-${String(s + 1).padStart(2, "0")}.png`));
          }
        }
      }
      await client.setViewport(390, 844);
      for (const s of [...new Set([0, Math.min(1, slideCount - 1)])]) {
        await client.navigate(`${fileUrl}?slide=${s}`);
        const mob = await client.eval(AUDIT_JS);
        mob.issues.forEach((msg) => failures.push(`[mobile-390 slide ${s + 1}] ${msg}`));
        if (s === 0) await client.screenshot(path.join(screenshotDir, "mobile-390.png"));
      }
    } else {
      // Scroll modes: travel-scroll, workbench-scroll
      for (const [w, h, tag] of [
        [1440, 960, "desktop-1440"],
        [1366, 768, "desktop-1366"],
        [1080, 900, "tablet-1080"],
        [390, 844, "mobile-390"],
      ]) {
        await client.setViewport(w, h);
        await client.navigate(fileUrl);
        const res = await client.eval(AUDIT_JS);
        if (client.consoleErrors.length || client.pageErrors.length) {
          failures.push(`[${tag}] JS/console error: ${[...client.consoleErrors, ...client.pageErrors].join("; ")}`);
        }
        res.issues.forEach((msg) => failures.push(`[${tag}] ${msg}`));
        await client.screenshot(path.join(screenshotDir, `${tag}-cover.png`));
        if (tag === "desktop-1440") {
          for (const target of res.keyScrollTargets || []) {
            await client.eval(`window.scrollTo(0, ${target.top})`);
            await new Promise((r) => setTimeout(r, 220));
            await client.screenshot(path.join(screenshotDir, `${tag}-${target.name}.png`));
          }
          const midY = Math.round(res.scrollHeight * 0.45);
          await client.eval(`window.scrollTo(0, ${midY})`);
          await new Promise((r) => setTimeout(r, 220));
          await client.screenshot(path.join(screenshotDir, `${tag}-mid.png`));
          const endY = Math.max(0, res.scrollHeight - h);
          await client.eval(`window.scrollTo(0, ${endY})`);
          await new Promise((r) => setTimeout(r, 220));
          await client.screenshot(path.join(screenshotDir, `${tag}-ending.png`));
          // Collapsed desktop chapter rail state
          await client.navigate(`${fileUrl}?nav=collapsed`);
          const colRes = await client.eval(AUDIT_JS);
          colRes.issues.forEach((msg) => failures.push(`[${tag}-collapsed] ${msg}`));
          await client.screenshot(path.join(screenshotDir, `${tag}-collapsed.png`));
        }
      }
    }
  } finally {
    client?.close();
    chrome.kill("SIGKILL");
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }

  if (failures.length) {
    console.error("VERIFY FAILED:");
    failures.forEach((f) => console.error("  -", f));
    process.exit(1);
  }
  console.log(`VERIFY PASSED: zero errors, zero clipping, zero overflow, zero contrast bugs. Screenshots saved in ${screenshotDir}`);
}

main().catch((err) => {
  console.error("VERIFY ERROR:", err.message);
  process.exit(1);
});
