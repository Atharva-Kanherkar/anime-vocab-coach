// Actual unpacked extension -> local HTTPS provider -> real Worker/KV/D1.
// The N5 course has no anime episodes any more, so Listening Mode follows no
// lesson: the popup shows no course row, the copilot opens without a course
// panel or course prompt, and nothing is sent to the course API while listening.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createServer } from "node:https";
import { mkdtemp, readFile, mkdir, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { runtime } from "../backend/test/runtime.ts";
const app = await runtime();
const artifacts = process.env.N5_EXTENSION_ARTIFACTS || "/tmp/animevocab-n5-extension";
await mkdir(artifacts, { recursive: true });
const temp = await mkdtemp(join(tmpdir(), "n5-extension-"));
execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", join(temp, "key.pem"), "-out", join(temp, "cert.pem"), "-days", "1", "-subj", "/CN=avc-test"], { stdio: "ignore" });
let offline = false;
const hosted = [], coach = [];
const videoPage = `<!doctype html><html><head><title>Your Lie in April - YouTube</title></head><body><div id="movie_player"><video class="html5-main-video" muted width="640" height="360"></video><div class="ytp-caption-window-container"><span class="ytp-caption-segment"></span></div></div><script>const v=document.querySelector('video'),c=document.createElement('canvas');c.width=640;c.height=360;const g=c.getContext('2d');setInterval(()=>{g.fillStyle='#192e32';g.fillRect(0,0,640,360)},100);v.srcObject=c.captureStream(10);v.play();</script></body></html>`;
// The course pages announce themselves to the extension, as web/src/components/n5/common.tsx does.
const coursePage = `<!doctype html><title>N5 course</title><h1>Course</h1><script>setTimeout(()=>window.postMessage({source:"avc-web",type:"avc-n5-course-changed"},location.origin),800)</script>`;
const server = createServer({ key: await readFile(join(temp, "key.pem")), cert: await readFile(join(temp, "cert.pem")) }, async (req, res) => {
  try {
    const host = req.headers.host?.split(":")[0];
    if (host === "www.youtube.com") { res.writeHead(200, { "Content-Type": "text/html" }).end(videoPage); return; }
    const chunks = []; for await (const c of req) chunks.push(c);
    const body = Buffer.concat(chunks).toString();
    if (host === "api.animevocab.com" && req.url.startsWith("/v1/n5")) {
      if (offline) { res.destroy(); return; }
      const response = await app.mf.dispatchFetch("http://localhost" + req.url, { method: req.method, headers: req.headers, ...(body ? { body } : {}) });
      res.writeHead(response.status, Object.fromEntries(response.headers)); res.end(await response.text()); return;
    }
    if (req.url.startsWith("/api/ai/coach/stream")) {
      coach.push(JSON.parse(body));
      res.writeHead(200, { "Content-Type": "text/event-stream" });
      res.end(`data: ${JSON.stringify({ delta: "**tomodachi** means friend. It is one of your unit 1 words." })}\n\ndata: {"done":true}\n\n`);
      return;
    }
    if (req.url.startsWith("/app/n5")) { hosted.push(req.url); res.writeHead(200, { "Content-Type": "text/html" }).end(coursePage); return; }
    if (req.url.startsWith("/api/sync/token")) { res.writeHead(401, { "Content-Type": "application/json" }).end('{"error":"synthetic session only"}'); return; }
    res.writeHead(204).end();
  } catch { res.writeHead(500).end(); }
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const port = server.address().port;
const ctx = await chromium.launchPersistentContext("", { channel: "chromium", headless: !process.env.AVC_E2E_HEADED, viewport: { width: 1280, height: 760 }, args: [`--disable-extensions-except=${resolve("extension")}`, `--load-extension=${resolve("extension")}`, `--host-resolver-rules=MAP animevocab.com 127.0.0.1:${port},MAP api.animevocab.com 127.0.0.1:${port},MAP www.youtube.com 127.0.0.1:${port}`, "--ignore-certificate-errors", "--autoplay-policy=no-user-gesture-required"] });
const check = name => console.log("PASS " + name);
try {
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent("serviceworker");
  const id = new URL(sw.url()).host;
  await sw.evaluate(async () => { for(let i=0;i<100;i++){const s=await chrome.storage.local.get(["settings","onboarding"]);if(s.settings && s.onboarding?.installedAt) return; await new Promise(r=>setTimeout(r,50));} throw new Error("Install did not settle"); });
  await sw.evaluate(() => chrome.storage.local.set({ syncToken: "avc_st_n5local", syncProfile: { name: "Learner", plan: "free" }, settings: { pauseMode: "off", displayScript: "romaji-kana", learningDirection: "en-ja", subLens: true } }));
  // Enrolment happens on animevocab.com; the anime track is gone.
  assert.equal((await app.request("/enrolments", { body: { trackId: "your-lie-in-april-2014", script: "romaji", idempotencyKey: "enrol-anime" } })).status, 400);
  assert.equal((await app.request("/enrolments", { body: { trackId: "n5-study", script: "romaji", idempotencyKey: "enrol-romaji" } })).status, 200);
  assert.deepEqual((await (await app.request("/extension/state")).json()).context, null);

  const video = await ctx.newPage(); video.setDefaultTimeout(20000);
  await video.goto("https://www.youtube.com/watch?v=episode1");
  await video.locator("video").waitFor();
  const tabId = await sw.evaluate(async () => (await chrome.tabs.query({ url: "https://www.youtube.com/watch?v=episode1" }))[0].id);

  const popup = await ctx.newPage(); await popup.goto(`chrome-extension://${id}/popup/popup.html`);
  await popup.locator("#study-session-btn").waitFor();
  assert.equal(await popup.locator("#study-session-btn").textContent(), "Start Listening");
  assert.equal(await popup.locator("#mode-lens-row").isVisible(), true, "dual subtitles stay one click away");
  await popup.waitForTimeout(500);
  assert.equal(await popup.locator("#n5-course").isVisible(), false);
  await popup.screenshot({ path: join(artifacts, "popup-no-course.png"), fullPage: true });
  check("popup: Listening and dual subtitles, with no course row");

  // Open the copilot the way Start Listening does, then hear a line.
  await popup.evaluate(tabId => chrome.runtime.sendMessage({ type: "avc-agent-show", tabId }), tabId);
  const hear = (text) => sw.evaluate(({ tabId, text }) => chrome.tabs.sendMessage(tabId, { type: "avc-transcript", text }), { tabId, text });
  await hear("はじめまして。友達だよ。");
  await video.waitForTimeout(1000);
  // The panel keeps an empty course box, shown only when there is a lesson to follow.
  assert.equal(await video.locator("#avc-overlay-host .avc-course.avc-active").count(), 0);
  assert.equal(await video.locator("#avc-overlay-host .avc-course-word").count(), 0);
  assert.equal((await app.db.prepare("SELECT COUNT(*) AS n FROM n5_heard").first()).n, 0);
  assert.equal((await app.db.prepare("SELECT COUNT(*) AS n FROM n5_events").first()).n, 0);
  await video.screenshot({ path: join(artifacts, "listening-no-course.png") });
  check("copilot opens with no course panel, and listening sends nothing to the course");
  assert.equal(hosted.length, 0);
  assert.equal(coach.filter((c) => c.course).length, 0);
  check("no course page is opened and the copilot is never asked with course context");
} finally {
  await ctx.close(); await new Promise(r => server.close(r)); await app.mf.dispose(); await rm(temp, { recursive: true, force: true });
}
