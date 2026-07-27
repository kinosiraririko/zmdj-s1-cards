import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the card catalog", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>正面对决 S1 卡查与组牌<\/title>/);
  assert.match(html, /卡牌图鉴/);
  assert.match(html, /组牌工坊/);
  assert.match(html, /颜色/);
  assert.match(html, /类别/);
  assert.match(html, /费用/);
  assert.match(html, /将门虎女·关银屏/);
  assert.match(html, /奔战万里·吴懿/);
  assert.doesNotMatch(html, /codex-preview|Building your site/);
});

test("keeps the Tencent build fully static", async () => {
  const [html, entry, cardApp, packageJson] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../static/main.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/CardApp.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(html, /<div id="root"><\/div>/);
  assert.match(html, /src="\/static\/main\.tsx"/);
  assert.match(entry, /createRoot/);
  assert.match(entry, /CardApp/);
  assert.match(entry, /globals\.css/);
  assert.match(packageJson, /"build:tencent"/);
  assert.doesNotMatch(cardApp, /\bfetch\s*\(/);
});
